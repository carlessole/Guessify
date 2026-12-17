import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractLink, parseSongLink } from '../public/js/links.js';

const SPOTIFY_ID = '4uLU6hMCjMI75M1A2tKUQC';

test('reads a Spotify song', () => {
  assert.deepEqual(parseSongLink(`https://open.spotify.com/track/${SPOTIFY_ID}?si=abc`), {
    provider: 'spotify',
    id: SPOTIFY_ID,
    start: 0,
  });
  assert.deepEqual(parseSongLink(`spotify:track:${SPOTIFY_ID}`), {
    provider: 'spotify',
    id: SPOTIFY_ID,
    start: 0,
  });
});

test('reads a YouTube video, with its start time', () => {
  assert.deepEqual(parseSongLink('https://youtu.be/dQw4w9WgXcQ?t=30'), {
    provider: 'youtube',
    id: 'dQw4w9WgXcQ',
    start: 30,
  });
});

test('keeps the short-link error, and anything else is not a song', () => {
  assert.deepEqual(parseSongLink('https://spotify.link/AbCdEf'), { error: 'short-link' });
  for (const text of ['', 'hello', 'https://open.spotify.com/album/1DFixLWuPkv3KT3TnV35m3']) {
    assert.deepEqual(parseSongLink(text), { error: 'not-a-song' }, text);
  }
});

test('extracts the link from shared text', () => {
  const link = `https://open.spotify.com/track/${SPOTIFY_ID}?si=abc`;
  assert.equal(extractLink(`Listen to this song on Spotify: ${link}`), link);
  assert.equal(extractLink(`  ${link}\n`), link);
  assert.equal(extractLink(`spotify:track:${SPOTIFY_ID} is great`), `spotify:track:${SPOTIFY_ID}`);
  const video = 'https://youtu.be/dQw4w9WgXcQ?si=xyz';
  assert.equal(extractLink(`Check this out ${video}`), video);
  assert.equal(extractLink('  no link here '), 'no link here');
});
