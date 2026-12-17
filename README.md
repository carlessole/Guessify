# Guessify

Scan a card, listen to the song and guess it.

A music guesser that runs in your phone's browser: each card has a QR code with a [Spotify](https://open.spotify.com/) track link, Guessify plays the song for a few seconds, and then you reveal it.

> 🚧 **Work in progress.** Guessify is being built step by step.

**▶ Play: https://carlessole.github.io/guessify/**

## Development

Guessify itself is plain HTML, CSS and JavaScript, with no build step. Node.js (22+) is only needed for the development tools:

```sh
npm install        # install the dev tools (Prettier, ESLint)
npm run check      # lint + format check (the same as CI)
npm run format     # format all files
```

To try Guessify locally, serve the `public/` folder, e.g. `python3 -m http.server -d public` and open http://localhost:8000.

Every pull request runs these checks on GitHub Actions. Every push to `main` deploys `public/` to GitHub Pages.

## License

[MIT](LICENSE) © 2026 Carles Sole Grau

Guessify is an independent project and is not affiliated with, endorsed by or sponsored by [Spotify](https://www.spotify.com/). "Spotify" is a trademark of Spotify AB.
