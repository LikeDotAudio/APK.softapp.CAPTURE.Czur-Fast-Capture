# Architecture — CAPTURE.Czur-Fast-Capture

## Use
**Desktop:** `python3 main.py` (or `./launch.sh`). Frame the page with the four crop corners, tune Brightness / Contrast / Sharpness / Focus, press **Space** per page; JPEGs land in `~/Pictures/czur/<YYYY-MM-DD>/`. **ASSEMBLE PDF** (lossless, `img2pdf`) or **ASSEMBLE SMALL PDF (<10MB)**.

**Browser:** open `index.html` (Launch Pad: **CZUR Fast Capture Point**, group `Capture Point`). **Start Camera Stream**, pick camera and resolution, drag the crop box, **Space** or CAPTURE PAGE; **Full PDF** / **Compressed PDF** download the session.

## Desktop internals (`main.py`, `src/*.py`)
| File | Role |
|---|---|
| `main.py` | `CzurFastCapture` Tk window: preview loop (`update_loop`), `capture`, `rotate`, base-directory and PDF buttons. |
| `src/camera.py` | `/dev/video0` via V4L2, MJPEG, 4160×3120; `apply_settings` sends V4L2 properties. |
| `src/crop.py` | Normalised crop with four draggable handles; `apply(img)`. |
| `src/control.py` | Sliders for brightness, contrast, sharpness, focus / autofocus. |
| `src/saving.py` | Day folder session; `scan_<HHMMSS>.jpg` at quality 95. |
| `src/pdf.py` | `assemble(session_dir, small)`; `_prepare_small_data` / `_fit_page` fit a 9.5 MB budget (quality 70→40, then ×0.7 scale with quality 60, floor 0.2×). |

## Browser internals (`src/*.ts` → committed `dist/`)
| File | Role |
|---|---|
| `src/app.ts` | `CzurFastCaptureApp`: UI wiring, `captureFrame` (crop via `sourceCrop`, rotate, PNG into the session), gallery. |
| `src/camera.ts` | `getUserMedia` with preset resolutions, fallback to `{video: true}`. |
| `src/crop.ts` | Canvas overlay crop box (mouse and touch). |
| `src/controls.ts` | Brightness, contrast, grayscale as CSS filters; rotation 0/90/180/270. |
| `src/session.ts` | In-memory list of captures. |
| `src/pdf.ts` | `PdfAssembler`: loads jsPDF 2.5.1's UMD build from cdnjs by `<script>` tag (`window.jspdf`), one page per capture; per-image download fallback. |
| `index.html` | Page and styles; `<script type="module" src="./dist/app.js">`. |

## Tests
`python3 tests/test_pdf.py` — small-PDF sizing. The web side's check is `tsc -p .` compiling to the committed `dist/`.
