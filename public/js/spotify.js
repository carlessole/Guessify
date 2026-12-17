// Spotify links: pure functions, no browser APIs (unit-tested in test/spotify.test.js).

const TRACK_ID = /^[A-Za-z0-9]{22}$/;
const SHORT_LINK_HOSTS = new Set(['spotify.link', 'spoti.fi']);

/**
 * Reads a Spotify track id from a scanned or pasted text.
 * Accepts https://open.spotify.com/track/<id> (with /intl-xx/, /embed/ or ?si=…)
 * and spotify:track:<id>.
 * @returns {{ id: string } | { error: 'short-link' | 'not-a-track' }}
 */
export function parseSpotifyTrack(text) {
  const value = String(text).trim();

  const uri = /^spotify:track:([^:?\s]+)$/.exec(value);
  if (uri) return TRACK_ID.test(uri[1]) ? { id: uri[1] } : { error: 'not-a-track' };

  let url;
  try {
    url = new URL(value);
  } catch {
    return { error: 'not-a-track' };
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return { error: 'not-a-track' };
  // Short links redirect to the track, but the browser can't follow them (no CORS).
  if (SHORT_LINK_HOSTS.has(url.hostname)) return { error: 'short-link' };
  if (url.hostname !== 'open.spotify.com') return { error: 'not-a-track' };

  const id = /^(?:\/intl-[a-z-]+)?(?:\/embed)?\/track\/([^/]+)\/?$/i.exec(url.pathname)?.[1];
  return id && TRACK_ID.test(id) ? { id } : { error: 'not-a-track' };
}

/**
 * Takes the link out of a pasted text. Sharing a song from an app often
 * adds words around it ("Listen to … on Spotify: https://…").
 */
export function extractLink(text) {
  const value = String(text).trim();
  return /https?:\/\/\S+|spotify:track:\S+/.exec(value)?.[0] ?? value;
}
