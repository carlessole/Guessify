<p align="center">
  <img src="public/icon.svg" width="96" alt="Guessify logo">
</p>

<h1 align="center">Guessify</h1>

<p align="center">
  Scan a card, listen to the song and guess it.<br>
  A music guesser that runs in your phone's browser.
</p>

<p align="center">
  <a href="https://carlessole.github.io/guessify/"><b>Open Guessify</b></a>
</p>

---

Each card has a QR code with a [Spotify](https://open.spotify.com/) song or [YouTube](https://www.youtube.com/) video link: Guessify plays the song for a few seconds with its cover hidden, and then you reveal it.

## How to use it

1. Open Guessify on a phone and tap **Start**. Allow the camera.
2. Scan a card's QR code (or paste a Spotify or YouTube link). After a short countdown, the song plays by itself for a few seconds, with its cover hidden.
3. Guess the song, then tap **Reveal** to see it. **↻ Play again** plays it again; **Scan the next one** goes back to the camera.

The start screen has the **options** (saved in the browser) and the full **instructions**, in English and Catalan:

| Option       | Default    | What it does                                                                                                                                                          |
| ------------ | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mode         | Serverless | Serverless: Reveal shows the title and cover. Server: also the artist and year of Spotify songs (needs `server.py`)                                                   |
| Duration     | 20 s       | How long the song plays (5–120 s)                                                                                                                                     |
| Countdown    | 3 s        | "Get ready!" before the song (0–10 s; 0 = none)                                                                                                                       |
| Preview only | On         | Spotify's 30-second preview, no account needed. Off: the full song, logged in to Spotify, in a computer browser other than Safari. YouTube always plays the full song |

### Making cards

Any QR code with one of these links works:

- A Spotify **song**: `https://open.spotify.com/track/…` (in Spotify: _Share → Copy Song Link_) or `spotify:track:…`. Short links (`spotify.link/…`), albums and playlists don't work.
- A YouTube **video**: `https://www.youtube.com/watch?v=…`, `https://youtu.be/…` (YouTube's _Share_ link), `https://music.youtube.com/watch?v=…`, or a `/shorts/`, `/embed/` or `/live/` link. A start time in the link starts the song there (see below). YouTube plays the full song with no account, but it may show an ad first, and Reveal shows the title and the channel, not the year. Videos whose owner doesn't allow embedding can't be played.

Put the QR on one side of the card and, if you like, the title, artist and year on the other.

#### Starting a YouTube video at a given second

Add `t=` and the seconds to a YouTube link, and the song starts there (also with **↻ Play again**): handy to skip a long intro. Use `?` if the link has no `?` yet, `&` if it has:

- `https://youtu.be/dQw4w9WgXcQ?t=43` starts at 0:43.
- `https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=1m30s` starts at 1:30 (`90`, `90s` and `1m30s` all work; so does `start=` instead of `t=`).

In YouTube, _Share → Start at_ makes this link for you.

## A non-commercial hobby project

Guessify is a personal, non-profit project, made to enjoy music cards at home with family and friends, with physical cards around one phone.

- **No money involved.** It is free and has no ads, no paid features, no donations and no sponsors. Nobody earns anything from it.
- **No music is copied.** Guessify doesn't host, download, record or redistribute any song, video or cover. Every song plays through the official Spotify or YouTube embedded player, streamed by Spotify or YouTube themselves, as on any web page that embeds them.
- **Only public addresses.** Each card holds the song's public link, the same one Spotify or YouTube gives with _Share_ and that anyone can open in a browser. Guessify only uses the public addresses that a browser would use for that song: the official embedded player (`open.spotify.com/embed/…`, `youtube.com/embed/…`), the public oEmbed (title and cover), and, in Server mode, the song's public Spotify embed page. It uses no private APIs, keys, logins or accounts of its own, and it doesn't get around any restriction: what can't be played in a browser can't be played in Guessify either.
- **Rights holders stay in control.** Only what Spotify and YouTube allow to be embedded can be played: if a video's owner turns embedding off, Guessify shows an error and doesn't play it. YouTube's ads play untouched; nothing is blocked or skipped. By default, Spotify plays its own 30-second preview, and the full song needs your own Spotify account.
- **The source is always visible.** While the song plays, the player is covered so that everyone guesses by ear, but the Spotify or YouTube logo stays on screen. **Reveal** shows the official player, with its links to the song on Spotify or YouTube, plus the title and cover those services give.
- **Light on the services.** Song data is asked for one song at a time, only when a card is scanned or a link is pasted, through Spotify's and YouTube's public oEmbed; the optional `server.py` reads one public Spotify page per song and keeps it in memory.
- **Your own cards.** It comes with no cards, artwork or content: the cards are your own, made from your own song links.
- **No personal data.** See [Privacy and terms](#privacy-and-terms).
- **Open source.** All the code is public under the [MIT License](LICENSE), so anyone can check what it does.

If you are a rights holder, or from Spotify or YouTube, and something here concerns you, please [open an issue](https://github.com/carlessole/guessify/issues): it will be answered, and Guessify will be changed or the feature removed if needed.

### How Guessify uses Spotify and YouTube

Guessify plays every song through the official Spotify and YouTube embedded players. So that everyone can guess by ear, it uses them in a few particular ways, listed here for transparency:

**Spotify**

- While the song plays, the player is covered, so its cover art and song details are not visible. The Spotify logo stays on screen the whole time, so it is always clear that the song comes from Spotify, and **Reveal** uncovers the full player.
- **Preview only** opens the player without the browser's Spotify cookies (a `credentialless` iframe), so it plays Spotify's 30-second preview even if someone is logged in.
- In Server mode, `server.py` reads the song's public Spotify embed page to get the artist and year.

**YouTube**

- While the video plays, the player is covered, with the YouTube logo on screen the whole time, and **Reveal** uncovers it. The video itself plays unchanged behind the cover.
- The video starts by itself after a card is scanned.
- If YouTube shows an ad, it plays untouched, but it can't be skipped while the player is covered.

Not every point of the services' developer terms ([Spotify](https://developer.spotify.com/policy), [YouTube](https://developers.google.com/youtube/terms/developer-policies)) was written with this kind of use in mind. Guessify is a small, non-profit project for personal use, and these choices are noted here openly. If Spotify, YouTube or a rights holder has any concern, we will gladly change or remove whatever they ask.

## Privacy and terms

Guessify collects no personal data: no accounts, no analytics and no cookies of its own. The options and the language are saved only in the browser, and the camera is only used in the browser to read QR codes. The songs play, and their data for Reveal is read, through the official Spotify and YouTube players, which follow their own [Spotify](https://www.spotify.com/legal/privacy-policy/) and [Google](https://policies.google.com/privacy) privacy policies. In Server mode, the id of each Spotify song is also sent to `server.py`. Playing YouTube videos means agreeing to the [YouTube Terms of Service](https://www.youtube.com/t/terms), and playing Spotify songs, to the [Spotify Terms of Use](https://www.spotify.com/legal/end-user-agreement/). The start screen has a **Privacy and terms** section that says the same, in English and Catalan.

YouTube videos may sometimes start with an ad. It can't be skipped, because the player is covered while the song plays; if it happens often, [open an issue](https://github.com/carlessole/guessify/issues) and we'll look for a way to handle it. While a YouTube video is on screen, the player is 200 px tall, YouTube's minimum for embedded players.

## Development

Guessify itself is plain HTML, CSS and JavaScript, with no build step. Node.js (22+) is only needed for the development tools:

```sh
npm install        # install the dev tools (Prettier, ESLint)
npm run check      # lint + format check + tests (the same as CI)
npm test           # unit tests only (Node's built-in test runner)
npm run format     # format all files
```

To try Guessify locally, run `python3 server.py` and open http://localhost:8000 (or serve the `public/` folder with any static server, e.g. `python3 -m http.server -d public`, to run it without a server). The camera only works over HTTPS or on `localhost`; to test on a phone, use the GitHub Pages version or paste a link.

The Python server has its own tools ([Ruff](https://docs.astral.sh/ruff/) and the standard `unittest`):

```sh
pip install -r requirements-dev.txt   # install Ruff (better inside a virtual environment)
ruff check . && ruff format --check . # lint + format check
python3 -m unittest discover -s test  # server tests
```

Every pull request runs these checks on GitHub Actions. Every push to `main` deploys `public/` to GitHub Pages.

## Server mode (optional)

Guessify works without a server (**Serverless**): Reveal shows the song's title and cover, which Spotify lets the browser read. Server mode only adds to Spotify songs: for YouTube videos, Reveal always shows the title, channel and thumbnail from YouTube's oEmbed, which the browser can read, and never the year.

The artist and year are only on Spotify's embed page, which the browser can't read (no CORS). [`server.py`](server.py) reads it for Guessify: it serves the page and adds `GET /api/track?id=<id>` (title, artist, year and cover) and `GET /api/ping`. It only needs Python 3.10+.

```sh
python3 server.py         # http://localhost:8000
python3 server.py 9000    # another port (or set the PORT variable)
```

Guessify detects the server by itself: without one, the **Server** mode can't be chosen. To use a server from a copy of Guessify hosted elsewhere (e.g. GitHub Pages), put its address in [`public/js/config.js`](public/js/config.js).

## Repository layout

**The app** (everything in `public/` is published as-is):

| Path                          | What it is                                                                                                                                                          |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `public/index.html`           | The screens of the app                                                                                                                                              |
| `public/css/style.css`        | Styles                                                                                                                                                              |
| `public/js/app.js`            | App logic: screens, options, the QR scanner, countdown, playback and reveal                                                                                         |
| `public/js/settings.js`       | The options (duration, countdown, preview, mode): checked and saved in the browser                                                                                  |
| `public/js/config.js`         | Where the server is, for whoever hosts Guessify                                                                                                                     |
| `public/js/i18n.js`           | Every text users see, in English and Catalan, and the language switch                                                                                               |
| `public/js/player.js`         | Picks the player for each song                                                                                                                                      |
| `public/js/spotify-player.js` | The Spotify player (embed + iFrame API), with the anonymous preview mode                                                                                            |
| `public/js/youtube-player.js` | The YouTube player (embed + IFrame Player API)                                                                                                                      |
| `public/js/server.js`         | Detects whether `server.py` is behind the page                                                                                                                      |
| `public/js/track-info.js`     | Song data for Reveal: from the server, or from Spotify's or YouTube's oEmbed                                                                                        |
| `public/js/links.js`          | Tells which service a scanned or pasted link is, and takes the link out of a pasted text                                                                            |
| `public/js/spotify.js`        | Reads the track id from a Spotify link                                                                                                                              |
| `public/js/youtube.js`        | Reads the video id and the start time from a YouTube link                                                                                                           |
| `public/js/version.js`        | Guessify's version, shown on the start screen                                                                                                                       |
| `public/icon.svg`             | Logo and favicon                                                                                                                                                    |
| `public/logos/spotify.svg`    | The Spotify icon, shown while a song plays to say where it comes from. From [Simple Icons](https://simpleicons.org/) (CC0); "Spotify" is a trademark of Spotify AB  |
| `public/logos/youtube.svg`    | The YouTube icon, shown while a video plays to say where it comes from. From [Simple Icons](https://simpleicons.org/) (CC0); "YouTube" is a trademark of Google LLC |
| `public/vendor/qr-scanner/`   | [qr-scanner](https://github.com/nimiq/qr-scanner) 1.4.2 (MIT), copied as-is from npm so Guessify doesn't depend on a CDN                                            |

**The server** (optional):

| Path        | What it is                                                           |
| ----------- | -------------------------------------------------------------------- |
| `server.py` | Serves the page and the song data API (Python standard library only) |

**Project files:**

| Path           | What it is                                                             |
| -------------- | ---------------------------------------------------------------------- |
| `README.md`    | This page                                                              |
| `CHANGELOG.md` | What changed in each version                                           |
| `SPECS.md`     | What Guessify must do, as a checklist ticked off as features are built |
| `CLAUDE.md`    | Conventions for AI agents (and humans) working on the code             |
| `LICENSE`      | MIT License                                                            |

<details>
<summary><b>Tooling and configuration files</b></summary>

| Path                               | What it is                                                                                                                                                          |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `package.json`                     | Declares the dev tools and the `npm run` scripts (`check`, `lint`, `format`, `format:check`, `test`). `private: true` so it is never published to npm               |
| `package-lock.json`                | Exact versions of every dev dependency, so local and CI installs are identical. Generated by `npm install`; never edit by hand                                      |
| `pyproject.toml`                   | [Ruff](https://docs.astral.sh/ruff/) settings (Python linter and formatter)                                                                                         |
| `requirements-dev.txt`             | Python dev tools (Ruff), with exact versions                                                                                                                        |
| `eslint.config.js`                 | [ESLint](https://eslint.org/) rules: catches JavaScript bugs. App code is checked as browser code, config files and tests as Node code; `public/vendor/` is skipped |
| `.prettierrc.json`                 | [Prettier](https://prettier.io/) settings: automatic formatting (single quotes, 100-character lines)                                                                |
| `.prettierignore`                  | Files Prettier must not touch (`package-lock.json`, `public/vendor/`)                                                                                               |
| `.node-version`                    | Node.js version for the dev tools (22), used by CI and version managers like `nvm` or `fnm`                                                                         |
| `.editorconfig`                    | Basic editor settings shared by any editor: UTF-8, LF line endings, 2-space indentation (4 for Python)                                                              |
| `.gitattributes`                   | Keeps line endings as LF in the repository and marks images as binary                                                                                               |
| `.gitignore`                       | Files git must not track: `node_modules/`, OS and editor files, Python caches, `.env` secrets, personal Claude Code files                                           |
| `.vscode/extensions.json`          | VS Code suggests installing the Prettier, ESLint and EditorConfig extensions                                                                                        |
| `.vscode/settings.json`            | VS Code formats files with Prettier on save                                                                                                                         |
| `test/*.test.js`                   | Unit tests for the modules in `public/js/` that don't need a browser, run with `npm test`                                                                           |
| `test/test_server.py`              | Tests for `server.py`, run with `python3 -m unittest discover -s test`                                                                                              |
| `.github/workflows/ci.yml`         | **CI**: runs ESLint, the Prettier check, the JavaScript tests, and Ruff and the server tests on every pull request and push to `main`. Required to merge            |
| `.github/workflows/pages.yml`      | **Deploy**: publishes `public/` to GitHub Pages on every push to `main`                                                                                             |
| `.github/dependabot.yml`           | [Dependabot](https://docs.github.com/code-security/dependabot) opens weekly PRs to update the dev tools (npm and pip) and GitHub Actions                            |
| `.github/pull_request_template.md` | Default description for new pull requests                                                                                                                           |

`node_modules/` (created by `npm install`) is not part of the repository.

</details>

## Built with AI

Guessify is **100% vibe-coded**: all the code, configuration and docs in this repository were written by [Claude](https://claude.ai/) (Anthropic) through [Claude Code](https://claude.com/claude-code), following my instructions in plain language.

My part is the human one: deciding what Guessify should do, choosing between options, testing it on real phones and reviewing every pull request before it is merged.

The project follows the usual engineering practices anyway: protected `main`, pull requests, Conventional Commits, linting, formatting checks and tests in CI, and automatic deployment. [`CLAUDE.md`](CLAUDE.md) holds the conventions that AI agents (and humans) follow when working on the code.

Treat it as a hobby project: review the code before reusing it.

## License

[MIT](LICENSE) © 2026 Carles Sole Grau

Guessify is an independent project and is not affiliated with, endorsed by or sponsored by [Spotify](https://www.spotify.com/) or [YouTube](https://www.youtube.com/). "Spotify" is a trademark of Spotify AB. "YouTube" is a trademark of Google LLC.
