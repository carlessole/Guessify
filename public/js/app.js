// Guessify: screens and the QR scanner.
import QrScanner from '../vendor/qr-scanner/qr-scanner.min.js';
import { extractLink, parseSpotifyTrack } from './spotify.js';

const $ = (id) => document.getElementById(id);

const state = {
  scanner: null,
  song: null, // { id }
};

// ---------------------------------------------------------------- screens

function show(screen) {
  document.body.dataset.screen = screen;
  $('toast').classList.remove('show'); // a notice belongs to the screen it was shown on
}
const currentScreen = () => document.body.dataset.screen;

// Short message at the bottom of the screen.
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

// ---------------------------------------------------------------- scanner

async function startScanning() {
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
    el.textContent = window.isSecureContext
      ? "Can't use the camera. Allow camera access in the browser and try again, or paste a link."
      : 'The camera only works over HTTPS. Paste a link instead.';
    el.hidden = false;
  }
}

function stopScanning() {
  state.scanner?.stop();
}

// A QR code was read, or a link was pasted (fromLink = true).
function onCode(text, fromLink = false) {
  if (currentScreen() !== 'scan') return;
  const track = parseSpotifyTrack(text);

  if (track.error === 'short-link') {
    toast('Short Spotify links don’t work: use the full open.spotify.com/track/… link.', 4000);
    return;
  }
  if (track.error) {
    toast(fromLink ? 'That is not a Spotify song link.' : 'This QR is not a Spotify song.');
    return;
  }

  stopScanning();
  document.activeElement?.blur(); // close the phone keyboard
  navigator.vibrate?.(80);
  state.song = { id: track.id };
  showSong(state.song);
}

// ---------------------------------------------------------------- song

function showSong(song) {
  $('song-id').textContent = song.id;
  show('song');
}

// ---------------------------------------------------------------- setup

function init() {
  $('btn-start').addEventListener('click', startScanning);
  $('btn-next').addEventListener('click', startScanning);

  $('link-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const link = extractLink($('link-input').value);
    if (link) onCode(link, true);
  });

  // Free the camera while the tab is in the background.
  document.addEventListener('visibilitychange', () => {
    if (currentScreen() !== 'scan') return;
    if (document.hidden) stopScanning();
    else state.scanner?.start().catch((err) => console.error('Camera error:', err));
  });
}

init();
