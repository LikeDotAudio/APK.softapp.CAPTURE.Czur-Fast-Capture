"""Device choice comes from config.ini: a stable by-id path (serial), never a guess."""
import os
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from src import camera  # noqa: E402


class ResolveDevice(unittest.TestCase):
    def test_configured_path_and_index_win(self):
        self.assertEqual(camera.resolve_device("/dev/v4l/by-id/x", "CZUR")[0], "/dev/v4l/by-id/x")
        self.assertEqual(camera.resolve_device("2", "CZUR")[0], 2)

    def test_match_picks_the_capture_node_by_name(self):
        with tempfile.TemporaryDirectory() as d:
            for n in ("usb-Logitech_C920_AB12-video-index0", "usb-CZUR_Shine_SN42-video-index1",
                      "usb-CZUR_Shine_SN42-video-index0"):
                open(os.path.join(d, n), "w").close()
            dev, how = camera.resolve_device("", "czur", by_id=d)
            self.assertEqual(os.path.basename(dev), "usb-CZUR_Shine_SN42-video-index0")

    def test_no_match_falls_back_to_index_0_and_says_so(self):
        with tempfile.TemporaryDirectory() as d:
            dev, how = camera.resolve_device("", "CZUR", by_id=d)
            self.assertEqual(dev, 0)
            self.assertIn("falling back", how)

    def test_config_ini_is_read(self):
        s = camera.load_config()
        self.assertEqual((s.get("WIDTH"), s.get("HEIGHT"), s.get("DEVICE_MATCH")), ("4160", "3120", "CZUR"))


if __name__ == "__main__":
    unittest.main()
