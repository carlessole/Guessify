// Guessify: screens, options, the QR scanner, song playback and reveal.
import QrScanner from '../vendor/qr-scanner/qr-scanner.min.js';
import { SERVER_URL } from './config.js';
import { applyTexts, getLanguage, LANGUAGES, setLanguage, t } from './i18n.js';
import * as player from './player.js';
import { extractLink, parseSongLink } from './links.js';
import { detectServer } from './server.js';
import { clampCountdown, clampDuration, loadSettings, saveSettings } from './settings.js';
import { fetchTrackInfo } from './track-info.js';
import { VERSION } from './version.js';

// The options on the start screen (see settings.js), saved in the browser.
const settings = loadSettings();

const TAP_TO_PLAY_AFTER_MS = 6000; // if nothing plays by then, the browser blocked the sound
const TICK_MS = 250;

const $ = (id) => document.getElementById(id);

const state = {
  scanner: null,
  song: null, // { provider, id, start, info, infoPromise }: the song on screen
  play: null, // { song, startedAt, stopped }: the current playback
  countdown: null,
  tick: null,
  tapTimer: null,
  wakeLock: null,
  server: 'checking', // is server.py behind the page? 'checking' | 'ok' | 'none'
};

// Mode really used: Server only if it was chosen and there is a server.
const mode = () =>
  settings.mode === 'server' && state.server !== 'none' ? 'server' : 'serverless';

// ---------------------------------------------------------------- screens

function show(screen) {
  document.body.dataset.screen = screen;
  $('toast').classList.remove('show'); // a notice belongs to the screen it was shown on
  if (screen !== 'song') document.body.classList.remove('is-playing');
}
const currentScreen = () => document.body.dataset.screen;

// Short message at the top of the screen.
let toastTimer = null;
let lastToast = { text: '', at: 0 };
function toast(text, ms = 2500) {
  // The scanner reads the same QR many times per second: while it stays in view,
  // every read pushes the silence further, so the notice is shown only once.
  const now = Date.now();
  const repeated = text === lastToast.text && now - lastToast.at < ms;
  lastToast = { text, at: now };
  if (repeated) return;
  const el = $('toast');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}

function showError(message, detail = '') {
  stopSong();
  $('error-msg').textContent = message;
  $('error-detail').textContent = detail;
  show('error');
}

// Keeps the screen on while playing (where supported).
async function keepScreenOn() {
  if (state.wakeLock && !state.wakeLock.released) return;
  try {
    state.wakeLock = await navigator.wakeLock?.request('screen');
  } catch {
    // not critical
  }
}

// ---------------------------------------------------------------- scanner

async function startScanning() {
  stopSong();
  $('scan-error').hidden = true;
  $('link-input').value = '';
  show('scan');

  try {
    state.scanner ??= new QrScanner($('cam'), (result) => onCode(result.data), {
      preferredCamera: 'environment',
      highlightScanRegion: true,
      highlightCodeOutline: true,
      maxScansPerSecond: 10,
    });
    await state.scanner.start();
    // The screen may have changed while the camera was opening.
    if (currentScreen() !== 'scan') state.scanner.stop();
  } catch (err) {
    // Stay on the scanner: a link can still be pasted.
    console.error('Camera error:', err);
    const el = $('scan-error');
    el.textContent = t(window.isSecureContext ? 'cameraPermission' : 'cameraHttps');
    el.hidden = false;
  }
}

function stopScanning() {
  state.scanner?.stop();
}

// A QR code was read, or a link was pasted (fromLink = true).
function onCode(text, fromLink = false) {
  if (currentScreen() !== 'scan') return;
  const link = parseSongLink(text);

  if (link.error === 'short-link') {
    toast(t('shortLink'), 4000);
    return;
  }
  if (link.error) {
    toast(t(fromLink ? 'notSongLink' : 'notSongQr'));
    return;
  }

  stopScanning();
  document.activeElement?.blur(); // close the phone keyboard
  navigator.vibrate?.(80);
  keepScreenOn();
  // Fetch the song data while the countdown runs, so Reveal is instant.
  const song = { ...link, info: null };
  const serverUrl = mode() === 'server' ? SERVER_URL : null;
  song.infoPromise = fetchTrackInfo(song, { serverUrl }).then((info) => (song.info = info));
  state.song = song;
  if (settings.countdown > 0) countdown(() => playSong(song));
  else playSong(song);
}

