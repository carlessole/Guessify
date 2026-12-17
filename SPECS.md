# Guessify — Specs

What Guessify must do. Each item is a requirement that can be checked by hand; tick it (`[x]`) in the pull request that makes it work.

Milestones follow the build order.

## 1. Start screen

- [x] Shows the logo, the name "Guessify", a one-line tagline and a **Start** button.
- [x] The browser tab shows the Guessify icon and the title "Guessify".
- [x] Looks right on a phone (portrait) and on a desktop browser.
- [x] **Start** opens the scanner.
- [x] Shows the version at the bottom, linked to its release notes on GitHub.
- [x] Has an **Instructions** section (collapsed by default) explaining how it works, which QR codes work, preview vs full song, and the two modes.
- [x] Has a **Privacy and terms** section (collapsed by default), in English and Catalan: Guessify collects no personal data and has no cookies of its own; the options are saved only in the browser; the camera is only used in the browser to read QR codes; in Server mode the song id is sent to the server; only the public addresses a browser would use for each song are used, with no private APIs, keys or accounts of its own; the Spotify and YouTube players follow their own privacy policies (linked); playing YouTube videos and Spotify songs means agreeing to the YouTube Terms of Service and the Spotify Terms of Use (linked); Guessify is a free, non-profit hobby project that uses their official players (linked to the README), and anything Spotify, YouTube or a rights holder asks us to change or remove will be.

## 2. Scanner

- [x] Opens the rear camera full screen, with a hint "Point at a card's QR code".
- [x] Reads a QR code and, if it is a Spotify track (or a YouTube video, see 11), starts the song flow.
- [x] Accepted formats: `https://open.spotify.com/track/<id>` (also with `/intl-xx/`, `/embed/` or `?si=…`) and `spotify:track:<id>`.
- [x] Any other QR (albums, playlists, other services, plain text) shows a short notice and keeps scanning; the same notice is not repeated while the code stays in view.
- [x] A short Spotify link shows a specific notice: use the full `open.spotify.com/track/…` link.
- [x] Below the camera, a box to **paste a Spotify (or YouTube) link** and a **▶ Play** button, with the same rules as a QR. If the pasted text contains more than the link, the link is extracted.
- [x] If the camera can't be used (no permission, no HTTPS), the error is shown on the same screen and pasting a link still works.
- [x] The camera stops when leaving the scanner, and restarts when coming back to the tab.

## 3. Countdown

- [x] After a valid scan: a countdown (3, 2, 1 by default) with "Get ready!", then the song starts.
- [x] Its length is an option, 0–10 s (default 3); 0 turns it off and the song starts straight away.
- [x] The song data is fetched during the countdown.

## 4. Song playback

- [x] The song **plays by itself** after the scan, with no extra tap (on Android and iPhone).
- [x] Plays through the Spotify embed player, which stays on screen but **covered** by an animation, so the cover and title are not visible.
- [x] The animation only moves while the song is really playing.
- [x] While the player is covered, the cover shows the Spotify logo and "Playing on Spotify", so it is always clear where the song comes from.
- [x] A progress bar and the remaining seconds are shown.
- [x] The song stops automatically after the chosen duration (default 20 s), or when the 30 s preview ends.
- [x] A **Stop** button ends it early; then it disappears and the screen stays.
- [x] If nothing plays after 6 s (browser blocked the sound), a **Tap to play** button appears.
- [x] **Preview only** (default): plays Spotify's 30 s preview with no Spotify login, even if the browser is logged in (anonymous `credentialless` player on Chrome/Edge).
- [x] **Full song** (preview unchecked): plays from the beginning using the browser's Spotify session; the options warn that it needs a Spotify login and a computer browser other than Safari, with a link to log in and the tip of Chrome's “Desktop site” on Android.
- [x] The screen doesn't turn off while playing (Wake Lock, where supported).

## 5. Reveal

