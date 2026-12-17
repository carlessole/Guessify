// The Spotify player: the official embed, driven through Spotify's iFrame API.
// Used through player.js, which picks the player for each song.
// https://developer.spotify.com/documentation/embeds/references/iframe-api
//
// "Preview only" uses an anonymous player: the iframe is created with the
// `credentialless` attribute (Chrome/Edge), so it opens without the browser's
// Spotify cookies and plays the 30-second preview even if someone is logged in.

const API_URL = 'https://open.spotify.com/embed/iframe-api/v1';
const API_TIMEOUT_MS = 15000;

// Playback state, kept up to date by Spotify's 'playback_update' events.
export const playback = { position: 0, duration: 0, isPaused: true };

let host = null; // element that holds the player
let controller = null;
let anonymous = false; // how the current controller was created
let apiPromise = null;
let wantsToPlay = false; // play() was asked before the player was ready

/** Element where the player is created. Call once before load(). */
export function mount(element) {
  host = element;
}

/** Loads the Spotify iFrame API script once. */
export function loadApi() {
  apiPromise ??= new Promise((resolve, reject) => {
    const fail = (message) => {
      clearTimeout(timer);
      apiPromise = null; // allow a retry
      reject(new Error(message));
    };
    const timer = setTimeout(() => fail('The Spotify player is not responding'), API_TIMEOUT_MS);
    window.onSpotifyIframeApiReady = (api) => {
      clearTimeout(timer);
      resolve(api);
    };
    const script = document.createElement('script');
    script.src = API_URL;
    script.async = true;
    script.onerror = () => fail('Could not load the Spotify player');
    document.head.append(script);
  });
  return apiPromise;
}

/**
 * Loads a track in the player (without playing it).
 * @param {string} id Spotify track id
 * @param {{ previewOnly?: boolean }} options
 */
export async function load(id, { previewOnly }) {
  const uri = `spotify:track:${id}`;
  playback.position = 0;
  playback.isPaused = true;

  // Switching between preview and full song needs a new iframe.
  if (controller && anonymous !== previewOnly) destroy();
  if (controller) {
    controller.loadUri(uri);
    return;
  }

  const api = await loadApi();
  const target = document.createElement('div');
  host.replaceChildren(target);
  await new Promise((resolve) => {
    const restore = previewOnly ? makeIframesCredentialless() : () => {};
    setTimeout(restore, 5000); // in case the callback never comes
    api.createController(target, { uri, width: '100%', height: '100%' }, (c) => {
      restore();
      controller = c;
      anonymous = previewOnly;
      c.addListener('ready', () => {
        if (wantsToPlay) c.play();
      });
      c.addListener('playback_update', (event) => {
        playback.position = event.data.position / 1000;
        playback.duration = event.data.duration / 1000;
        playback.isPaused = event.data.isPaused;
        if (!event.data.isPaused) wantsToPlay = false;
      });
      resolve();
    });
  });

  if (previewOnly && host.querySelector('iframe')?.credentialless === undefined) {
    console.warn('This browser has no "credentialless" iframes: the full song may play.');
  }
}

/** Starts playing. Retries once: right after loading, Spotify sometimes ignores it. */
export function play() {
  wantsToPlay = true;
  controller?.play();
  setTimeout(() => wantsToPlay && controller?.play(), 1500);
}

/**
 * Loads the track again without playing it. When the preview ends, Spotify
 * shows an ad for the full track instead of the track card; this brings the
 * card (cover, title, artist) back.
 */
export function showTrack(id) {
  wantsToPlay = false;
  controller?.loadUri(`spotify:track:${id}`);
}

export function pause() {
  wantsToPlay = false;
  controller?.pause();
}

/** Removes the player, which is the only sure way to silence it. */
export function destroy() {
  pause();
  try {
    controller?.destroy();
  } catch {
    // already gone
  }
  controller = null;
  playback.isPaused = true;
  host?.replaceChildren();
}

// While active, every iframe created on the page gets the `credentialless`
// attribute. The iFrame API creates its iframe itself, so this is the only way
// to add it before the iframe loads. Returns the function that undoes it.
function makeIframesCredentialless() {
  const original = Document.prototype.createElement;
  let active = true;
  Document.prototype.createElement = function (tag, ...rest) {
    const element = original.call(this, tag, ...rest);
    if (String(tag).toLowerCase() === 'iframe') element.setAttribute('credentialless', '');
    return element;
  };
  return () => {
    if (!active) return;
    active = false;
    Document.prototype.createElement = original;
  };
}
