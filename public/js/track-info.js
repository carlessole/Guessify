// Song data for "Reveal": title and cover from Spotify's public oEmbed, which
// the browser can read directly (it allows any origin). It has no artist or year.
// https://developer.spotify.com/documentation/embeds/reference/oembed

const OEMBED_URL = 'https://open.spotify.com/oembed';

/**
 * @typedef {{ title: string | null, artist: string | null, year: string | null, cover: string | null }} TrackInfo
 */

/** oEmbed response → TrackInfo, or null if it has nothing useful. */
export function fromOEmbed(data) {
  const title = typeof data?.title === 'string' && data.title.trim() ? data.title.trim() : null;
  const cover = typeof data?.thumbnail_url === 'string' ? data.thumbnail_url : null;
  if (!title && !cover) return null;
  return { title, artist: null, year: null, cover };
}

/**
 * Fetches the song data. Never throws: returns null if it can't be fetched.
 * @param {string} id Spotify track id
 * @returns {Promise<TrackInfo | null>}
 */
export async function fetchTrackInfo(id) {
  try {
    const track = `https://open.spotify.com/track/${id}`;
    const res = await fetch(`${OEMBED_URL}?url=${encodeURIComponent(track)}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return fromOEmbed(await res.json());
  } catch (err) {
    console.warn('Could not get the song data:', err);
    return null;
  }
}
