import tempfile
import unittest
from pathlib import Path
from server import create_app


class MoviePickerTests(unittest.TestCase):
    def test_watch_history(self):
        with tempfile.TemporaryDirectory() as folder:
            app = create_app(Path(folder) / "films.db")
            first = app.test_client()
            second = app.test_client()
            self.assertEqual(first.get("/").status_code, 200)
            self.assertEqual(first.post("/next").status_code, 400)
            with first.session_transaction() as state:
                token = state["csrf"]
            self.assertEqual(first.post("/watched", data={"csrf": token}).status_code, 400)
            seen = set()
            for _ in range(4):
                first.post("/next", data={"csrf": token})
                with first.session_transaction() as state:
                    seen.add(state["movie_id"])
                self.assertNotIn(b"Mark as watched", second.get("/").data)
                self.assertIn(b"Mark as watched", first.get("/").data)
                first.post("/watched", data={"csrf": token})
            self.assertEqual(len(seen), 4)
            self.assertNotIn(b"Mark as watched", first.post("/next", data={"csrf": token}, follow_redirects=True).data)
            self.assertNotIn(b"No watched films yet.", second.get("/").data)
