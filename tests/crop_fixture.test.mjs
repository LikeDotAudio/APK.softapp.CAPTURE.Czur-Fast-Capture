// The browser's crop/rotation (src/geometry.ts, built to dist/geometry.js) against the
// fixture the Python side (tests/test_frames.py) reads too. node --test tests/*.test.mjs
import test from "node:test";
import assert from "node:assert";
import { readFileSync } from "node:fs";
import { sourceCrop, outputSize } from "../dist/geometry.js";

const fixture = JSON.parse(readFileSync(new URL("./fixtures/crop_rotation.json", import.meta.url)));
const { width: W, height: H } = fixture.frame;

for (const c of fixture.cases) {
  test(`box ${JSON.stringify(c.box)} at ${c.rotation} deg`, () => {
    const s = sourceCrop(c.box, c.rotation);
    for (const k of ["x", "y", "width", "height"]) assert.ok(Math.abs(s[k] - c.source[k]) < 1e-9, `${k}: ${s[k]}`);
    assert.deepStrictEqual(outputSize(c.box, c.rotation, W, H), c.output);
  });
}

test("rotating a crop four times by 90 returns it", () => {
  let b = { x: 0.1, y: 0.2, width: 0.5, height: 0.4 };
  for (let i = 0; i < 4; i++) b = sourceCrop(b, 90);
  for (const [k, v] of Object.entries({ x: 0.1, y: 0.2, width: 0.5, height: 0.4 })) assert.ok(Math.abs(b[k] - v) < 1e-9);
});