// ---------------------------------------------------------------- countdown

function countdown(done) {
  let n = settings.countdown;
  const el = $('count');
  el.textContent = n;
  show('countdown');
  clearInterval(state.countdown);
  state.countdown = setInterval(() => {
    n -= 1;
    if (n <= 0) {
      clearInterval(state.countdown);
      state.countdown = null;
      done();
      return;
    }
    el.textContent = n;
    // Restart the "pop" animation for the new number.
    el.style.animation = 'none';
    void el.offsetWidth;
    el.style.animation = '';
    navigator.vibrate?.(40);
  }, 1000);
}

// ---------------------------------------------------------------- playback

// keepReveal: playing it again after Reveal leaves the song revealed.
function playSong(song, { keepReveal = false } = {}) {
  const play = { song, startedAt: null, stopped: false };
  state.play = play;

  $('btn-tap-play').hidden = true;
  $('btn-replay').hidden = true;
  $('btn-stop').hidden = false;
  if (!keepReveal) {
    $('btn-reveal').hidden = false;
    $('reveal').hidden = true;
    document.body.classList.remove('revealed');
  }
  $('progress-bar').style.width = '0%';
  $('remaining').textContent = t('loading');
  document.body.dataset.provider = song.provider; // the player's size and the logo on the cover depend on it (style.css)
  show('song');

  state.tick = setInterval(tick, TICK_MS);
  state.tapTimer = setTimeout(askForTap, TAP_TO_PLAY_AFTER_MS);

  player
    .load(song, { previewOnly: settings.previewOnly })
    .then(() => {
      if (state.play === play) player.play();
      else player.pause(); // left the song while the player was loading
    })
    .catch((err) => {
      if (state.play === play) showError(t('playerError'), err.message);
    });
}

// Runs every TICK_MS while a song is on screen: animation, progress and the end.
function tick() {
  const play = state.play;
  if (!play || play.stopped) return;
  const { position, duration, isPaused, error } = player.playback();
  if (error) {
    showError(t('videoError'), `YouTube error ${error}`);
    return;
  }
  document.body.classList.toggle('is-playing', !isPaused);

  // Count from where the sound really started (Spotify may start a bit later).
  if (play.startedAt === null) {
    if (isPaused) return;
    play.startedAt = position;
    $('btn-tap-play').hidden = true;
  }

  const total = settings.duration;
  const played = Math.min(total, Math.max(0, position - play.startedAt));
  $('progress-bar').style.width = `${(played / total) * 100}%`;
  $('remaining').textContent = `${Math.ceil(total - played)} s`;

  // The 30-second preview may end before the chosen duration.
  const previewEnded = isPaused && duration > 0 && position >= duration - 0.5;
  if (played >= total - 0.15 || previewEnded) endSong();
}

function askForTap() {
  if (state.play?.startedAt !== null || currentScreen() !== 'song') return;
  $('remaining').textContent = t('soundBlocked');
  $('btn-tap-play').hidden = false;
}

// The song ends (time is up or Stop): the song screen stays.
function endSong() {
  stopSong();
  $('btn-stop').hidden = true;
  $('btn-tap-play').hidden = true;
  $('btn-replay').hidden = false;
  $('progress-bar').style.width = '100%';
  $('remaining').textContent = t('timesUp');
}

// The same song again from the start: no countdown, same duration.
function playAgain() {
  const song = state.play?.song;
  if (!song) return;
  stopSong();
  playSong(song, { keepReveal: document.body.classList.contains('revealed') });
}

// ---------------------------------------------------------------- reveal

// Shows the song data and uncovers the player.
async function reveal() {
  const play = state.play;
  if (!play) return;
  $('btn-reveal').hidden = true;
  const info = play.song.info ?? (await play.song.infoPromise);
  if (state.play !== play || currentScreen() !== 'song') return; // left the song while waiting

  $('reveal-title').textContent = info?.title ?? t('noData');
  $('reveal-artist').textContent = info?.artist ?? '';
  $('reveal-year').textContent = info?.year ?? '';
  const cover = $('reveal-cover');
  cover.hidden = !info?.cover;
  if (info?.cover) cover.src = info.cover;
  $('reveal').hidden = false;

  // A finished song may leave something else in the player (Spotify's "listen to
  // the full track" ad, YouTube's suggested videos): load it again so it shows the song.
  // (Only once it has stopped: reloading would cut a song that is playing or starting.)
  if (play.stopped) player.showTrack(play.song);
  document.body.classList.add('revealed');
}

