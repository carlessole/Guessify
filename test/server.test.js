import { afterEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { detectServer } from '../public/js/server.js';

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

test('finds a Guessify server', async () => {
  let asked;
  globalThis.fetch = async (url) => {
    asked = url;
    return Response.json({ ok: true });
  };
  assert.equal(await detectServer('https://server.example/'), true);
  assert.equal(asked, 'https://server.example/api/ping');
});

test('reports no server for anything else', async () => {
  const answers = [
    () => new Response('<html>404</html>', { status: 404 }), // static host
    () => new Response('<html>index</html>', { status: 200 }), // a page, not JSON
    () => Response.json({ ok: false }),
    () => {
      throw new TypeError('Failed to fetch'); // nothing there
    },
  ];
  for (const answer of answers) {
    globalThis.fetch = async () => answer();
    assert.equal(await detectServer(''), false);
  }
});

test('gives up after the timeout', async () => {
  // A fetch that only ends when it is aborted, like a server that never answers.
  globalThis.fetch = (url, { signal }) =>
    new Promise((resolve, reject) => signal.addEventListener('abort', () => reject(signal.reason)));
  // AbortSignal.timeout doesn't keep Node running: keep it alive meanwhile.
  const keepAlive = setInterval(() => {}, 1000);
  try {
    assert.equal(await detectServer('', { timeoutMs: 50 }), false);
  } finally {
    clearInterval(keepAlive);
  }
});
