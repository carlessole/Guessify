import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LANGUAGES, TEXTS } from '../public/js/i18n.js';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const html = read('../public/index.html');
const js = ['app.js'].map((file) => read(`../public/js/${file}`)).join('\n');
const keys = Object.keys(TEXTS.en);

test('every language has every text, and none is empty', () => {
  assert.deepEqual(Object.keys(TEXTS).sort(), Object.keys(LANGUAGES).sort());
  for (const [language, texts] of Object.entries(TEXTS)) {
    assert.deepEqual(Object.keys(texts).sort(), [...keys].sort(), language);
    for (const [key, text] of Object.entries(texts)) {
      assert.ok(typeof text === 'string' && text.trim(), `${language}.${key} is empty`);
    }
  }
});

test('every text used in index.html exists', () => {
  const used = [...html.matchAll(/data-i18n(?:-placeholder|-aria-label|-html)?="([^"]+)"/g)];
  assert.ok(used.length > 0);
  for (const [, key] of used) assert.ok(keys.includes(key), `index.html uses unknown "${key}"`);
});

test("every t('…') in the app code exists", () => {
  const used = [...js.matchAll(/\bt\('([^']+)'\)/g)];
  assert.ok(used.length > 0);
  for (const [, key] of used) assert.ok(keys.includes(key), `t('${key}') is unknown`);
});

test('the English texts in index.html match TEXTS.en (what shows before JavaScript runs)', () => {
  for (const [, key, text] of html.matchAll(/data-i18n="([^"]+)"[^>]*>\s*([^<]*?)\s*</g)) {
    // Prettier may wrap a long text over several lines.
    assert.equal(text.replaceAll('&#39;', "'").replace(/\s+/g, ' '), TEXTS.en[key], key);
  }
});
