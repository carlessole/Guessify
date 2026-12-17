import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { VERSION } from '../public/js/version.js';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const changelog = readFileSync(new URL('../CHANGELOG.md', import.meta.url), 'utf8');

test('the version is a semantic version (MAJOR.MINOR.PATCH)', () => {
  assert.match(VERSION, /^\d+\.\d+\.\d+$/);
});

test('the version shown matches package.json', () => {
  assert.equal(VERSION, pkg.version);
});

test('CHANGELOG.md has an entry for the version', () => {
  assert.ok(changelog.includes(`## [${VERSION}]`), `no "## [${VERSION}]" in CHANGELOG.md`);
});
