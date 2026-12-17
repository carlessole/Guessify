// Settings for whoever hosts Guessify.

/**
 * Where the Guessify server (server.py) is, ending with '/'.
 *  - '' (default): at the same address as the page, which is the case when
 *    server.py serves the page. On a static host (e.g. GitHub Pages) nothing
 *    answers there, so Guessify works without a server (Serverless).
 *  - A full address, e.g. 'https://my-guessify.example.com/': a server running
 *    elsewhere, for a copy of Guessify hosted on GitHub Pages.
 */
export const SERVER_URL = '';
