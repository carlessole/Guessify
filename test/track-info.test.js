import { afterEach, test } from 'node:test';
import assert from 'node:assert/strict';
import {
  fetchTrackInfo,
  fromOEmbed,
  fromServer,
  fromYouTubeOEmbed,
} from '../public/js/track-info.js';

const ID = '7AmmMC5pdRc6nyvbZXvnOp';
const SONG = { provider: 'spotify', id: ID };
const COVER = 'https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02cover';
const realFetch = globalThis.fetch;
const realWarn = console.warn;

afterEach(() => {
  globalThis.fetch = realFetch;
  console.warn = realWarn;
});

// Replaces fetch with one that answers `respond(url)`, and records the URLs.
function stubFetch(respond) {
  const urls = [];
  globalThis.fetch = async (url) => {
    urls.push(String(url));
    return respond(url);
  };
  console.warn = () => {}; // the failure cases log a warning on purpose
  return urls;
}

test('maps the oEmbed response', () => {
  assert.deepEqual(fromOEmbed({ title: ' Obertura ', thumbnail_url: COVER }), {
    title: 'Obertura',
    artist: null,
    year: null,
    cover: COVER,
  });
  assert.deepEqual(fromOEmbed({ title: 'Obertura' }), {
    title: 'Obertura',
    artist: null,
    year: null,
    cover: null,
  });
});

test('returns null when the oEmbed response has nothing useful', () => {
  for (const data of [null, undefined, {}, { title: '   ' }, { title: 42 }]) {
    assert.equal(fromOEmbed(data), null, JSON.stringify(data));
  }
});

test('asks oEmbed for the track link', async () => {
  const urls = stubFetch(() => Response.json({ title: 'Obertura', thumbnail_url: COVER }));
  const info = await fetchTrackInfo(SONG);
  assert.equal(info.title, 'Obertura');
  assert.equal(
    urls[0],
    `https://open.spotify.com/oembed?url=${encodeURIComponent(`https://open.spotify.com/track/${ID}`)}`,
  );
});

test('returns null instead of throwing when the data cannot be fetched', async () => {
  stubFetch(() => new Response('Not found', { status: 404 }));
  assert.equal(await fetchTrackInfo(SONG), null);

  stubFetch(() => {
    throw new TypeError('Failed to fetch');
  });
  assert.equal(await fetchTrackInfo(SONG), null);

  stubFetch(() => new Response('<html>', { status: 200 }));
  assert.equal(await fetchTrackInfo(SONG), null);
});

test('maps the server response', () => {
  assert.deepEqual(
    fromServer({ id: ID, title: 'Obertura', artist: 'Carpa Negra', year: 2022, cover: COVER }),
    { title: 'Obertura', artist: 'Carpa Negra', year: 2022, cover: COVER },
  );
  assert.deepEqual(fromServer({ title: 'Obertura', year: '2022' }), {
    title: 'Obertura',
    artist: null,
    year: null,
    cover: null,
  });
  assert.equal(fromServer({ id: ID, title: null, artist: null, year: null, cover: null }), null);
  assert.equal(fromServer(null), null);
});

test('asks the server when there is one', async () => {
  const urls = stubFetch(() =>
    Response.json({ id: ID, title: 'Obertura', artist: 'Carpa Negra', year: 2022, cover: COVER }),
  );
  const info = await fetchTrackInfo(SONG, { serverUrl: 'https://server.example/' });
  assert.deepEqual(urls, [`https://server.example/api/track?id=${ID}`]);
  assert.equal(info.artist, 'Carpa Negra');
  assert.equal(info.year, 2022);
});

test('uses oEmbed when the server fails or has no data', async () => {
  for (const serverAnswer of [
    () => new Response('Bad gateway', { status: 502 }),
    () => Response.json({ id: ID, title: null, artist: null, year: null, cover: null }),
  ]) {
    const urls = stubFetch((url) =>
      String(url).includes('/oembed')
        ? Response.json({ title: 'Obertura', thumbnail_url: COVER })
        : serverAnswer(),
    );
    const info = await fetchTrackInfo(SONG, { serverUrl: '' });
    assert.equal(urls.length, 2);
    assert.equal(urls[0], `api/track?id=${ID}`);
    assert.deepEqual(info, { title: 'Obertura', artist: null, year: null, cover: COVER });
  }
});

const VIDEO = { provider: 'youtube', id: 'dQw4w9WgXcQ' };
const THUMBNAIL = 'https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg';

test("maps YouTube's oEmbed response, without ' - Topic' in the channel", () => {
  assert.deepEqual(
    fromYouTubeOEmbed({
      title: 'Obertura',
      author_name: 'Carpa Negra - Topic',
      thumbnail_url: THUMBNAIL,
    }),
    { title: 'Obertura', artist: 'Carpa Negra', year: null, cover: THUMBNAIL },
  );
  assert.deepEqual(fromYouTubeOEmbed({ title: 'Obertura', author_name: ' ' }), {
    title: 'Obertura',
    artist: null,
    year: null,
    cover: null,
  });
  for (const data of [null, {}, { author_name: 'Carpa Negra' }]) {
    assert.equal(fromYouTubeOEmbed(data), null, JSON.stringify(data));
  }
});

test("asks YouTube's oEmbed for a video, even with a server", async () => {
  const urls = stubFetch(() =>
    Response.json({ title: 'Obertura', author_name: 'Carpa Negra', thumbnail_url: THUMBNAIL }),
  );
  const info = await fetchTrackInfo(VIDEO, { serverUrl: '' });
  assert.deepEqual(urls, [
    `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent('https://www.youtube.com/watch?v=dQw4w9WgXcQ')}`,
  ]);
  assert.deepEqual(info, {
    title: 'Obertura',
    artist: 'Carpa Negra',
    year: null,
    cover: THUMBNAIL,
  });
});

test('returns null when the video data cannot be fetched', async () => {
  stubFetch(() => new Response('Unauthorized', { status: 401 })); // e.g. embedding not allowed
  assert.equal(await fetchTrackInfo(VIDEO), null);
});
