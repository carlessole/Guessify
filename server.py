#!/usr/bin/env python3
"""Guessify server (optional): serves the page and gives the full song data.

    GET /api/track?id=<Spotify track id>
        → {"id", "title", "artist", "year", "cover"}  (any of them may be null)
    GET /api/ping
        → {"ok": true}

Without it, the page only gets the title and cover (Spotify's oEmbed). The
artist and year are on Spotify's public embed page
(open.spotify.com/embed/track/<id>), which the browser can't read (no CORS) but
a server can.

The API sends open CORS, so the page can be hosted elsewhere (e.g. GitHub Pages)
and use this server from there.

Usage:  python3 server.py [port]     (default 8000, or the PORT variable)
Only the Python standard library is used.
"""

import json
import os
import re
import sys
import urllib.request
from functools import lru_cache
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

PUBLIC = Path(__file__).resolve().parent / "public"
EMBED_URL = "https://open.spotify.com/embed/track/{}"
TRACK_ID = re.compile(r"^[A-Za-z0-9]{22}$")
NEXT_DATA = re.compile(r'<script id="__NEXT_DATA__"[^>]*>(.*?)</script>', re.S)
COVER_WIDTH = 300  # big enough for the screen, and light


def parse_embed_page(html: str) -> dict:
    """Reads title, artist, year and cover from Spotify's embed page.

    The data is in the page's Next.js JSON (<script id="__NEXT_DATA__">).
    Missing fields are None; if Spotify changes the page, all of them are.
    """
    info = {"title": None, "artist": None, "year": None, "cover": None}
    match = NEXT_DATA.search(html)
    if not match:
        return info
    try:
        entity = json.loads(match.group(1))["props"]["pageProps"]["state"]["data"]["entity"]
    except (KeyError, TypeError, ValueError):
        return info
    if not isinstance(entity, dict):
        return info

    info["title"] = entity.get("name") or entity.get("title")
    artists = [a.get("name") for a in entity.get("artists") or [] if a.get("name")]
    info["artist"] = ", ".join(artists) or None
    date = (entity.get("releaseDate") or {}).get("isoString") or ""
    info["year"] = int(date[:4]) if date[:4].isdigit() else None
    images = (entity.get("visualIdentity") or {}).get("image") or []
    if images:
        best = min(images, key=lambda i: abs((i.get("maxWidth") or 0) - COVER_WIDTH))
        info["cover"] = best.get("url")
    return info


@lru_cache(maxsize=2048)
def fetch_track(track_id: str) -> dict:
    """Song data for a track id, read from Spotify (cached in memory)."""
    request = urllib.request.Request(
        EMBED_URL.format(track_id),
        headers={"User-Agent": "Mozilla/5.0", "Accept-Language": "en"},
    )
    with urllib.request.urlopen(request, timeout=10) as response:
        html = response.read().decode("utf-8", "replace")
    return {"id": track_id, **parse_embed_page(html)}


class Handler(SimpleHTTPRequestHandler):
    """Static files from public/, plus the API."""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(PUBLIC), **kwargs)

    def end_headers(self):
        # Always serve the latest files (this is a development and hobby server).
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def do_GET(self):
        url = urlparse(self.path)
        path = url.path.rstrip("/")
        if path == "/api/ping":
            return self.send_json(200, {"ok": True})
        if path == "/api/track":
            return self.api_track(parse_qs(url.query).get("id", [""])[0])
        if path.startswith("/api/"):
            return self.send_json(404, {"error": "unknown endpoint"})
        return super().do_GET()

    def api_track(self, track_id: str):
        if not TRACK_ID.match(track_id):
            return self.send_json(400, {"error": "invalid track id"})
        try:
            return self.send_json(200, fetch_track(track_id))
        except Exception as err:  # network error, Spotify down…
            return self.send_json(502, {"error": f"could not read Spotify: {err}"})

    def send_json(self, status: int, data: dict):
        body = json.dumps(data, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(body)


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else int(os.environ.get("PORT", 8000))
    server = ThreadingHTTPServer(("0.0.0.0", port), Handler)
    print(f"Guessify at http://localhost:{port}  (Ctrl+C to stop)")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
