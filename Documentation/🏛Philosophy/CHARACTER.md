# Character — CAPTURE.Czur-Fast-Capture

This code is a working bench tool. It says what it did, and it says how to fix what failed.

## What it cares about
* Identity of the scanner by serial number, not by order. `stable across replugs; identity by serial, never by enumeration order` (`src/camera.py:25`).
* No silent fallback. The fallback to index 0 is `reported so it is not silent` (`src/camera.py:28`).
* Every error carries its way back (`cli_problems.py:4`).
* What you see is what you save. Rotation turns the saved pixels (`main.py:126`).

## Its voice
The desktop program prints `Captured:` with the path (`main.py:131`). The device line prints the chosen device and why (`src/camera.py:50`).
The PDF code promises `best effort, never a zero-size page` (`src/pdf.py:77`).
The web problem text says `Your pages were downloaded one by one as images instead; nothing is lost.` (`src/pdf.ts:81`).

## Odd choices, and their scars
* Two programs do the same job with no shared runtime. One fixture keeps their crop rule together (`tests/crop_fixture.test.mjs:2`).
* jsPDF is a classic script tag and not an import. The comment says the module import exports nothing (`src/pdf.ts:9`).
* Camera tunables live in `config.ini`, with no device list in code (`config.ini:1`).
* The `.desktop` half handles no pixels in `main.py`. Geometry is in `frames.py` and `camera.py` (`src/frames.py:3`).
