# 🔍 Architecture audit — CAPTURE.Czur-Fast-Capture (2026-10-30)

Audited against the APK.audio multi-repo architecture standard: coupling, boundaries, duplication, contracts.
← [Audits](INDEX.md) · Improvements: [🛣Roadmap/IMPROVEMENTS.md](../%F0%9F%9B%A3Roadmap/IMPROVEMENTS.md)

## Bounded context
Page-at-a-time document capture from a CZUR (UVC) scanner, from paper to JPEG/PNG pages to PDF. There are two parallel front ends: a desktop Tkinter + OpenCV app (`main.py`, `src/*.py`) and a browser capture point in TypeScript (`src/*.ts` compiled to a committed `dist/`, about 860 lines). 47 tracked files. All code files were read or grepped.

## Context map
| Talks to | How (topic / endpoint / file / import) | Relationship |
|---|---|---|
| OS launch grid | `display.json` (`Capture Point` / `Hardware Scanner`, `app` = `index.html`), no topic | Conformist |
| SCANALYZER.Like.audio | Scanalyzer links this folder in as the symlink `01_CAPTURES/CAPTURE.Czur-Fast-Capture`. Nothing here knows about it | Upstream to Scanalyzer by file system only |
| cdnjs (jsPDF 2.5.1 UMD) | `src/pdf.ts:9` loads it at run time | External dependency behind a local adapter |
| V4L2 / OpenCV, img2pdf, Tk | `src/camera.py`, `src/pdf.py`, `src/saving.py`, `main.py` | Third-party libraries |
| MQTT bus | none (by design, documented in README "Philosophy") | — |

## Scorecard
| Category | Score (0–3) | Finding |
|---|---|---|
| Coupling & Cohesion | 3 | Self-contained: no paths outside the repo, no bus, no shared state; device choice is a config tunable. The only tie to Scanalyzer is that repo's symlink in |
| Boundary Integrity | 3 | jsPDF isolated in `src/pdf.ts`; OpenCV only in `src/camera.py` / `src/frames.py`; `src/pdf.py` is UI-free and returns or raises |
| Duplication Control | 2 | The two front ends still implement the rules twice by design; crop/rotation is now pinned by one shared fixture, the PDF budgets are not |
| Testing & Contracts | 3 | `npm test`: Python unit tests, the shared fixture on both sides, and a `dist/` freshness check |
| Change management | 3 | Lockfile, pinned TypeScript, versioned with release lines; jsPDF CDN version pinned |
Score key: 3 meets the standard · 2 minor gaps · 1 significant gaps · 0 absent / violated.

## Findings
1. **Good: a self-contained, honest softapp.** README states plainly that neither front end talks to the bus, and `display.json` no longer claims a topic. There are no cross-repo paths.
2. **Good: a vendor adapter with a fallback.** `src/pdf.ts:7-20` wraps the jsPDF UMD load in one function, checks `window.jspdf`, and falls back to per-page image downloads.
3. **Two implementations, by design.** README Philosophy 1 keeps a desktop and a browser front end; the crop/rotation rule is checked across both by `tests/fixtures/crop_rotation.json`. The small-PDF budget exists only on the desktop side, so there is nothing to share there.
