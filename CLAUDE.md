# CLAUDE.md

Guidance for Claude Code (and other AI coding agents) working in this repository.

## Project

Guessify is a music guesser that runs in a phone's browser. Each card has a QR code with a Spotify track or YouTube video link; Guessify scans it, plays the song for a few seconds with the cover hidden, and then lets everyone reveal it.

**[`SPECS.md`](SPECS.md) is the source of truth for what Guessify must do**, in build order.

## Structure

```
public/            everything that is published (GitHub Pages serves only this folder)
  index.html       screens (one <section class="screen"> per screen)
  css/style.css    styles; body[data-screen="…"] selects the visible screen
  js/app.js        entry point (ES module): screens, options, scanner, countdown, playback timing, play again, reveal, ← Home
  js/config.js     SERVER_URL: where server.py is ('' = same address as the page)
  js/i18n.js       every user-facing text (en, ca); data-i18n* attributes and t('key'); data-i18n-html only for our own markup (instructions)
  js/settings.js   options: defaults, validation, localStorage (pure, unit-tested)
  js/player.js     picks the player for each song (same interface for every service)
  js/spotify-player.js  Spotify embed via the iFrame API; preview = credentialless iframe
  js/youtube-player.js  YouTube embed via the IFrame Player API (always the full video)
  js/server.js     detects server.py (GET api/ping)
  js/track-info.js song data for Reveal: server.py, or Spotify/YouTube oEmbed
  js/version.js    VERSION shown on the start screen (must match package.json)
  js/links.js      which service a scanned/pasted link is (pure, unit-tested)
  js/spotify.js    pure functions for Spotify links (no browser APIs, unit-tested)
  js/youtube.js    pure functions for YouTube links: video id and start time (unit-tested)
  icon.svg         logo and favicon
  logos/           the Spotify and YouTube icons, shown on the cover while a song plays (Simple Icons, CC0)
  vendor/          third-party code copied as-is (qr-scanner); never edit, not linted
server.py          optional server: serves public/ + /api/track, /api/ping (stdlib only)
test/              unit tests: *.test.js (node --test), test_server.py (unittest)
.github/workflows  ci.yml (lint + format check, tests, Python), pages.yml (deploy public/ on push to main)
```

## Commands

```sh
npm install                          # dev tools only (Prettier, ESLint)
npm run check                        # lint + format check + tests — must pass before every commit
npm test                             # unit tests only
npm run format                       # auto-format
python3 server.py                    # run Guessify locally with the server (http://localhost:8000)
python3 -m http.server -d public     # run it without a server (Serverless)
ruff check . && ruff format --check .  # Python lint + format (pip install -r requirements-dev.txt)
python3 -m unittest discover -s test   # Python tests
```

## Rules

- **No build step.** Plain HTML, CSS and JavaScript served as-is from `public/`. Node.js is for dev tools only; don't add runtime npm dependencies or bundlers.
- **English everywhere** in code, identifiers, comments, commit messages, PRs and docs. User-facing texts are the exception: they live in `public/js/i18n.js`, in English and Catalan. Never hard-code a visible text: add a key to both languages and use `data-i18n` in HTML or `t('key')` in JavaScript (`test/i18n.test.js` checks it).
- **Python standard library only** in `server.py`: no runtime pip dependencies, so it runs anywhere with Python 3.10+.
- **Spotify and YouTube only.** Playback goes through their official embeds (Spotify's iFrame API, YouTube's IFrame Player API), and song data comes from those same services; no other music providers, including for metadata.
- **Their terms.** The README's _How Guessify uses Spotify and YouTube_ lists the ways Guessify uses their players that may not fit every point of their terms: keep it up to date when a change adds or removes one.
- **Testable logic.** Keep logic that doesn't need the browser (parsing, formatting) in pure functions and cover it in `test/`.
- **No CDNs.** Third-party browser code is copied into `public/vendor/<name>/` with its license, and listed in the README.
- **Keep it simple.** Small, readable functions; no frameworks. Prefer the smallest change that solves the problem.
- **Mobile first.** Everything must work on Android (Chrome) and iPhone (Safari). The camera needs HTTPS or `localhost`.
- When a PR makes a spec in `SPECS.md` work, tick it (`[x]`) in that same PR. New requirements go to `SPECS.md` first.
- Update `README.md` (and this file) when behaviour, structure or commands change. Every file added to the repository must be listed in the README's _Repository layout_ section.

## Releases

Versions follow [Semantic Versioning](https://semver.org/) (`0.x` while the project is young): PATCH for fixes, MINOR for new features, MAJOR for breaking changes.

1. In the pull request: `npm version X.Y.Z --no-git-tag-version` (updates `package.json` and `package-lock.json`), the same version in `public/js/version.js`, and its entry at the top of `CHANGELOG.md` (`test/version.test.js` checks they match).
2. After merging: tag the merge commit and publish the release, with the changelog entry as its notes: `gh release create vX.Y.Z --target main --title vX.Y.Z --notes "…"`.

## Git workflow

- `main` is protected: every change goes through a branch and a pull request; the **Lint and format**, **Tests** and **Python** checks must pass.
- Branch names: `feat/…`, `fix/…`, `docs/…`, `chore/…`, `ci/…`, `refactor/…`.
- Commit messages and PR titles follow [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`, `chore:`, `ci:`, `refactor:`).
- Fill in the PR template (Summary, Changes, How to test, Checklist).
- Never push to `main`, force-push or rewrite published history.
- Commits authored with Claude end with a `Co-Authored-By: Claude …` trailer.
