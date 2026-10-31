/**
 * CZUR Fast Capture Point — crop/rotation geometry, DOM-free.
 *
 * The same rule is written in Python (src/frames.py `source_crop`); both are
 * checked against one fixture, tests/fixtures/crop_rotation.json, by
 * tests/crop_fixture.test.mjs (this file, via dist/geometry.js) and
 * tests/test_frames.py (the Python side).
 */

import { CropBox } from "./types.js";

/**
 * The crop box as drawn over the preview (rotated clockwise by `rot` degrees), mapped back to
 * the unrotated video frame. All boxes are normalised 0..1.
 */
export function sourceCrop(box: CropBox, rot: number): CropBox {
  const { x, y, width: w, height: h } = box;
  switch (rot) {
    case 90: return { x: y, y: 1 - x - w, width: h, height: w };
    case 180: return { x: 1 - x - w, y: 1 - y - h, width: w, height: h };
    case 270: return { x: 1 - y - h, y: x, width: h, height: w };
    default: return { ...box };
  }
}

/** The saved page's size for a crop of `box` (normalised, preview terms) from a `frameW`×`frameH` frame. */
export function outputSize(box: CropBox, rot: number, frameW: number, frameH: number): { width: number; height: number } {
  const src = sourceCrop(box, rot);
  const cropW = src.width * frameW;
  const cropH = src.height * frameH;
  const quarter = rot === 90 || rot === 270;
  return { width: Math.round(quarter ? cropH : cropW), height: Math.round(quarter ? cropW : cropH) };
}
