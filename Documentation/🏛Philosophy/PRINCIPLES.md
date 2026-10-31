# Principles — CAPTURE.Czur-Fast-Capture

The README's Philosophy section, pointed at the code. Ecosystem rules live in the APK.audio root's `Documentation/🏛Philosophy/` (Soft Apps laws in `Soft Apps/`).

| Principle | Kept by |
|---|---|
| **Same job, two doors, no shared runtime.** Desktop (Python/Tkinter/OpenCV) and browser (TypeScript) each do capture → crop → session → PDF, with the same module split. | `src/camera.*`, `src/crop.*`, `src/pdf.*`, `src/control.py` / `src/controls.ts` |
| **Crop is resolution-independent.** Crop boxes are normalised 0–1 and become pixels only at capture. | `src/crop.py`, `src/crop.ts` `getCrop`; `src/app.ts:188` `captureFrame` |
| **What you see is what you save.** Rotation turns the saved pixels, not only the preview; the browser maps the crop drawn on the rotated preview back to the source frame. | `main.py:97–103`; `src/app.ts:200`, `:305` `sourceCrop` |
| **Ask for the best, accept what you get.** 4160×3120 MJPEG is requested; the browser retries with `{video: true}`. | `src/camera.py`, `src/camera.ts:52` |
| **Files are the session (desktop).** PDF assembly reads whatever `.jpg` files are in the day's folder, so hand edits are honoured. | `src/pdf.py:8` `assemble`, `src/saving.py` |
| **Shrink to a floor, never to nothing.** The small PDF lowers quality, then scale, and stops at `MIN_SCALE` / `QUALITY_FLOOR` with its best effort. | `src/pdf.py:58` `_fit_page`; `tests/test_pdf.py` |
| **Keep going on errors.** A failed PDF build is a message box; an unreadable JPEG is skipped; if jsPDF cannot load, each page downloads as an image. | `src/pdf.py`, `src/pdf.ts:12` `loadJsPdf` and its `catch` |

## Where it falls short
- Two front ends still re-implement the same rules by design (README Philosophy 1); the crop/rotation rule is now checked by one fixture, the PDF budgets are not shared (the browser's jsPDF path has its own).
- Soft Apps Law 2: neither front end touches the bus (so `display.json` declares no topic).
- The browser session lives in memory: closing the tab loses the scans.
