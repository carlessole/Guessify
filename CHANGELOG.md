# Changelog

Notable changes to Guessify, newest first. The format follows [Keep a Changelog](https://keepachangelog.com/), and versions follow [Semantic Versioning](https://semver.org/).

## [0.2.0] - 2026-12-17

### Added

- YouTube links: a QR or a pasted YouTube link (`youtube.com/watch?v=…`, `youtu.be/…`, `music.youtube.com`, `m.youtube.com`, `/shorts/`, `/embed/`, `/live/`) plays like a Spotify song, always the full song and with no account.
- A start time in a YouTube link (`t=90`, `t=1m30s` or `start=90`) starts the song there, also on ↻ Play again.
- While a YouTube video plays, the cover shows the YouTube logo, like the Spotify logo for Spotify songs.
- Reveal for YouTube videos: title, channel and thumbnail, in both modes (there is no year).
- An error screen for YouTube videos that can't be played in an embed (removed, private or not allowed by their owner).
- The instructions explain YouTube links, start times and that a YouTube video may start with an ad that can't be skipped, in English and Catalan.
- Privacy and terms and the README cover YouTube: the Google Privacy Policy, the YouTube Terms of Service and how Guessify uses the YouTube player.

### Changed

- The options, the instructions and the README say when something only applies to Spotify songs: the preview, the full-song login and the artist and year of Server mode.
- While a YouTube video is on screen, the player is 200 px tall, YouTube's minimum for embedded players.

## [0.1.0] - 2026-12-17

First release.

### Added

- Start screen with the logo, the options, the instructions and a **Privacy and terms** section, in English and Catalan.
- QR scanner for Spotify song links, plus a box to paste a link.
- Countdown with "Get ready!" (0–10 s, default 3).
- The song plays by itself through the Spotify player, covered by an animation that shows the Spotify logo, for the chosen duration (5–120 s, default 20); progress bar, ■ Stop and ↻ Play again.
- Preview only (Spotify's 30-second preview, no login) or the full song (with a Spotify login, in a computer browser other than Safari; on Android, Chrome's "Desktop site" gets it).
- Reveal: the cover and title, and the Spotify player.
- Optional Server mode (`server.py`): Reveal also shows the artist and year.
- ← Home on every screen, options saved in the browser, and the version on the start screen.
- The README explains that Guessify is a non-commercial hobby project and how it uses Spotify.

[0.2.0]: https://github.com/carlessole/guessify/releases/tag/v0.2.0
[0.1.0]: https://github.com/carlessole/guessify/releases/tag/v0.1.0
