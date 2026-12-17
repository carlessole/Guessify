import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractLink, parseSpotifyTrack } from '../public/js/spotify.js';

const ID = '4uLU6hMCjMI75M1A2tKUQC';

test('reads the track id from accepted links', () => {
  const links = [
    `https://open.spotify.com/track/${ID}`,
    `https://open.spotify.com/track/${ID}/`,
    `https://open.spotify.com/track/${ID}?si=abc123`,
    `https://open.spotify.com/intl-es/track/${ID}?si=abc123`,
    `https://open.spotify.com/embed/track/${ID}`,
    `http://open.spotify.com/track/${ID}`,
    `spotify:track:${ID}`,
    `  https://open.spotify.com/track/${ID}  `,
  ];
  for (const link of links) assert.deepEqual(parseSpotifyTrack(link), { id: ID }, link);
});

test('rejects short links with a specific error', () => {
  for (const link of ['https://spotify.link/AbCdEf', 'https://spoti.fi/3xYz']) {
    assert.deepEqual(parseSpotifyTrack(link), { error: 'short-link' }, link);
  }
});

test('rejects anything that is not a Spotify track', () => {
  const texts = [
    '',
    'hello',
    'https://open.spotify.com/album/1DFixLWuPkv3KT3TnV35m3',
    'https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M',
    `https://open.spotify.com/track/${ID}/extra`,
    'https://open.spotify.com/track/tooShort',
    `https://example.com/track/${ID}`,
    `https://open.spotify.com.evil.com/track/${ID}`,
    `https://www.youtube.com/watch?v=dQw4w9WgXcQ`,
    `ftp://open.spotify.com/track/${ID}`,
    'spotify:album:1DFixLWuPkv3KT3TnV35m3',
    'spotify:track:tooShort',
  ];
  for (const text of texts)
    assert.deepEqual(parseSpotifyTrack(text), { error: 'not-a-track' }, text);
});

test('extracts the link from shared text', () => {
  const link = `https://open.spotify.com/track/${ID}?si=abc`;
  assert.equal(extractLink(`Listen to this song on Spotify: ${link}`), link);
  assert.equal(extractLink(`  ${link}\n`), link);
  assert.equal(extractLink(`spotify:track:${ID} is great`), `spotify:track:${ID}`);
  assert.equal(extractLink('  no link here '), 'no link here');
});
