"""Tests for server.py. Run: python3 -m unittest discover -s test"""

import json
import sys
import threading
import unittest
import urllib.error
import urllib.request
from http.server import ThreadingHTTPServer
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))  # server.py is in the repo root
import server  # noqa: E402

ID = "7AmmMC5pdRc6nyvbZXvnOp"


def embed_page(entity) -> str:
    """A minimal page shaped like Spotify's embed page."""
    data = {"props": {"pageProps": {"state": {"data": {"entity": entity}}}}}
    return (
        "<html><body>"
        f'<script id="__NEXT_DATA__" type="application/json">{json.dumps(data)}</script>'
        "</body></html>"
    )


ENTITY = {
    "name": "Obertura",
    "artists": [{"name": "Carpa Negra"}, {"name": "Guest"}],
    "releaseDate": {"isoString": "2022-11-26T00:00:00Z"},
    "visualIdentity": {
        "image": [
            {"maxWidth": 640, "url": "https://img/640"},
            {"maxWidth": 300, "url": "https://img/300"},
            {"maxWidth": 64, "url": "https://img/64"},
        ]
    },
}


class ParseEmbedPageTest(unittest.TestCase):
    def test_reads_all_fields(self):
        self.assertEqual(
            server.parse_embed_page(embed_page(ENTITY)),
            {
                "title": "Obertura",
                "artist": "Carpa Negra, Guest",
                "year": 2022,
                "cover": "https://img/300",
            },
        )

    def test_missing_fields_are_none(self):
        self.assertEqual(
            server.parse_embed_page(embed_page({"title": "Only a title"})),
            {"title": "Only a title", "artist": None, "year": None, "cover": None},
        )

    def test_unknown_page_gives_all_none(self):
        empty = {"title": None, "artist": None, "year": None, "cover": None}
        for html in ["", "<html></html>", '<script id="__NEXT_DATA__">not json</script>']:
            with self.subTest(html=html):
                self.assertEqual(server.parse_embed_page(html), empty)
        self.assertEqual(server.parse_embed_page(embed_page(None)), empty)


class ApiTest(unittest.TestCase):
    """Runs the real server on a free port, with Spotify replaced by a stub."""

    @classmethod
    def setUpClass(cls):
        cls.httpd = ThreadingHTTPServer(("127.0.0.1", 0), QuietHandler)
        cls.base = f"http://127.0.0.1:{cls.httpd.server_address[1]}"
        threading.Thread(target=cls.httpd.serve_forever, daemon=True).start()

    @classmethod
    def tearDownClass(cls):
        cls.httpd.shutdown()
        cls.httpd.server_close()

    def get(self, path):
        """GET path → (status, headers, body)."""
        try:
            with urllib.request.urlopen(self.base + path, timeout=5) as res:
                return res.status, res.headers, res.read()
        except urllib.error.HTTPError as err:
            return err.code, err.headers, err.read()

    def test_ping(self):
        status, headers, body = self.get("/api/ping")
        self.assertEqual(status, 200)
        self.assertEqual(json.loads(body), {"ok": True})
        self.assertEqual(headers["Access-Control-Allow-Origin"], "*")

    def test_track(self):
        data = {"id": ID, "title": "Obertura", "artist": "Carpa Negra", "year": 2022, "cover": None}
        with mock.patch.object(server, "fetch_track", return_value=data) as fetch:
            status, headers, body = self.get(f"/api/track?id={ID}")
        fetch.assert_called_once_with(ID)
        self.assertEqual(status, 200)
        self.assertEqual(json.loads(body), data)
        self.assertEqual(headers["Access-Control-Allow-Origin"], "*")

    def test_track_rejects_invalid_ids(self):
        for query in ["", "?id=", "?id=short", f"?id={ID}x", "?id=../../etc/passwd"]:
            with self.subTest(query=query):
                status, _, body = self.get(f"/api/track{query}")
                self.assertEqual(status, 400)
                self.assertIn("error", json.loads(body))

    def test_track_reports_spotify_errors(self):
        with mock.patch.object(server, "fetch_track", side_effect=OSError("timed out")):
            status, _, body = self.get(f"/api/track?id={ID}")
        self.assertEqual(status, 502)
        self.assertIn("timed out", json.loads(body)["error"])

    def test_unknown_api_path(self):
        status, _, _ = self.get("/api/nope")
        self.assertEqual(status, 404)

    def test_serves_the_page(self):
        status, _, body = self.get("/")
        self.assertEqual(status, 200)
        self.assertIn(b"<title>Guessify</title>", body)


class QuietHandler(server.Handler):
    def log_message(self, *args):
        pass  # keep the test output clean


if __name__ == "__main__":
    unittest.main()
