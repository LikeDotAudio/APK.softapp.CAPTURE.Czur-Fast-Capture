# CZUR Fast Capture

A page-at-a-time capture tool for the **CZUR Shine 1300A3 Pro** and other CZUR (UVC) document scanners, with two front ends that do the same job:

| Front end | Entry | Runs on | Saves to |
|---|---|---|---|
| **Desktop (Tkinter + OpenCV)** | `main.py` (or `./launch.sh`) | Linux, V4L2 device 0 | JPEGs in `~/Pictures/czur/<YYYY-MM-DD>/` |
| **Web capture point (TypeScript)** | `index.html` → `dist/app.js` | Any browser with `getUserMedia` | In memory; PDF or images are downloaded by the browser |

## 🧩 Architectural Role
* **Family**: CAPTURE
* **Category**: Capture Point — hardware scanner (`display.json`: group `Ingest & Capture`, subGroup `Capture Tools`)
* **Pipeline Stage**: capture (first step: paper → image files / PDF)
* **Web Portal Entry**: `APK:Softapps/CAPTURE/CAPTURE.Czur-Fast-Capture/index.html`
* **Remote Repository**: https://github.com/LikeDotAudio/APK.softapp.CAPTURE.Czur-Fast-Capture

Neither front end connects to the bus, so `display.json` declares no topic.

## Features

### Desktop (`main.py`, `src/*.py`)
- **13 MP request:** opens the scanner through V4L2 with MJPEG and asks for `4160×3120` (`src/camera.py`). Which device and which mode are `config.ini` `[Camera]` tunables: `DEVICE` (a stable `/dev/v4l/by-id/…<serial>…-video-index0` path, or an index), else the first by-id capture node whose name contains `DEVICE_MATCH` (`CZUR`), else index 0 with a printed warning; `WIDTH`/`HEIGHT`/`FOURCC`.
- **Interactive crop:** four draggable corner handles over the preview; the crop is held in normalised 0–1 coordinates and applied to the full-resolution frame (`src/crop.py`).
- **Camera controls:** Brightness, Contrast, Sharpness (1–64, defaults 36/36/28), Auto Focus or Manual Focus (0–127, default 44), sent to the device as V4L2 properties on every change (`src/control.py`).
- **Rotate 90°** — applied to preview and capture.
- **Capture:** **Space** or the CAPTURE button writes `scan_<HHMMSS>.jpg` at JPEG quality 95 (`src/saving.py`).
- **Sessions:** one folder per day under the base directory; **Set Base Directory** changes it, **Open Session Folder** runs `xdg-open` (from `main.py`; `src/` holds no desktop or dialog calls).
- **PDF assembly** (`src/pdf.py`): **ASSEMBLE PDF** joins every `.jpg` in the session folder losslessly with `img2pdf`; **ASSEMBLE SMALL PDF (<10MB)** re-encodes each page to fit a 9.5 MB total budget: JPEG quality 70 → 40 in steps of 10, then the page is scaled ×0.7 and quality restarts at 60, down to a floor of 0.2× — a page that still does not fit is kept at the floor rather than shrunk further (`_fit_page`). The PDF is written into the session folder and opened.

### Web capture point (`src/*.ts`, compiled to `dist/`)
- Camera picker and resolution presets (13 MP, 4K, 1080p, 720p); falls back to any video if the asked-for constraints fail (`src/camera.ts`).
- Draggable crop box on a canvas over the live video (`src/crop.ts`).
- Brightness, contrast and grayscale as CSS filters on preview and capture (`src/controls.ts`).
- **Space** (when focus is on the page body) or CAPTURE PAGE adds a PNG to the in-memory session gallery; pages can be deleted or the session cleared (`src/session.ts`).
- **Rotate 90°** turns the preview, and the saved page is rotated to match; the crop box drawn over the rotated preview is mapped back to the source frame first (`sourceCrop` in `src/geometry.ts`). The desktop app keeps the same rule in `src/frames.py`; both are tested against one fixture, `tests/fixtures/crop_rotation.json`.
- Full / compressed PDF via jsPDF 2.5.1's UMD build, loaded from cdnjs with a `<script>` tag and read off `window.jspdf`; if that load fails each page is downloaded as an image instead (`src/pdf.ts`).

