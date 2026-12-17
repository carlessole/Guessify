// Song links: which service a scanned or pasted text points to, and the song's id.
// Pure functions, no browser APIs (unit-tested in test/links.test.js).
import { parseSpotifyTrack } from './spotify.js';
import { parseYouTubeVideo } from './youtube.js';

/**
 * @typedef {{ provider: 'spotify' | 'youtube', id: string, start: number }} Song
 *   start: where to start playing, in seconds
 */

/**
 * Reads a song from a scanned or pasted text.
 * @returns {Song | { error: 'short-link' | 'not-a-song' }}
 */
export function parseSongLink(text) {
  const spotify = parseSpotifyTrack(text);
  if (!spotify.error) return { provider: 'spotify', id: spotify.id, start: 0 };
  if (spotify.error === 'short-link') return { error: 'short-link' };
  const youtube = parseYouTubeVideo(text);
  if (!youtube.error) return { provider: 'youtube', ...youtube };
  return { error: 'not-a-song' };
}

/**
 * Takes the link out of a pasted text. Sharing a song from an app often
 * adds words around it ("Listen to … on Spotify: https://…").
 */
export function extractLink(text) {
  const value = String(text).trim();
  return /https?:\/\/\S+|spotify:track:\S+/.exec(value)?.[0] ?? value;
}
