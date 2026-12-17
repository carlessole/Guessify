// Languages: every text users see, in English and Catalan.
//
// In index.html, elements say which text they show:
//   data-i18n="key"             → textContent
//   data-i18n-placeholder="key" → placeholder
//   data-i18n-aria-label="key"  → aria-label
// In JavaScript, t('key') gives the text in the current language.

export const LANGUAGES = { en: 'English', ca: 'Català' };
const DEFAULT_LANGUAGE = 'en';
const STORAGE_KEY = 'guessify.language';

export const TEXTS = {
  en: {
    tagline: 'Scan a card, listen to the song and guess it.',
    start: 'Start',
    language: 'Language',
    mode: 'Mode',
    modeServerless: 'Serverless',
    modeServer: 'Server (artist and year)',
    serverChecking: 'Looking for a server…',
    serverNone:
      'Server mode is off: no server.py behind this page. Without a server, Spotify only ' +
      'lets the browser read the title and cover, not the artist or year.',
    scanHint: "Point at a card's QR code",
    pasteLink: 'Or paste a Spotify link',
    linkLabel: 'Spotify link',
    playLink: '▶ Play',
    cameraPermission:
      "Can't use the camera. Allow camera access in the browser and try again, or paste a link.",
    cameraHttps: 'The camera only works over HTTPS. Paste a link instead.',
    shortLink: 'Short Spotify links don’t work: use the full open.spotify.com/track/… link.',
    notSpotifyLink: 'That is not a Spotify song link.',
    notSpotifyQr: 'This QR is not a Spotify song.',
    turnPhone: 'Turn the phone!',
    loading: 'Loading…',
    tapToPlay: '▶ Tap to play',
    soundBlocked: 'The browser blocked the sound.',
    stop: '■ Stop',
    timesUp: 'Time’s up!',
    reveal: 'Reveal',
    noData: "Couldn't get the song details.",
    next: 'Scan the next one',
    playerError: "Couldn't load the Spotify player.",
    tryAgain: 'Try again',
  },
  ca: {
    tagline: 'Escaneja una carta, escolta la cançó i endevina-\u2060la.', // \u2060: no line break at the hyphen
    start: 'Comença',
    language: 'Idioma',
    mode: 'Mode',
    modeServerless: 'Sense servidor',
    modeServer: 'Amb servidor (artista i any)',
    serverChecking: 'Buscant el servidor…',
    serverNone:
      'El mode amb servidor no està disponible: aquesta pàgina no té server.py al darrere. ' +
      "Sense servidor, Spotify només deixa llegir el títol i la caràtula des del navegador, no l'artista ni l'any.",
    scanHint: "Apunta al QR d'una carta",
    pasteLink: 'O enganxa un enllaç de Spotify',
    linkLabel: 'Enllaç de Spotify',
    playLink: '▶ Sona',
    cameraPermission:
      'No es pot fer servir la càmera. Dona permís de càmera al navegador i torna-ho a provar, o enganxa un enllaç.',
    cameraHttps: 'La càmera només funciona amb HTTPS. Enganxa un enllaç.',
    shortLink:
      "Els enllaços curts de Spotify no funcionen: fes servir l'enllaç sencer open.spotify.com/track/…",
    notSpotifyLink: 'Aquest enllaç no és una cançó de Spotify.',
    notSpotifyQr: 'Aquest QR no és una cançó de Spotify.',
    turnPhone: 'Gira el mòbil!',
    loading: 'Carregant…',
    tapToPlay: '▶ Toca per fer-la sonar',
    soundBlocked: 'El navegador ha bloquejat el so.',
    stop: '■ Atura',
    timesUp: "S'ha acabat el temps!",
    reveal: 'Revela',
    noData: "No s'han pogut obtenir les dades de la cançó.",
    next: 'Escaneja la següent',
    playerError: "No s'ha pogut carregar el reproductor de Spotify.",
    tryAgain: 'Torna-ho a provar',
  },
};

let current = readSavedLanguage();

function readSavedLanguage() {
  try {
    const saved = globalThis.localStorage?.getItem(STORAGE_KEY);
    return saved in LANGUAGES ? saved : DEFAULT_LANGUAGE;
  } catch {
    return DEFAULT_LANGUAGE; // storage blocked (e.g. some private modes)
  }
}

export const getLanguage = () => current;

/** Text for `key` in the current language (English if missing, the key if unknown). */
export function t(key) {
  return TEXTS[current][key] ?? TEXTS[DEFAULT_LANGUAGE][key] ?? key;
}

/** Changes and saves the language, and updates the page's texts. */
export function setLanguage(language) {
  if (!(language in LANGUAGES)) return;
  current = language;
  try {
    localStorage.setItem(STORAGE_KEY, language);
  } catch {
    // not saved: it lasts until the page is reloaded
  }
  applyTexts();
}

/** Puts the texts of the current language in the page (see the header). */
export function applyTexts(root = document) {
  document.documentElement.lang = current;
  for (const el of root.querySelectorAll('[data-i18n]')) el.textContent = t(el.dataset.i18n);
  for (const el of root.querySelectorAll('[data-i18n-placeholder]')) {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  }
  for (const el of root.querySelectorAll('[data-i18n-aria-label]')) {
    el.setAttribute('aria-label', t(el.dataset.i18nAriaLabel));
  }
}
