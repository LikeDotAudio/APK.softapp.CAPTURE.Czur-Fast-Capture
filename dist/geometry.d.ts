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
export declare function sourceCrop(box: CropBox, rot: number): CropBox;
/** The saved page's size for a crop of `box` (normalised, preview terms) from a `frameW`×`frameH` frame. */
export declare function outputSize(box: CropBox, rot: number, frameW: number, frameH: number): {
    width: number;
    height: number;
};
