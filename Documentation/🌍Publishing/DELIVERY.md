# Delivery — CAPTURE.Czur-Fast-Capture

## Build and test
- Web: `npm ci && npm run build` (`tsc` 5.9.3, locked by `package-lock.json`; `src/*.ts` → `dist/`). `dist/` is committed, so serving needs no build; `npm test` fails when `dist/` differs from a fresh build of `src/`.
- Desktop: no build; needs `python3-opencv python3-pil python3-pil.imagetk python3-img2pdf v4l-utils` and the `video` group.
- Tests: `npm test` (`tests/check.sh`: Python unit tests, the `dist/` freshness check, the TS crop fixture) — the one command to run before a push; there is no CI workflow in this repo, by the root's hand-run-checks rule. `.apk.scripts/smoke.py` (root) checks HEAD is on origin and the page answers — see [SMOKE.md](../%F0%9F%A7%A9Manual%20and%20Artifacts/SMOKE.md).

## Where it lands
- **apk.audio** — `https://apk.audio/APK:Softapps/CAPTURE/CAPTURE.Czur-Fast-Capture/index.html`. The APK.audio root's `.github/workflows/ci.yml` uploads the Softapps tree with `.apk.scripts/deploy.py (root)` on a push to the root's `main` (`.py` and `.md` are excluded, so only the web front end ships). This repo reaches it through a submodule bump (`.apk.scripts/deploy_all.py`).
- **A node** — copied with the Softapps tree into WEB.Frontend-Assets (`/srv/www/Softapps`) and Storage-Portal (`DATABASE.server.SQL`, `:8080`); the root `.dockerignore` keeps softapp `*.py` out of images. After an edit: `up-stack.sh WEB.Frontend-Assets` and `up-stack.sh DATABASE.server.SQL`.
- **Desktop** — not packaged; run from a checkout on the scanner's Linux machine.

## Not automated
`npm test` before a push; the root submodule bump; node image rebuilds; any browser test of capture or PDF.

Repository: `https://github.com/LikeDotAudio/APK.softapp.CAPTURE.Czur-Fast-Capture`

## Delivered 2026-11-11 – 2026-11-12

From this repository's own commits (the commit message is the record):

- vendor: apk-contracts web bundle refreshed from contracts/generated/web (report.ts: LogLine + ProblemRecord, System/Problems family) (`9afb4cb`)
- vendor/apk-softapp: re-vendored — every problem card is reported through the SDK (ROAD-3695 step 2) (`94a35dc`)
- vendor: apk-contracts web bundle refreshed from contracts/generated/web (five report codes, ROAD-3695; unit-gate, ROAD-3684) (`5b5cd09`)
- re-vendor apk-contracts web bundle: contracts 2.4.0 retires APK.audio/Tests/{suite} (ROAD-3729) (`38fe3f4`)
- wiki: lanes, README and smoke result refreshed (wiki.py + smoke.py) (`880bdd5`)
- vendor: apk-contracts re-vendored (contracts gained the youtube_audio problem codes, root f013ba68a) (`5277cfa`)
- vendor/apk-contracts: refresh to contracts/generated/web after ROAD-3759 (contracts split; CHAT_TOPIC origin note) (`690d105`)
- vendor: apk-softapp / apk-table re-joined from their parts (one GENERATED banner line; ROAD-3762) (`8c05867`)

## Releases
`package.json` `version` is bumped per release, with one line here.
- **1.1.0** (2026-10-30) — accent and liveness badges from the contract tokens; desktop: camera device/mode from `config.ini`, frame geometry in `src/frames.py`, UI-free `assemble()`; web: `src/geometry.ts`; shared crop fixture; `npm test`; `package-lock.json`.
- **1.0.0** — first version.

## Delivered from the 2026-10-30 audit
- **One local check instead of CI** — `npm test` → `tests/check.sh`: Python unit tests, `tsc` into a temp folder diffed against the committed `dist/` (exits 1 with the diff when stale — verified by appending a line to `src/geometry.ts`), and the Node fixture test. No workflow added: the monorepo's checks are run by hand before push. Verified: `npm test` → 14 Python tests OK, `dist/ matches src/`, 13 Node tests pass.
- **UI out of the PDF logic** — `src/pdf.py` no longer imports `tkinter` or calls `xdg-open`: `assemble()` returns `(pdf_path, size)` or raises `NoImagesError`; `src/saving.py` lost `open_session_folder`. `main.py` owns the dialogs and `open_on_desktop()`. Verified: `tests/test_pdf.py` (`Assemble` — no UI in the module, empty session raises, result returned).
- **Shared crop/rotation fixture** — `tests/fixtures/crop_rotation.json` (3 boxes × 4 rotations) read by `tests/test_frames.py` (Python: `source_crop`, and `capture()` = the source region rotated, pixel for pixel on a labelled frame) and `tests/crop_fixture.test.mjs` (TS: `sourceCrop`, `outputSize` from the new DOM-free `src/geometry.ts`, which `app.ts` now imports). Python crop edges now round like the browser's instead of truncating.
- **OpenCV stays behind the adapters** — rotate / RGB / fit-to-canvas / crop moved from `main.py` into `src/frames.py`; `main.py` imports no `cv2`. Verified: `grep cv2 main.py` → nothing; `py_compile`; `tests/test_frames.py`.
- **Capture device and mode are config tunables** — `config.ini` `[Camera] DEVICE` (a `/dev/v4l/by-id/…<serial>…` path or an index), `DEVICE_MATCH` (default `CZUR`), `WIDTH`, `HEIGHT`, `FOURCC`; `resolve_device()` prints its choice and why. Verified: `tests/test_camera.py`. (Not tried against the scanner itself in this session.)
- **Lockfile and versioning** — `package-lock.json` committed (typescript pinned `5.9.3`, the version the committed `dist/` was verified against), `package.json` 1.1.0, release lines in "Releases" above; `node_modules/` gitignored.
- **WS-07 accent and liveness tones from the tokens** (SDK/contracts audit) — `index.html` links `/APK:OS/vendor/apk-contracts/apk-tokens.css`; `--accent`/`--accent-glow` are `var(--apk-accent)`/`var(--apk-accent-tint)` (the cyan `#00e5ff` is gone from the page's tokens), and the camera badge draws a state.json word with its tone (`data-apk-state`, `setLiveness()` in `src/app.ts`): `online`, `offline` (was orange, now dead as the token says), and `unavailable` in place of the non-token `DISCONNECTED`. Verified: `npm test` (dist rebuilt and matching), `python3 .apk.scripts/check_state_words.py` (no finding in this repo; the 3 it prints are other repos'). The favicon data-URI still draws the old cyan — cosmetic, left.
- **Released `2.0.0`, tag `v2.0.0`** (2026-11-01, ROAD-3452, the owner's V2) — no SDK pin; every manifest says 2.0.0; GitHub release `v2.0.0`.
