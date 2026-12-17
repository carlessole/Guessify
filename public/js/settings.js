// Options, saved in the browser (localStorage).
// No browser APIs besides the storage passed in, so it can be unit-tested.

export const DURATION_MIN = 5;
export const DURATION_MAX = 120;
export const COUNTDOWN_MAX = 10; // 0 turns the countdown off

export const DEFAULT_SETTINGS = Object.freeze({
  duration: 20, // seconds the song plays
  countdown: 3, // seconds of "Get ready!" before the song; 0: none
  previewOnly: true, // Spotify's 30 s preview, no login needed; false: full song
  mode: 'serverless', // where Reveal gets the song data: 'serverless' | 'server'
});

const STORAGE_KEY = 'guessify.settings';
const MODES = ['serverless', 'server'];

// Whole seconds within [min, max]; the fallback if the value isn't a number.
function clampSeconds(value, min, max, fallback) {
  const seconds = Math.round(Number(value));
  if (value === '' || value === null || typeof value === 'boolean' || !Number.isFinite(seconds)) {
    return fallback;
  }
  return Math.min(max, Math.max(min, seconds));
}

/** Song duration in seconds (5–120), or the default. */
export const clampDuration = (value) =>
  clampSeconds(value, DURATION_MIN, DURATION_MAX, DEFAULT_SETTINGS.duration);

/** Countdown in seconds (0–10), or the default. */
export const clampCountdown = (value) =>
  clampSeconds(value, 0, COUNTDOWN_MAX, DEFAULT_SETTINGS.countdown);

/** Valid settings from anything (saved data may be old, partial or edited by hand). */
export function normalizeSettings(raw) {
  const value = raw && typeof raw === 'object' ? raw : {};
  return {
    duration: clampDuration(value.duration),
    countdown: clampCountdown(value.countdown),
    previewOnly:
      typeof value.previewOnly === 'boolean' ? value.previewOnly : DEFAULT_SETTINGS.previewOnly,
    mode: MODES.includes(value.mode) ? value.mode : DEFAULT_SETTINGS.mode,
  };
}

/** The saved settings, or the defaults. */
export function loadSettings(storage = globalThis.localStorage) {
  try {
    return normalizeSettings(JSON.parse(storage?.getItem(STORAGE_KEY) ?? 'null'));
  } catch {
    return { ...DEFAULT_SETTINGS }; // storage blocked or broken data
  }
}

export function saveSettings(settings, storage = globalThis.localStorage) {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(normalizeSettings(settings)));
  } catch {
    // not saved: they last until the page is reloaded
  }
}
