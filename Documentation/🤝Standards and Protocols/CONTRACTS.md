# Contracts — CAPTURE.Czur-Fast-Capture

The repository has no bus topic, no HTTP route and no port. It keeps files, configuration and a few shared rules.

## Configuration: `config.ini` `[Camera]` (desktop)
| Key | Default | Meaning | Kept by |
|---|---|---|---|
| `DEVICE` | empty | A `/dev/v4l/by-id/...-video-index0` path, or an index | `src/camera.py:21` |
| `DEVICE_MATCH` | `CZUR` | First by-id capture node with this text | `src/camera.py:15` |
| `WIDTH`, `HEIGHT` | 4160, 3120 | Requested frame size | `src/camera.py:12` |
| `FOURCC` | `MJPG` | Requested pixel format | `src/camera.py:52` |

With no match, the program opens index 0 and prints the reason.

## Files written (desktop)
| File | Format | Kept by |
|---|---|---|
| `<base>/<YYYY-MM-DD>/scan_<HHMMSS>.jpg` | JPEG, quality 95 | `src/saving.py:23` |
| `<session>/assembled_<HHMMSS>.pdf` | lossless join of all `.jpg` files | `src/pdf.py:14` |
| `<session>/small_assembled_<HHMMSS>.pdf` | re-encoded, total budget 9.5 MB | `src/pdf.py:33` |

The page quality steps down from 70 to 40, then the page scales by 0.7, down to a floor of 0.2 (`src/pdf.py:54`).

## Camera controls (desktop)
Brightness, Contrast and Sharpness are from 1 to 64. Defaults are 36, 36 and 28. Manual focus is 0 to 127, default 44 (`src/control.py:3`).

## Downloads (web)
* PDF: `CZUR_Scan_<date>_full.pdf` or `_compressed.pdf` (`src/pdf.ts:74`).
* Fallback: `CZUR_Page_<n>_<time>.png` or `.jpg` (`src/pdf.ts:116`).
* External library: jsPDF 2.5.1 from cdnjs (`src/pdf.ts:10`).

## Crop and rotation rule
The crop box is normalised from 0 to 1 and is drawn over the rotated preview. Both programs map it back to the source frame with the same rule.
* TypeScript: `src/geometry.ts:16` and `src/geometry.ts:27`.
* Python: `src/frames.py:51` and `src/frames.py:38`.
* Shared fixture: `tests/fixtures/crop_rotation.json`.

## Softapp description and problems
The web page declares its inputs, outputs and controls with `describe()` (`src/app.ts:27`).
Its problem codes are `permission_denied`, `device_busy`, `device_unreachable`, `unsupported_browser`, `fetch_failed` and `bad_input` (`src/app.ts:46`).

The desktop program prints catalogue problems and exits 1. The mapping of errors to codes is in `cli_problems.py:99`. `APK_DEBUG=1` keeps the traceback.

## Keyboard
* Web: Space captures when the focus is on the page body (`src/app.ts:129`).
* Desktop: Space captures (`main.py:96`).

## Build and test
`npm run build` compiles `src/*.ts` to `dist/`. `npm test` runs `tests/check.sh:5`. It fails if `dist/` differs from a fresh build.

## Manifest
`display.json` declares `id` `Czur-Fast-Capture`, group `Ingest & Capture`, sub-group `Capture Tools` and no `topic` (`display.json:2`).
The OS display `CZUR Fast Capture` also names this folder as its `launcher` (`OS/CZUR Fast Capture/display.json:10`).

## Web capture page
* Camera: `getUserMedia` with `deviceId` exact and `width`/`height` ideal, then plain video if that fails (`src/camera.ts:37`). Presets are 4160x3120, 3840x2160, 1920x1080 and 1280x720 (`src/types.ts:39`).
* Web image controls: brightness 50 to 180, contrast 50 to 200 (both default 100) and a grayscale tick (`index.html:430`). They differ from the desktop camera controls.
* A session item holds `id`, `timestamp`, `dataUrl`, `width`, `height` and `rotation` (`src/types.ts:24`). It is not stored after the page closes.
* jsPDF is reached through `window.jspdf` (`src/pdf.ts:20`); the softapp SDK is `window.APKSoftapp` (`src/sdk.ts:35`).
* The page links `/APK:OS/vendor/apk-contracts/apk-tokens.css` (`index.html:8`), an old folder name.

## Commands
* `launch.sh` runs `python3 main.py`.
* `npm run watch` runs `tsc --watch`. TypeScript builds ES2022 ESNext modules from `src/` to `dist/` (`tsconfig.json`).

## Audit coverage
Read: `config.ini`, `display.json`, `launch.sh`, `tsconfig.json`, `.gitignore`, `package.json`, `tests/check.sh`.
Read in part (searched for configuration, files, events, controls and external calls): `main.py`, `cli_problems.py`, `src/*.py`, `src/*.ts`, `index.html`.
Not read: `README.md`, `tests/test_*.py`, `tests/crop_fixture.test.mjs`, `tests/fixtures/crop_rotation.json`, `package-lock.json`. `dist/` is build output and `vendor/` is vendored code.

