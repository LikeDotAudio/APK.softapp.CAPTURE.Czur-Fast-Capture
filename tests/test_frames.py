"""The Python crop/rotation against the shared fixture the TypeScript side reads too."""
import json
import os
import sys
import unittest

import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from src import frames  # noqa: E402

FIXTURE = json.load(open(os.path.join(os.path.dirname(__file__), "fixtures", "crop_rotation.json")))


def labelled_frame(w, h):
    """Every pixel says where it is: (x mod 256, y mod 256, x div 256 * 16 + y div 256)."""
    ys, xs = np.mgrid[0:h, 0:w]
    return np.dstack([xs % 256, ys % 256, (xs // 256) * 16 + ys // 256]).astype(np.uint8)


class SharedFixture(unittest.TestCase):
    def test_source_crop_matches_fixture(self):
        for case in FIXTURE["cases"]:
            got = frames.source_crop(case["box"], case["rotation"])
            for k in ("x", "y", "width", "height"):
                self.assertAlmostEqual(got[k], case["source"][k], places=9, msg=case)

    def test_capture_is_the_source_region_rotated(self):
        w, h = FIXTURE["frame"]["width"], FIXTURE["frame"]["height"]
        frame = labelled_frame(w, h)
        for case in FIXTURE["cases"]:
            b, s = case["box"], case["source"]
            coords = (b["x"], b["y"], b["x"] + b["width"], b["y"] + b["height"])
            saved = frames.capture(frame, case["rotation"], coords)
            self.assertEqual((saved.shape[1], saved.shape[0]),
                             (case["output"]["width"], case["output"]["height"]), case)
            x0, y0 = round(s["x"] * w), round(s["y"] * h)
            x1, y1 = round((s["x"] + s["width"]) * w), round((s["y"] + s["height"]) * h)
            expected = frames.rotate(frame[y0:y1, x0:x1], case["rotation"])
            self.assertTrue(np.array_equal(saved, expected), case)


class Fit(unittest.TestCase):
    def test_fit_letterboxes_and_reports_offsets(self):
        img, info = frames.fit(np.zeros((300, 400, 3), np.uint8), 800, 800)
        self.assertEqual(img.shape[:2], (600, 800))
        self.assertEqual(info, {"w": 800, "h": 600, "x_off": 0, "y_off": 100})

    def test_unsized_canvas_is_none(self):
        self.assertIsNone(frames.fit(np.zeros((3, 4, 3), np.uint8), 1, 1))


if __name__ == "__main__":
    unittest.main()