## Prerequisites (desktop)

```bash
sudo apt install python3-opencv python3-pil python3-pil.imagetk python3-img2pdf v4l-utils
```

Your user must be in the `video` group: `sudo usermod -aG video $USER` (log out and back in).

## Build, run, check

```bash
python3 main.py          # desktop app (launch.sh does the same from any cwd)
npm ci && npm run build       # tsc 5.9.3 (package-lock.json): src/*.ts → dist/ (dist/ is committed)
npm test                      # the one check: tests/check.sh
```

Then open `index.html` through the portal or any static server. `npm test` (`tests/check.sh`) runs the Python tests (PDF sizing, `assemble()` with no UI, frame geometry against the shared fixture, device choice), rebuilds `src/` into a temp folder and fails if it differs from the committed `dist/`, and runs the TypeScript side of the crop fixture (`node --test tests/*.test.mjs`).

## Workflow for book scanning (desktop)

1. Place the book and drag the crop corners to frame the page.
2. Adjust Brightness / Sharpness until text is crisp.
3. Press **Space** per page.
4. **ASSEMBLE PDF**, or **ASSEMBLE SMALL PDF** for email.
5. Optional: curve flattening in ScanTailor Advanced on the session folder's JPEGs.

## Troubleshooting

- **"Could not open CZUR Scanner"** — the desktop app prints which device it chose and why. Set `[Camera] DEVICE` in `config.ini` to the scanner's `/dev/v4l/by-id/…-video-index0` path (`ls /dev/v4l/by-id`, or `v4l2-ctl --list-devices`).
- **Black image** — make sure the scanner arm's LEDs are on, then nudge the Brightness slider (settings are re-sent on every change).
- **Device busy** — close other camera users (Guvcview, Cheese, a browser tab running the web front end).

## Philosophy

1. **Same job, two doors, no shared runtime.** The desktop app (Python) and the browser capture point (TypeScript) are parallel implementations of capture → crop → session → PDF with the same module split (`src/camera.*`, `src/crop.*`, `src/pdf.*`, `src/control.py`/`controls.ts`).
2. **Crop is resolution-independent.** Both crop managers store normalised 0–1 coordinates and only turn them into pixels at capture time, so the preview size never changes what is saved (`src/crop.py`, `src/crop.ts`).
3. **Ask for the best, accept what you get.** The camera asks for 4160×3120 MJPEG, and the web version retries with plain `{video: true}` when the exact constraints fail (`src/camera.py`, `src/camera.ts`).
4. **Files are the session.** On the desktop, the day's folder *is* the session: PDF assembly reads whatever `.jpg` files are there, so pages added or removed by hand are honoured (`src/pdf.py`, `src/saving.py`).
5. **Keep going on errors.** A failed PDF build is a message box, not a crash; an unreadable JPEG is skipped from the small PDF; a failed jsPDF load degrades to per-page downloads (`src/pdf.py`, `src/pdf.ts`).

Against the soft-app doctrine (`APK:Documentation/🏛Philosophy/Soft Apps/`): the app never touches the bus (Law 2), and `display.json` no longer claims a topic it does not use.

## Documentation
Plans live in `APK:Documentation/🛣Roadmap/roadmap.htm`.

## 📚 Documentation
The wiki — principles, architecture, delivery — starts at [Documentation/README.md](Documentation/README.md).

## Manual and references
* [User manual](Documentation/%F0%9F%A7%A9Manual%20and%20Artifacts/MANUAL.md)
* [Contracts](Documentation/%F0%9F%A4%9DStandards%20and%20Protocols/CONTRACTS.md)
* [Character of the code](Documentation/%F0%9F%8F%9BPhilosophy/CHARACTER.md)
* [Development ideas](Documentation/%F0%9F%92%A1Notes%20and%20Ideas/DEVELOPMENT-IDEAS.md)

<!-- wiki:smoke -->
**Smoke test** — ✅ PASS 3/3 since 2026-11-12 00:15 EST — [results](Documentation/%F0%9F%A7%A9Manual%20and%20Artifacts/SMOKE.md)
<!-- /wiki:smoke -->
