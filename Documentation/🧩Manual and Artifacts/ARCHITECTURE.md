# Architecture — CAPTURE.Czur-Fast-Capture

## Use
**Desktop:** `python3 main.py` (or `./launch.sh`). Frame the page with the four crop corners, tune Brightness / Contrast / Sharpness / Focus, press **Space** per page; JPEGs land in `~/Pictures/czur/<YYYY-MM-DD>/`. **ASSEMBLE PDF** (lossless, `img2pdf`) or **ASSEMBLE SMALL PDF (<10MB)**.

**Browser:** open `index.html` (Launch Pad: **CZUR Fast Capture Point**, group `Ingest & Capture`). **Start Stream**, pick camera and resolution, drag the crop box, **Space** or CAPTURE PAGE; **ASSEMBLE PDF** / **PDF (<10MB)** download the session.

## Desktop internals (`main.py`, `src/*.py`)
| File | Role |
|---|---|
| `main.py` | `CzurFastCapture` Tk window: preview loop (`update_loop`), `capture`, `rotate`, base-directory and PDF buttons. The only file with dialogs (`messagebox`) and desktop calls (`xdg-open`); it handles no pixels itself. |
| `src/frames.py` | Every frame operation: `rotate`, `to_rgb`, `fit` (to the canvas, with offsets), `crop` (normalised, edges rounded), `capture` (rotate then crop), `source_crop` (port of `geometry.ts`). |
| `src/camera.py` | V4L2 capture; device and mode from `config.ini` `[Camera]` (`resolve_device`: configured by-id path or index, else a by-id name match, else index 0 with a warning); `apply_settings` sends V4L2 properties. |
| `config.ini` | `[Camera] DEVICE`, `DEVICE_MATCH`, `WIDTH`, `HEIGHT`, `FOURCC`. |
| `src/crop.py` | Normalised crop with four draggable handles; `apply(img)` → `frames.crop`. |
| `src/control.py` | Sliders for brightness, contrast, sharpness, focus / autofocus. |
| `src/saving.py` | Day folder session; `scan_<HHMMSS>.jpg` at quality 95. |
| `src/pdf.py` | `assemble(session_dir, small)` → `(pdf_path, size)` or raises `NoImagesError`; no UI; `_prepare_small_data` / `_fit_page` fit a 9.5 MB budget (quality 70→40, then ×0.7 scale with quality 60, floor 0.2×). |

## Browser internals (`src/*.ts` → committed `dist/`)
| File | Role |
|---|---|
| `src/app.ts` | `CzurFastCaptureApp`: UI wiring, `captureFrame` (crop via `sourceCrop`, rotate, PNG into the session), gallery. |
| `src/geometry.ts` | DOM-free crop/rotation: `sourceCrop`, `outputSize`. Same rule as `src/frames.py`. |
| `src/camera.ts` | `getUserMedia` with preset resolutions, fallback to `{video: true}`. |
| `src/crop.ts` | Canvas overlay crop box (mouse and touch). |
| `src/controls.ts` | Brightness, contrast, grayscale as CSS filters; rotation 0/90/180/270. |
| `src/session.ts` | In-memory list of captures. |
| `src/pdf.ts` | `PdfAssembler`: loads jsPDF 2.5.1's UMD build from cdnjs by `<script>` tag (`window.jspdf`), one page per capture; per-image download fallback. |
| `src/sdk.ts` | The optional shared softapp client: problem cards, theme, `describe()`, and the camera error to step mapping. |
| `cli_problems.py` | Desktop: turns common command line mistakes into catalogue problem text, exit 1. |
| `vendor/` | Copies of `apk-contracts` and `apk-softapp`, loaded by `index.html`. |
| `index.html` | Page and styles; `<script type="module" src="./dist/app.js">`. |

## Tests
`npm test` → `tests/check.sh`: `python3 -m unittest discover -s tests -p 'test_*.py'` (`test_pdf.py` sizing and UI-free `assemble`, `test_frames.py` against `tests/fixtures/crop_rotation.json` pixel for pixel, `test_camera.py` device choice), a fresh `tsc` into a temp folder diffed against the committed `dist/`, and `node --test tests/*.test.mjs` (the TS side of the same fixture).

### The shared crop/rotation fixture
`tests/fixtures/crop_rotation.json`: a 400×300 frame, three crop boxes × four rotations; for each the source region in the unrotated frame and the saved page size. The browser maps the box back to the source frame and draws it rotated; the desktop rotates the frame and crops — the Python test checks that the two give the same pixels.
