// The YouTube player: the official embed, driven through YouTube's IFrame Player API.
// https://developers.google.com/youtube/iframe_api_reference
// Used through player.js, which picks the player for each song. It has the same
// interface as spotify-player.js. YouTube always plays the full video, with no login.

const API_URL = 'https://www.youtube.com/iframe_api';
const TIMEOUT_MS = 15000;
const PLAYING = 1; // YT.PlayerState.PLAYING

let host = null; // element that holds the player
let player = null; // the YT.Player, once it is ready
let state = -1; // the last YT.PlayerState
let apiPromise = null;
let wantsToPlay = false; // play() was asked and the video hasn't started yet

// Playback state. YouTube sends no progress events, so it is read when asked.
export const playback = {
  get position() {
    return player?.getCurrentTime?.() ?? 0;
  },
  get duration() {
    return player?.getDuration?.() ?? 0;
  },
  get isPaused() {
    return state !== PLAYING;
  },
  error: null, // YouTube's error code when the video can't be played (removed, private, no embed)
};

/** Element where the player is created. Call once before load(). */
export function mount(element) {
  host = element;
}

/** Loads the YouTube IFrame Player API script once. */
export function loadApi() {
  apiPromise ??= new Promise((resolve, reject) => {
    if (window.YT?.Player) {
      resolve(window.YT);
      return;
    }
    const fail = (message) => {
      clearTimeout(timer);
      apiPromise = null; // allow a retry
      reject(new Error(message));
    };
    const timer = setTimeout(() => fail('The YouTube player is not responding'), TIMEOUT_MS);
    window.onYouTubeIframeAPIReady = () => {
      clearTimeout(timer);
      resolve(window.YT);
    };
    const script = document.createElement('script');
    script.src = API_URL;
    script.async = true;
    script.onerror = () => fail('Could not load the YouTube player');
    document.head.append(script);
  });
  return apiPromise;
}

/**
 * Loads a video in the player (without playing it).
 * @param {string} id YouTube video id
 * @param {{ start?: number }} options start: where to start, in seconds
 */
export async function load(id, { start = 0 } = {}) {
  playback.error = null;
  state = -1;
  if (player) {
    player.cueVideoById({ videoId: id, startSeconds: start });
    return;
  }

  const YT = await loadApi();
  const target = document.createElement('div');
  host.replaceChildren(target);
  await new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error('The YouTube player is not responding')),
      TIMEOUT_MS,
    );
    const created = new YT.Player(target, {
      width: '100%',
      height: '100%',
      videoId: id,
      // playsinline: on iPhone, play inside the page instead of full screen.
      playerVars: { start, playsinline: 1, rel: 0 },
      events: {
        onReady: () => {
          clearTimeout(timer);
          player = created;
          resolve();
        },
        onStateChange: (event) => {
          state = event.data;
          if (state === PLAYING) wantsToPlay = false;
        },
        onError: (event) => {
          playback.error = event.data;
        },
      },
    });
  });
}

/** Starts playing. Retries once, like the Spotify player. */
export function play() {
  wantsToPlay = true;
  player?.playVideo();
  setTimeout(() => wantsToPlay && player?.playVideo(), 1500);
}

/** Loads the video again without playing it, so Reveal shows it instead of suggestions. */
export function showTrack(id, { start = 0 } = {}) {
  wantsToPlay = false;
  player?.cueVideoById({ videoId: id, startSeconds: start });
}

export function pause() {
  wantsToPlay = false;
  player?.pauseVideo();
}

/** Removes the player. */
export function destroy() {
  pause();
  try {
    player?.destroy();
  } catch {
    // already gone
  }
  player = null;
  state = -1;
  host?.replaceChildren();
}