- [x] A **Reveal** button shows the cover and the title (Serverless) or the cover, year, title and artist (Server mode).
- [x] Reveal also uncovers the Spotify player; if the song had stopped, the player is reloaded first so it shows the track instead of Spotify's "listen to the full track" ad.
- [x] If no data can be fetched, it says so.
- [x] **Scan the next one** goes back to the scanner.
- [x] Once the song has stopped, **↻ Play again** plays it again from the start (no countdown, same duration), as many times as wanted until the next scan; if it was revealed, it stays revealed.

## 6. Server mode (optional)

- [x] `server.py` serves the page and `GET /api/track?id=<id>` → title, artist, year and cover, read from Spotify's public embed page.
- [x] `GET /api/ping` → `{"ok": true}`; the API sends open CORS so the page can be hosted elsewhere.
- [x] The page detects whether a server is behind it (`api/ping`, waiting long enough for a sleeping free host to wake up).
- [x] Without a server, the **Server** option is disabled and a note explains why (no server; Spotify only lets the browser read the title and cover).
- [x] The address of a remote server (for the GitHub Pages version) is configurable.

## 7. Options

- [x] Shown on the start screen, open by default, saved in the browser.
- [x] **Mode**: Serverless (default) or Server (full; only adds to Spotify songs).
- [x] **Duration**: 5–120 s, default 20.
- [x] **Countdown**: 0–10 s, default 3 (0 = off).
- [x] **Preview only**: on by default.

## 8. Languages

- [x] English (default) and Catalan, with a selector on the start screen; the choice is saved.
- [x] Every visible text, including the instructions and notices, is translated.

## 9. Navigation

- [x] A **← Home** button on every screen except the start screen; it stops the camera, the countdown and the music.

## 10. Quality and release

- [x] Works on iPhone (Safari) and Android (Chrome): 5 cards in a row play without touching anything.
- [x] Works from GitHub Pages (Serverless) and from `server.py` (Server).
- [x] README and CLAUDE.md describe the final behaviour.
- [x] Release `v0.1.0`: version in `package.json`, `public/js/version.js` and `CHANGELOG.md`, and a git tag.

## 11. YouTube links

- [x] A QR or a pasted link to a YouTube video plays it like a Spotify song: countdown, covered player, progress, Stop, Play again, Tap to play and Reveal.
- [x] Accepted formats: `https://www.youtube.com/watch?v=<id>`, `https://youtu.be/<id>`, `https://music.youtube.com/watch?v=<id>`, `https://m.youtube.com/watch?v=<id>`, `/shorts/<id>`, `/embed/<id>` and `/live/<id>`, with or without extra parameters.
- [x] A start time in the link (`t=90`, `t=1m30s` or `start=90`) starts the song there, also on Play again.
- [x] Plays through the YouTube embed (IFrame Player API), always the full video, no login; the **Preview only** option doesn't apply.
- [x] Reveal shows the video's title, channel (without " - Topic") and thumbnail, from YouTube's oEmbed, in both modes; there is no year.
- [x] A video that can't be played in an embed (removed, private or not allowed by its owner) shows an error screen that says so.
- [x] The instructions and the scanner texts mention YouTube links.
- [x] The player is at least 200 × 200 px while a YouTube video is on screen (YouTube's minimum for embedded players).
- [x] The instructions say that a YouTube video may start with an ad that can't be skipped (the player is covered), and that if it happens often we'll look for a way to handle it.
- [x] While the player is covered, the cover shows the YouTube logo and "Playing on YouTube", like the Spotify logo for Spotify songs.
- [x] The **Privacy and terms** section and the README also cover YouTube: the Google Privacy Policy and the YouTube Terms of Service (linked).

## Out of scope

- Music services other than Spotify and YouTube (Tidal, Apple Music…).
- The year of a YouTube video: YouTube doesn't give a song's release year.
- Short Spotify links (`spotify.link`): they can't be resolved from the browser.
- Accounts, scores or sync between phones: Guessify is used with physical cards around one phone.