// Stops everything that may be running: countdown, timers and music.
function stopSong() {
  clearInterval(state.countdown);
  clearInterval(state.tick);
  clearTimeout(state.tapTimer);
  state.countdown = state.tick = state.tapTimer = null;
  if (state.play) state.play.stopped = true;
  player.pause();
  document.body.classList.remove('is-playing');
}

// ---------------------------------------------------------------- home

// Back to the start screen from anywhere: stops the camera, the countdown and the music.
function goHome() {
  stopSong();
  stopScanning();
  state.play = null;
  state.wakeLock?.release().catch(() => {});
  state.wakeLock = null;
  show('start');
}

// ---------------------------------------------------------------- options

function initOptions() {
  const duration = $('opt-duration');
  const countdown = $('opt-countdown');
  const preview = $('opt-preview');
  const renderNote = () => ($('full-song-note').hidden = settings.previewOnly);
  const changed = () => {
    saveSettings(settings);
    renderNote();
  };

  duration.value = settings.duration;
  countdown.value = settings.countdown;
  preview.checked = settings.previewOnly;
  renderNote();

  duration.addEventListener('change', () => {
    settings.duration = clampDuration(duration.value);
    duration.value = settings.duration; // show the value really used
    changed();
  });
  countdown.addEventListener('change', () => {
    settings.countdown = clampCountdown(countdown.value);
    countdown.value = settings.countdown;
    changed();
  });
  preview.addEventListener('change', () => {
    settings.previewOnly = preview.checked;
    changed();
  });
  $('opt-mode').addEventListener('change', (event) => {
    settings.mode = event.target.value;
    changed();
    renderMode();
  });
}

// ---------------------------------------------------------------- mode

// The mode selector: "Server" can't be chosen without a server. With Serverless, a
// note says what is missing (artist and year) and how to get it.
function renderMode() {
  const select = $('opt-mode');
  select.querySelector('option[value="server"]').disabled = state.server === 'none';
  select.value = mode();
  const checking = state.server === 'checking';
  $('note-checking').hidden = !checking;
  $('note-serverless').hidden = checking || mode() !== 'serverless';
  $('note-server-none').hidden = state.server !== 'none';
  $('note-server-ok').hidden = state.server !== 'ok';
}

async function findServer() {
  renderMode();
  state.server = (await detectServer(SERVER_URL)) ? 'ok' : 'none';
  renderMode();
}

// ---------------------------------------------------------------- language

function renderLanguage() {
  applyTexts();
  for (const button of document.querySelectorAll('[data-lang]')) {
    button.setAttribute('aria-pressed', String(button.dataset.lang === getLanguage()));
  }
}

// ---------------------------------------------------------------- setup

function init() {
  renderLanguage();
  $('version').textContent = `Guessify v${VERSION}`;
  $('version').href = `https://github.com/carlessole/guessify/releases/tag/v${VERSION}`;
  for (const button of document.querySelectorAll('[data-lang]')) {
    button.title = LANGUAGES[button.dataset.lang];
    button.addEventListener('click', () => {
      setLanguage(button.dataset.lang);
      renderLanguage();
    });
  }

  player.mount($('player'));
  player.preload();

  initOptions();
  findServer();

  $('btn-start').addEventListener('click', startScanning);
  $('btn-home').addEventListener('click', goHome);
  $('btn-next').addEventListener('click', startScanning);
  $('btn-error-next').addEventListener('click', startScanning);
  $('btn-stop').addEventListener('click', endSong);
  $('btn-replay').addEventListener('click', playAgain);
  $('btn-reveal').addEventListener('click', reveal);
  $('btn-tap-play').addEventListener('click', () => {
    $('btn-tap-play').hidden = true;
    $('remaining').textContent = t('loading');
    player.play();
    clearTimeout(state.tapTimer);
    state.tapTimer = setTimeout(askForTap, TAP_TO_PLAY_AFTER_MS);
  });

  $('link-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const link = extractLink($('link-input').value);
    if (link) onCode(link, true);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      // Free the camera while the tab is in the background.
      if (currentScreen() === 'scan') stopScanning();
      return;
    }
    if (currentScreen() === 'scan') {
      state.scanner?.start().catch((err) => console.error('Camera error:', err));
    }
    if (currentScreen() !== 'start') keepScreenOn(); // the browser releases it when hidden
  });
}

init();
