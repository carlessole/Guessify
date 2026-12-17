// Song data for "Reveal".
//  - Serverless: Spotify's public oEmbed, which the browser can read directly
//    (it allows any origin). Title and cover only.
//    https://developer.spotify.com/documentation/embeds/reference/oembed
//  - Server: server.py's /api/track, which also has the artist and year. If the
//    server fails, oEmbed is used instead.
//  - YouTube, in both modes: YouTube's oEmbed, which the browser can also read.
//    Title, channel (as the artist) and thumbnail; YouTube has no release year.
//    https://oembed.com/

const OEMBED_URL = 'https://open.spotify.com/oembed';
const YOUTUBE_OEMBED_URL = 'https://www.youtube.com/oembed';

/**
 * @typedef {{ title: string | null, artist: string | null, year: number | null, cover: string | null }} TrackInfo
 */

const text = (value) => (typeof value === 'string' && value.trim() ? value.trim() : null);

/** oEmbed response → TrackInfo, or null if it has nothing useful. */
export function fromOEmbed(data) {
  const title = text(data?.title);
  const cover = text(data?.thumbnail_url);
  if (!title && !cover) return null;
  return { title, artist: null, year: null, cover };
}

/** YouTube's oEmbed response → TrackInfo, or null if it has nothing useful. */
export function fromYouTubeOEmbed(data) {
  const title = text(data?.title);
  const cover = text(data?.thumbnail_url);
  // Auto-generated music channels are called "<Artist> - Topic".
  const artist = text(text(data?.author_name)?.replace(/\s+-\s+Topic$/, ''));
  if (!title && !cover) return null;
  return { title, artist, year: null, cover };
}

/** server.py response → TrackInfo, or null if it has nothing useful. */
export function fromServer(data) {
  const info = {
    title: text(data?.title),
    artist: text(data?.artist),
    year: Number.isInteger(data?.year) ? data.year : null,
    cover: text(data?.cover),
  };
  return Object.values(info).some((value) => value !== null) ? info : null;
}

async function getJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

/**
 * Fetches the song data. Never throws: returns null if it can't be fetched.
 * @param {{ provider: 'spotify' | 'youtube', id: string }} song
 * @param {{ serverUrl?: string | null }} options serverUrl: where server.py is
 *   ('' = same address as the page); null or missing = Serverless
 * @returns {Promise<TrackInfo | null>}
 */
export async function fetchTrackInfo({ provider, id }, { serverUrl = null } = {}) {
  if (provider === 'youtube') return fetchYouTubeInfo(id);
  if (serverUrl !== null) {
    try {
      const info = fromServer(await getJson(`${serverUrl}api/track?id=${encodeURIComponent(id)}`));
      if (info) return info;
    } catch (err) {
      console.warn('The server could not give the song data, using oEmbed:', err);
    }
  }
  try {
    const track = `https://open.spotify.com/track/${id}`;
    return fromOEmbed(await getJson(`${OEMBED_URL}?url=${encodeURIComponent(track)}`));
  } catch (err) {
    console.warn('Could not get the song data:', err);
    return null;
  }
}

async function fetchYouTubeInfo(id) {
  try {
    const video = `https://www.youtube.com/watch?v=${id}`;
    const url = `${YOUTUBE_OEMBED_URL}?format=json&url=${encodeURIComponent(video)}`;
    return fromYouTubeOEmbed(await getJson(url));
  } catch (err) {
    console.warn('Could not get the video data:', err);
    return null;
  }
}
