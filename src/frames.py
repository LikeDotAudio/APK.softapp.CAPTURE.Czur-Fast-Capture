"""Frame geometry for the desktop app: rotate, crop, fit to the preview.

Every OpenCV call on a frame lives here or in camera.py, so main.py handles no
pixels itself. The crop rule is the browser's too (src/geometry.ts
`sourceCrop`); both are checked against tests/fixtures/crop_rotation.json.
"""
import cv2

_ROTATIONS = {
    90: cv2.ROTATE_90_CLOCKWISE,
    180: cv2.ROTATE_180,
    270: cv2.ROTATE_90_COUNTERCLOCKWISE,
}


def rotate(frame, rotation):
    """The frame turned clockwise by 0/90/180/270 degrees."""
    code = _ROTATIONS.get(rotation % 360)
    return frame if code is None else cv2.rotate(frame, code)


def to_rgb(frame):
    return cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)


def fit(frame, canvas_w, canvas_h):
    """The frame scaled to fit the canvas, and where it sits: (image, info)
    with info = {w, h, x_off, y_off}; None when the canvas has no size yet."""
    if canvas_w <= 1 or canvas_h <= 1:
        return None
    h, w = frame.shape[:2]
    scale = min(canvas_w / w, canvas_h / h)
    nw, nh = max(1, int(w * scale)), max(1, int(h * scale))
    return cv2.resize(frame, (nw, nh)), {"w": nw, "h": nh,
                                          "x_off": (canvas_w - nw) // 2, "y_off": (canvas_h - nh) // 2}


def crop(frame, coords):
    """Crop by normalised (x1, y1, x2, y2), edges rounded to whole pixels as the
    browser's drawImage does. An empty box returns the frame unchanged."""
    h, w = frame.shape[:2]
    x1, y1 = round(coords[0] * w), round(coords[1] * h)
    x2, y2 = round(coords[2] * w), round(coords[3] * h)
    x1, x2 = max(0, min(x1, w)), max(0, min(x2, w))
    y1, y2 = max(0, min(y1, h)), max(0, min(y2, h))
    if x2 > x1 and y2 > y1:
        return frame[y1:y2, x1:x2]
    return frame


def source_crop(box, rotation):
    """The crop box drawn over the preview (rotated clockwise by `rotation`),
    mapped back to the unrotated frame. Boxes are dicts x/y/width/height, 0..1.
    Port of src/geometry.ts sourceCrop."""
    x, y, w, h = box["x"], box["y"], box["width"], box["height"]
    rotation %= 360
    if rotation == 90:
        return {"x": y, "y": 1 - x - w, "width": h, "height": w}
    if rotation == 180:
        return {"x": 1 - x - w, "y": 1 - y - h, "width": w, "height": h}
    if rotation == 270:
        return {"x": 1 - y - h, "y": x, "width": h, "height": w}
    return dict(box)


def capture(frame, rotation, coords):
    """What CAPTURE saves: the frame as the preview shows it, cropped."""
    return crop(rotate(frame, rotation), coords)
