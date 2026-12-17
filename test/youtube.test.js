import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseStart, parseYouTubeVideo } from '../public/js/youtube.js';

const ID = 'dQw4w9WgXcQ';

test('reads the video id from accepted links', () => {
  const links = [
    `https://www.youtube.com/watch?v=${ID}`,
    `https://youtube.com/watch?v=${ID}`,
    `https://m.youtube.com/watch?v=${ID}`,
    `https://music.youtube.com/watch?v=${ID}&si=abc`,
    `https://www.youtube.com/watch?v=${ID}&list=PL123&index=2`,
    `https://www.youtube.com/watch/?feature=share&v=${ID}`,
    `http://www.youtube.com/watch?v=${ID}`,
    `https://youtu.be/${ID}`,
    `https://youtu.be/${ID}?si=abc123`,
    `https://www.youtube.com/shorts/${ID}`,
    `https://www.youtube.com/embed/${ID}`,
    `https://www.youtube.com/live/${ID}?feature=share`,
    `  https://youtu.be/${ID}/  `,
  ];
  for (const link of links) assert.deepEqual(parseYouTubeVideo(link), { id: ID, start: 0 }, link);
});

test('reads the start time', () => {
  assert.deepEqual(parseYouTubeVideo(`https://youtu.be/${ID}?t=42`), { id: ID, start: 42 });
  assert.deepEqual(parseYouTubeVideo(`https://www.youtube.com/watch?v=${ID}&t=1m30s`), {
    id: ID,
    start: 90,
  });
  assert.deepEqual(parseYouTubeVideo(`https://www.youtube.com/embed/${ID}?start=15`), {
    id: ID,
    start: 15,
  });
});

test('rejects anything that is not a YouTube video', () => {
  const texts = [
    '',
    'hello',
    ID,
    'https://www.youtube.com/watch?v=tooShort',
    'https://www.youtube.com/watch',
    'https://www.youtube.com/playlist?list=PL1234567890',
    'https://www.youtube.com/@SomeChannel',
    `https://www.youtube.com/shorts/${ID}/extra`,
    `https://youtu.be/${ID}/extra`,
    `https://www.youtube.com.evil.com/watch?v=${ID}`,
    `https://evil.com/watch?v=${ID}`,
    `ftp://youtu.be/${ID}`,
    'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC',
  ];
  for (const text of texts)
    assert.deepEqual(parseYouTubeVideo(text), { error: 'not-a-video' }, text);
});

test('converts start times to seconds', () => {
  const cases = { 90: 90, '90s': 90, '1m30s': 90, '2m': 120, '1h2m3s': 3723, 0: 0 };
  for (const [value, seconds] of Object.entries(cases)) assert.equal(parseStart(value), seconds);
  for (const value of [null, undefined, '', 'abc', '-5', '1.5', '1m30x']) {
    assert.equal(parseStart(value), 0, String(value));
  }
});
