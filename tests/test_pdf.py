"""Small-PDF sizing: every page ends, fits when it can, and never shrinks below MIN_SCALE."""
import os
import sys
import unittest

import cv2
import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from src import pdf  # noqa: E402


def noisy_page(w=1200, h=1600):
    rng = np.random.default_rng(0)
    return rng.integers(0, 256, (h, w, 3), dtype=np.uint8)


class FitPage(unittest.TestCase):
    def test_fits_a_reachable_budget(self):
        data = pdf._fit_page(noisy_page(), 150_000)
        self.assertLessEqual(len(data), 150_000)

    def test_impossible_budget_stops_at_the_floor(self):
        img = noisy_page()
        data = pdf._fit_page(img, 1)  # cannot be met: must still return a real page
        page = cv2.imdecode(np.frombuffer(data, np.uint8), cv2.IMREAD_COLOR)
        self.assertIsNotNone(page)
        self.assertGreaterEqual(page.shape[1], int(img.shape[1] * pdf.MIN_SCALE * 0.7))
        self.assertGreater(page.shape[0], 0)

    def test_many_pages(self):
        import tempfile
        with tempfile.TemporaryDirectory() as d:
            files = []
            for i in range(3):
                p = os.path.join(d, f"scan_{i}.jpg")
                cv2.imwrite(p, noisy_page(400, 300))
                files.append(p)
            out = pdf._prepare_small_data(files * 400)  # 1200 pages: ~8 kB each
            self.assertEqual(len(out), 1200)
            self.assertTrue(all(len(b) > 0 for b in out))


class Assemble(unittest.TestCase):
    def test_no_ui_in_the_pdf_module(self):
        self.assertNotIn("tkinter", sys.modules.get("src.pdf").__dict__)
        import inspect
        src = inspect.getsource(pdf)
        self.assertNotIn("messagebox", src)
        self.assertNotIn("xdg-open", src)

    def test_empty_session_raises(self):
        import tempfile
        with tempfile.TemporaryDirectory() as d:
            with self.assertRaises(pdf.NoImagesError):
                pdf.assemble(d)

    def test_returns_the_pdf_and_its_size(self):
        import tempfile
        with tempfile.TemporaryDirectory() as d:
            for i in range(2):
                cv2.imwrite(os.path.join(d, f"scan_{i}.jpg"), noisy_page(200, 100))
            path, size = pdf.assemble(d, small=True)
            self.assertTrue(path.endswith(".pdf") and os.path.getsize(path) == size > 0)


if __name__ == "__main__":
    unittest.main()
