// Languages: every text users see, in English and Catalan.
//
// In index.html, elements say which text they show:
//   data-i18n="key"             → textContent
//   data-i18n-placeholder="key" → placeholder
//   data-i18n-aria-label="key"  → aria-label
//   data-i18n-html="key"        → innerHTML (only for long texts with markup, like the
//                                 instructions; the texts are ours, never user input)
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
    modeServer: 'Server (Spotify artist and year)',
    serverChecking: 'Looking for a server…',
    serverlessLead: 'Serverless: no artist or year for Spotify songs.',
    serverlessWhy: 'Spotify only lets the browser read the title and cover.',
    serverNone: 'Server mode needs server.py behind this page, and there is none.',
    serverAvailable: 'Choose Server to see them.',
    scanHint: "Point at a card's QR code",
    pasteLink: 'Or paste a Spotify or YouTube link',
    linkLabel: 'Song link',
    playLink: '▶ Play',
    cameraPermission:
      "Can't use the camera. Allow camera access in the browser and try again, or paste a link.",
    cameraHttps: 'The camera only works over HTTPS. Paste a link instead.',
    shortLink: 'Short Spotify links don’t work: use the full open.spotify.com/track/… link.',
    notSongLink: 'That is not a Spotify song or YouTube video link.',
    notSongQr: 'This QR is not a Spotify song or a YouTube video.',
    getReady: 'Get ready!',
    loading: 'Loading…',
    tapToPlay: '▶ Tap to play',
    soundBlocked: 'The browser blocked the sound.',
    stop: '■ Stop',
    timesUp: 'Time’s up!',
    reveal: 'Reveal',
    noData: "Couldn't get the song details.",
    next: 'Scan the next one',
    playerError: "Couldn't load the player.",
    videoError:
      "This YouTube video can't be played here: it was removed, it is private or its owner doesn't allow it.",
    tryAgain: 'Try again',
    options: 'Options',
    duration: 'Duration (seconds)',
    countdownOption: 'Countdown (seconds)',
    countdownOff: '0 = off',
    previewOnly: 'Spotify: preview only (30 s)',
    fullSongNote:
      '⚠ The full Spotify song needs a Spotify login in this browser, and it only plays in a computer browser other than Safari. Otherwise, the preview plays.',
    fullSongTip:
      'Tip for Android: in Chrome, turn on “Desktop site” and the phone works like a computer.',
    spotifyLogin: 'Log in to Spotify',
    instructions: 'Instructions',
    instructionsBody: `
      <h3>How it works</h3>
      <ol>
        <li>Tap <b>Start</b> and allow the camera.</li>
        <li>Point at a card's QR code, or paste a Spotify or YouTube link in the box and tap
          <b>▶ Play</b>. First comes the countdown, if it is on (3 seconds by default).</li>
        <li>The song plays by itself for the chosen seconds (at most 30 with Spotify's preview),
          with its cover hidden. <b>■ Stop</b> ends it early, and <b>↻ Play again</b> plays it
          again from the start.</li>
        <li><b>Reveal</b> shows the song; <b>Scan the next one</b> goes back to the camera.
          <b>← Home</b> comes back here from any screen.</li>
      </ol>
      <h3>Which QR codes work</h3>
      <ul>
        <li><b>Spotify songs:</b> <code>open.spotify.com/track/…</code> or
          <code>spotify:track:…</code>. Short links (<code>spotify.link</code>), albums and
          playlists don't work.</li>
        <li><b>YouTube videos:</b> <code>youtube.com/watch?v=…</code>, <code>youtu.be/…</code> or
          <code>music.youtube.com/watch?v=…</code>. A start time in the link starts the song
          there (see below). YouTube always plays the full song, with no account, but it may
          show an ad first (see below); Reveal shows the title and the channel, never the
          year.</li>
      </ul>
      <p>Other services don't work.</p>
      <h3>Start a YouTube video at a given second</h3>
      <p>Add <code>t=</code> and the seconds to a YouTube link, and the song starts there (also
        with <b>↻ Play again</b>). Handy to skip a long intro. For example,
        <code>youtu.be/dQw4w9WgXcQ?t=43</code> starts at 0:43, and
        <code>youtube.com/watch?v=dQw4w9WgXcQ&amp;t=1m30s</code> at 1:30. Put <code>?</code>
        before <code>t=</code> if the link has nothing after a <code>?</code> yet, and
        <code>&amp;</code> if it does. In YouTube, <i>Share → Start at</i> makes this link for
        you.</p>
      <h3>Preview or full song (Spotify)</h3>
      <ul>
        <li><b>Preview only</b> (on): Spotify's 30-second clip. No Spotify account needed.</li>
        <li><b>Full song</b> (off): plays from the beginning. It needs a Spotify login in this
          browser, and it only plays in a computer browser other than Safari. Otherwise, the preview
          plays. Tip for Android: in Chrome, turn on “Desktop site” and the phone works like a
          computer.</li>
      </ul>
      <h3>Modes</h3>
      <ul>
        <li><b>Serverless</b> (default): Reveal shows the cover and the title (and the channel,
          for YouTube videos), plus the player. Works anywhere, with nothing else to run.</li>
        <li><b>Server</b>: also the artist and the <b>year</b> of Spotify songs. It needs
          <code>server.py</code> behind the page; if there is none, the option is disabled.</li>
      </ul>
      <p>Why? From a web page, Spotify only lets the browser read a song's title and cover.
        The artist and year are on Spotify's player page, which only a server can read.
        YouTube videos show the same in both modes: title, channel and cover, never the year.</p>
      <h3>If something goes wrong</h3>
      <ul>
        <li><b>No sound:</b> tap <b>▶ Tap to play</b> if it appears, and check the volume.</li>
        <li><b>No camera:</b> allow the camera for this page in the browser, or paste the link.</li>
        <li><b>An ad plays (YouTube):</b> a YouTube video may sometimes start with an ad. It
          can't be skipped, because the player is covered: wait for it to end. If it happens
          often, tell us on <a href="https://github.com/carlessole/guessify/issues" target="_blank" rel="noopener">GitHub</a> and we'll look for a way to handle it.</li>
      </ul>`,
    privacy: 'Privacy and terms',
    privacyBody: `
      <p>Guessify collects no personal data: no accounts, no analytics and no cookies of its
        own. The options and the language are saved only in this browser. The camera is only
        used here, in the browser, to read QR codes: no image leaves the phone.</p>
      <p>The songs play, and their data for <b>Reveal</b> is read, through Spotify and YouTube,
        whose players may use their own cookies and collect data under their own policies:
        <a href="https://www.spotify.com/legal/privacy-policy/" target="_blank" rel="noopener">Spotify Privacy Policy</a> and <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">Google Privacy Policy</a>.
        In <b>Server</b> mode, the id of each Spotify song is also sent to the Guessify server,
        to get its artist and year.</p>
      <p>Guessify only uses the public addresses that a browser would use for each song: the
        link on the card (the same one Spotify or YouTube gives with <i>Share</i>), their official
        player and their public song data. It uses no private APIs, keys or accounts of its own,
        and what can't be played in a browser can't be played here either.</p>
      <p>By playing YouTube videos, you agree to the <a href="https://www.youtube.com/t/terms" target="_blank" rel="noopener">YouTube Terms of Service</a>;
        by playing Spotify songs, to the <a href="https://www.spotify.com/legal/end-user-agreement/" target="_blank" rel="noopener">Spotify Terms of Use</a>.</p>
      <p>Guessify is a free, non-profit hobby project, not affiliated with Spotify or YouTube.
        It uses their official players (<a href="https://github.com/carlessole/guessify#how-guessify-uses-spotify-and-youtube" target="_blank" rel="noopener">more about it</a>). If Spotify,
        YouTube or a rights holder has any concern, we will gladly change or remove whatever
        they ask.</p>`,
    home: '← Home',
    playAgain: '↻ Play again',
    onSpotify: 'Playing on Spotify',
    onYoutube: 'Playing on YouTube',
  },
  ca: {
    tagline: 'Escaneja una carta, escolta la cançó i endevina-\u2060la.', // \u2060: no line break at the hyphen
    start: 'Comença',
    language: 'Idioma',
    mode: 'Mode',
    modeServerless: 'Sense servidor',
    modeServer: 'Amb servidor (artista i any de Spotify)',
    serverChecking: 'Buscant el servidor…',
    serverlessLead: 'Sense servidor: ni artista ni any a les cançons de Spotify.',
    serverlessWhy: 'Des del navegador, Spotify només deixa llegir el títol i la caràtula.',
    serverNone: "El mode amb servidor necessita server.py darrere la pàgina, i no n'hi ha.",
    serverAvailable: "Tria «Amb servidor» per veure'ls.",
    scanHint: "Apunta al QR d'una carta",
    pasteLink: 'O enganxa un enllaç de Spotify o YouTube',
    linkLabel: 'Enllaç de la cançó',
    playLink: '▶ Sona',
    cameraPermission:
      'No es pot fer servir la càmera. Dona permís de càmera al navegador i torna-ho a provar, o enganxa un enllaç.',
    cameraHttps: 'La càmera només funciona amb HTTPS. Enganxa un enllaç.',
    shortLink:
      "Els enllaços curts de Spotify no funcionen: fes servir l'enllaç sencer open.spotify.com/track/…",
    notSongLink: 'Aquest enllaç no és ni una cançó de Spotify ni un vídeo de YouTube.',
    notSongQr: 'Aquest QR no és ni una cançó de Spotify ni un vídeo de YouTube.',
    getReady: 'Preparats!',
    loading: 'Carregant…',
    tapToPlay: '▶ Toca per fer-la sonar',
    soundBlocked: 'El navegador ha bloquejat el so.',
    stop: '■ Atura',
    timesUp: "S'ha acabat el temps!",
    reveal: 'Revela',
    noData: "No s'han pogut obtenir les dades de la cançó.",
    next: 'Escaneja la següent',
    playerError: "No s'ha pogut carregar el reproductor.",
    videoError:
      "Aquest vídeo de YouTube no es pot reproduir aquí: l'han esborrat, és privat o el propietari no ho permet.",
    tryAgain: 'Torna-ho a provar',
    options: 'Opcions',
    duration: 'Durada (segons)',
    countdownOption: 'Compte enrere (segons)',
    countdownOff: '0 = sense',
    previewOnly: 'Spotify: només la previsualització (30 s)',
    fullSongNote:
      '⚠ La cançó sencera de Spotify necessita haver iniciat sessió a Spotify en aquest navegador, i només sona en un navegador d’ordinador que no sigui Safari. Si no, sona la previsualització.',
    fullSongTip:
      'Truc per a Android: a Chrome, activa «Desktop site» (versió per a ordinador) i el mòbil funcionarà com un ordinador.',
    spotifyLogin: 'Inicia sessió a Spotify',
    instructions: 'Instruccions',
    instructionsBody: `
      <h3>Com funciona</h3>
      <ol>
        <li>Toca <b>Comença</b> i dona permís a la càmera.</li>
        <li>Apunta al QR d'una carta, o enganxa un enllaç de Spotify o YouTube a la caixa i toca
          <b>▶ Sona</b>. Primer hi ha el compte enrere, si està activat (3 segons per defecte).</li>
        <li>La cançó sona sola durant els segons triats (com a màxim 30 amb la previsualització
          de Spotify), amb la caràtula amagada. <b>■ Atura</b> l'acaba abans, i
          <b>↻ Torna-la a posar</b> la fa sonar de nou des del principi.</li>
        <li><b>Revela</b> mostra la cançó; <b>Escaneja la següent</b> torna a la càmera.
          <b>← Inici</b> torna aquí des de qualsevol pantalla.</li>
      </ol>
      <h3>Quins QR funcionen</h3>
      <ul>
        <li><b>Cançons de Spotify:</b> <code>open.spotify.com/track/…</code> o
          <code>spotify:track:…</code>. Els enllaços curts (<code>spotify.link</code>), els àlbums
          i les llistes no funcionen.</li>
        <li><b>Vídeos de YouTube:</b> <code>youtube.com/watch?v=…</code>, <code>youtu.be/…</code> o
          <code>music.youtube.com/watch?v=…</code>. Si l'enllaç porta un temps d'inici, la cançó
          comença allà (mira més avall). YouTube sempre posa la cançó sencera, sense compte,
          però pot posar un anunci abans (mira més avall); Revela mostra el títol i el canal, mai
          l'any.</li>
      </ul>
      <p>Altres serveis no funcionen.</p>
      <h3>Començar un vídeo de YouTube en un segon concret</h3>
      <p>Afegeix <code>t=</code> i els segons a un enllaç de YouTube, i la cançó començarà allà
        (també amb <b>↻ Torna-la a posar</b>). Va bé per saltar-se una intro llarga. Per exemple,
        <code>youtu.be/dQw4w9WgXcQ?t=43</code> comença al 0:43, i
        <code>youtube.com/watch?v=dQw4w9WgXcQ&amp;t=1m30s</code>, a l'1:30. Posa <code>?</code>
        davant de <code>t=</code> si l'enllaç encara no té cap <code>?</code>, i <code>&amp;</code>
        si ja en té. A YouTube, l'opció de començar en un moment concret de <i>Comparteix</i> et
        fa l'enllaç.</p>
      <h3>Previsualització o cançó sencera (Spotify)</h3>
      <ul>
        <li><b>Només la previsualització</b> (activada): el fragment de 30 segons de Spotify.
          No cal compte de Spotify.</li>
        <li><b>Cançó sencera</b> (desactivada): sona des del principi. Cal haver iniciat sessió a Spotify en
          aquest navegador, i només sona en un navegador d’ordinador que no sigui Safari. Si no, sona
          la previsualització. Truc per a Android: a Chrome, activa «Desktop site» (versió per a
          ordinador) i el mòbil funcionarà com un ordinador.</li>
      </ul>
      <h3>Modes</h3>
      <ul>
        <li><b>Sense servidor</b> (per defecte): Revela mostra la caràtula i el títol (i el canal,
          als vídeos de YouTube), i el reproductor. Funciona a qualsevol lloc, sense res més.</li>
        <li><b>Amb servidor</b>: també l'artista i l'<b>any</b> de les cançons de Spotify.
          Necessita <code>server.py</code> darrere la pàgina; si no n'hi ha, l'opció està
          desactivada.</li>
      </ul>
      <p>Per què? Des d'una pàgina web, Spotify només deixa llegir el títol i la caràtula
        d'una cançó. L'artista i l'any són a la pàgina del reproductor de Spotify, que només
        pot llegir un servidor.
        Els vídeos de YouTube mostren el mateix en tots dos modes: títol, canal i caràtula, mai l'any.</p>
      <h3>Si alguna cosa falla</h3>
      <ul>
        <li><b>No se sent res:</b> toca <b>▶ Toca per fer-la sonar</b> si apareix, i mira el
          volum.</li>
        <li><b>No va la càmera:</b> dona permís de càmera a aquesta pàgina al navegador, o
          enganxa l'enllaç.</li>
        <li><b>Surt un anunci (YouTube):</b> de vegades, un vídeo de YouTube pot començar amb un
          anunci. No es pot saltar, perquè el reproductor està tapat: espera que acabi. Si passa
          sovint, digues-ho a <a href="https://github.com/carlessole/guessify/issues" target="_blank" rel="noopener">GitHub</a> i ja estudiarem com solucionar-ho.</li>
      </ul>`,
    privacy: 'Privacitat i condicions',
    privacyBody: `
      <p>Guessify no recull cap dada personal: no té comptes, ni estadístiques, ni galetes
        pròpies. Les opcions i l'idioma només es desen en aquest navegador. La càmera només es
        fa servir aquí, al navegador, per llegir els QR: cap imatge surt del mòbil.</p>
      <p>Les cançons sonen, i les seves dades per a <b>Revela</b> es llegeixen, a través de
        Spotify i YouTube, els reproductors dels quals poden fer servir les seves pròpies galetes
        i recollir dades segons les seves polítiques:
        <a href="https://www.spotify.com/legal/privacy-policy/" target="_blank" rel="noopener">política de privacitat de Spotify</a> i
        <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">política de privacitat de Google</a>. En el mode <b>Amb servidor</b>,
        l'identificador de cada cançó de Spotify també s'envia al servidor de Guessify per
        obtenir-ne l'artista i l'any.</p>
      <p>Guessify només fa servir les adreces públiques que faria servir un navegador per a cada
        cançó: l'enllaç de la carta (el mateix que dona Spotify o YouTube amb <i>Comparteix</i>),
        el seu reproductor oficial i les dades públiques de la cançó. No fa servir cap API
        privada, clau ni compte propi, i el que no es pot reproduir en un navegador tampoc es pot
        reproduir aquí.</p>
      <p>En reproduir vídeos de YouTube, acceptes les
        <a href="https://www.youtube.com/t/terms" target="_blank" rel="noopener">condicions del servei de YouTube</a>; en reproduir cançons de Spotify, les
        <a href="https://www.spotify.com/legal/end-user-agreement/" target="_blank" rel="noopener">condicions d'ús de Spotify</a>.</p>
      <p>Guessify és un projecte personal, gratuït i sense ànim de lucre, sense cap relació amb
        Spotify ni YouTube. Fa servir els seus reproductors oficials (<a href="https://github.com/carlessole/guessify#how-guessify-uses-spotify-and-youtube" target="_blank" rel="noopener">més informació</a>). Si Spotify, YouTube
        o algun titular de drets té qualsevol inquietud, canviarem o traurem de bon grat el que
        ens demanin.</p>`,
    home: '← Inici',
    playAgain: '↻ Torna-la a posar',
    onSpotify: 'Sonant a Spotify',
    onYoutube: 'Sonant a YouTube',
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
  for (const el of root.querySelectorAll('[data-i18n-html]')) el.innerHTML = t(el.dataset.i18nHtml);
}
