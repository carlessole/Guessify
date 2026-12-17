// YouTube links: pure functions, no browser APIs (unit-tested in test/youtube.test.js).

const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
const HOSTS = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com']);
const NOT_A_VIDEO = { error: 'not-a-video' };

/**
 * Reads a YouTube video id, and where to start if the link says it (t= or start=).
 * Accepts youtube.com/watch?v=<id> (also www., m. and music.), youtu.be/<id>,
 * and /shorts/<id>, /embed/<id> or /live/<id>.
 * @returns {{ id: string, start: number } | { error: 'not-a-video' }}
 */
export function parseYouTubeVideo(text) {
  let url;
  try {
    url = new URL(String(text).trim());
  } catch {
    return NOT_A_VIDEO;
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return NOT_A_VIDEO;

  let id = null;
  if (url.hostname === 'youtu.be') {
    id = /^\/([^/]+)\/?$/.exec(url.pathname)?.[1];
  } else if (HOSTS.has(url.hostname)) {
    id = /^\/watch\/?$/.test(url.pathname)
      ? url.searchParams.get('v')
      : /^\/(?:shorts|embed|live)\/([^/]+)\/?$/.exec(url.pathname)?.[1];
  }
  if (!id || !VIDEO_ID.test(id)) return NOT_A_VIDEO;
  return { id, start: parseStart(url.searchParams.get('t') ?? url.searchParams.get('start')) };
}

/** A link's start time in seconds: "90", "90s", "1m30s" or "1h2m3s"; anything else is 0. */
export function parseStart(value) {
  const match = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/.exec(value ?? '');
  if (!value || !match) return 0;
  const [, hours = 0, minutes = 0, seconds = 0] = match;
  return Number(hours) * 3600 + Number(minutes) * 60 + Number(seconds);
}
