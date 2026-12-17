import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  clampCountdown,
  clampDuration,
  DEFAULT_SETTINGS,
  loadSettings,
  normalizeSettings,
  saveSettings,
} from '../public/js/settings.js';

// In-memory stand-in for localStorage.
function fakeStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
  };
}

test('clampDuration keeps the duration between 5 and 120 whole seconds', () => {
  assert.equal(clampDuration(30), 30);
  assert.equal(clampDuration('45'), 45);
  assert.equal(clampDuration(12.6), 13);
  assert.equal(clampDuration(1), 5);
  assert.equal(clampDuration(500), 120);
});

test('clampDuration falls back to the default when it is not a number', () => {
  for (const value of ['', 'abc', null, undefined, NaN]) {
    assert.equal(clampDuration(value), DEFAULT_SETTINGS.duration, String(value));
  }
});

test('clampCountdown keeps the countdown between 0 (off) and 10 whole seconds', () => {
  assert.equal(clampCountdown(0), 0);
  assert.equal(clampCountdown('5'), 5);
  assert.equal(clampCountdown(-2), 0);
  assert.equal(clampCountdown(30), 10);
  for (const value of ['', 'abc', null, undefined, true]) {
    assert.equal(clampCountdown(value), DEFAULT_SETTINGS.countdown, String(value));
  }
});

test('normalizeSettings fills in missing or wrong values with the defaults', () => {
  assert.deepEqual(normalizeSettings(null), DEFAULT_SETTINGS);
  assert.deepEqual(normalizeSettings('text'), DEFAULT_SETTINGS);
  assert.deepEqual(
    normalizeSettings({ duration: 'x', countdown: 'no', previewOnly: 1, mode: 'cloud' }),
    DEFAULT_SETTINGS,
  );
  assert.deepEqual(
    normalizeSettings({ duration: 60, countdown: 0, previewOnly: false, mode: 'server' }),
    { duration: 60, countdown: 0, previewOnly: false, mode: 'server' },
  );
});

test('loadSettings gives the defaults when nothing is saved or the data is broken', () => {
  assert.deepEqual(loadSettings(fakeStorage()), DEFAULT_SETTINGS);
  assert.deepEqual(loadSettings(fakeStorage({ 'guessify.settings': '{broken' })), DEFAULT_SETTINGS);
  assert.deepEqual(loadSettings(undefined), DEFAULT_SETTINGS);
});

test('saveSettings and loadSettings round-trip', () => {
  const storage = fakeStorage();
  const settings = { duration: 200, countdown: 7, previewOnly: false, mode: 'server' };
  saveSettings(settings, storage);
  assert.deepEqual(loadSettings(storage), { ...settings, duration: 120 });
});

test('a blocked storage never throws', () => {
  const blocked = {
    getItem() {
      throw new Error('blocked');
    },
    setItem() {
      throw new Error('blocked');
    },
  };
  assert.deepEqual(loadSettings(blocked), DEFAULT_SETTINGS);
  assert.doesNotThrow(() => saveSettings(DEFAULT_SETTINGS, blocked));
});
