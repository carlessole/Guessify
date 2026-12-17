// Options, saved in the browser (localStorage).
// No browser APIs besides the storage passed in, so it can be unit-tested.

export const DURATION_MIN = 5;
export const DURATION_MAX = 120;

export const DEFAULT_SETTINGS = Object.freeze({
  duration: 20, // seconds the song plays
  countdown: true, // 3, 2, 1 "Turn the phone!" before the song
  previewOnly: true, // Spotify's 30 s preview, no login needed; false: full song
  mode: 'serverless', // where Reveal gets the song data: 'serverless' | 'server'
});

const STORAGE_KEY = 'guessify.settings';
const MODES = ['serverless', 'server'];

/** Duration in whole seconds, kept within the limits; the default if it isn't a number. */
export function clampDuration(value) {
  const seconds = Math.round(Number(value));
  if (value === '' || value === null || !Number.isFinite(seconds)) {
    return DEFAULT_SETTINGS.duration;
  }
  return Math.min(DURATION_MAX, Math.max(DURATION_MIN, seconds));
}

/** Valid settings from anything (saved data may be old, partial or edited by hand). */
export function normalizeSettings(raw) {
  const value = raw && typeof raw === 'object' ? raw : {};
  const flag = (key) => (typeof value[key] === 'boolean' ? value[key] : DEFAULT_SETTINGS[key]);
  return {
    duration: 'duration' in value ? clampDuration(value.duration) : DEFAULT_SETTINGS.duration,
    countdown: flag('countdown'),
    previewOnly: flag('previewOnly'),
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
