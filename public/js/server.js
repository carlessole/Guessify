// Finds out whether a Guessify server (server.py) is behind the page.

// Free hosts put idle servers to sleep and can take close to a minute to wake up.
const PING_TIMEOUT_MS = 45000;

/**
 * Calls `<serverUrl>api/ping`. Never throws.
 * @param {string} serverUrl '' for the page's own address, or a full address ending with '/'
 * @returns {Promise<boolean>} true if a Guessify server answered
 */
export async function detectServer(serverUrl, { timeoutMs = PING_TIMEOUT_MS } = {}) {
  if (globalThis.location?.protocol === 'file:') return false;
  try {
    const res = await fetch(`${serverUrl}api/ping`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return false;
    const data = await res.json();
    return data?.ok === true;
  } catch {
    // Network error, timeout, or not JSON (e.g. a static host's 404 page).
    return false;
  }
}
