import configparser
import glob
import os

import cv2

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONFIG_FILE = os.path.join(HERE, "config.ini")
BY_ID = "/dev/v4l/by-id"


def load_config(path=CONFIG_FILE):
    """[Camera] tunables from config.ini beside main.py (defaults if absent)."""
    config = configparser.ConfigParser()
    config.read_dict({"Camera": {"DEVICE": "", "DEVICE_MATCH": "CZUR", "WIDTH": "4160",
                                 "HEIGHT": "3120", "FOURCC": "MJPG"}})
    config.read(path)
    return config["Camera"]


def resolve_device(device, match, by_id=BY_ID):
    """Which V4L2 device to open.

    `device` (config DEVICE) wins: a path such as /dev/v4l/by-id/usb-CZUR_..._<serial>-video-index0
    (stable across replugs; identity by serial, never by enumeration order) or a bare index.
    Otherwise the first /dev/v4l/by-id entry whose name contains `match` (config DEVICE_MATCH)
    and ends in video-index0 (the capture node, not metadata). Otherwise index 0 -- the
    old behaviour, reported so it is not silent. Returns (device, how).
    """
    device = (device or "").strip()
    if device:
        return (int(device), "configured index") if device.isdigit() else (device, "configured path")
    if match:
        for path in sorted(glob.glob(os.path.join(by_id, "*"))):
            name = os.path.basename(path)
            if match.lower() in name.lower() and name.endswith("video-index0"):
                return path, f"matched {match!r} in {by_id}"
    return 0, f"no {match!r} under {by_id}: falling back to index 0"


class CameraManager:
    def __init__(self, settings=None):
        self.settings = settings if settings is not None else load_config()
        self.vid = None
        self.device = None

    def open(self):
        s = self.settings
        self.device, how = resolve_device(s.get("DEVICE"), s.get("DEVICE_MATCH"))
        print(f"Camera: {self.device} ({how})")
        self.vid = cv2.VideoCapture(self.device, cv2.CAP_V4L2)
        self.vid.set(cv2.CAP_PROP_FOURCC, cv2.VideoWriter_fourcc(*s.get("FOURCC", "MJPG")[:4]))
        self.vid.set(cv2.CAP_PROP_FRAME_WIDTH, int(s.get("WIDTH", "4160")))
        self.vid.set(cv2.CAP_PROP_FRAME_HEIGHT, int(s.get("HEIGHT", "3120")))
        return self.vid.isOpened()

    def get_frame(self):
        if self.vid and self.vid.isOpened():
            return self.vid.read()
        return False, None

    def apply_settings(self, brightness, contrast, sharpness, auto_focus, focus_val):
        if not self.vid:
            return

        self.vid.set(cv2.CAP_PROP_BRIGHTNESS, brightness)
        self.vid.set(cv2.CAP_PROP_CONTRAST, contrast)
        self.vid.set(cv2.CAP_PROP_SHARPNESS, sharpness)

        if auto_focus:
            self.vid.set(cv2.CAP_PROP_AUTOFOCUS, 1)
        else:
            self.vid.set(cv2.CAP_PROP_AUTOFOCUS, 0)
            self.vid.set(cv2.CAP_PROP_FOCUS, focus_val)

    def release(self):
        if self.vid and self.vid.isOpened():
            self.vid.release()
