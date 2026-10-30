# Delivery — CAPTURE.Czur-Fast-Capture

## Build and test
- Web: `npm install && npm run build` (`tsc`, `src/*.ts` → `dist/`). `dist/` is committed, so serving needs no build — but a `.ts` edit without a rebuild ships stale JavaScript.
- Desktop: no build; needs `python3-opencv python3-pil python3-pil.imagetk python3-img2pdf v4l-utils` and the `video` group.
- Tests: `python3 tests/test_pdf.py`. No CI in this repo. `.apk.scripts/smoke.py` (root) checks HEAD is on origin and the page answers — see [SMOKE.md](../%F0%9F%A7%A9Manual%20and%20Artifacts/SMOKE.md).

## Where it lands
- **apk.audio** — `https://apk.audio/APK:Softapps/CAPTURE/CAPTURE.Czur-Fast-Capture/index.html`. The APK.audio root's `.github/workflows/ci.yml` uploads the Softapps tree with `PODS/POD.THIN/WEB.Frontend-Assets/.apk.scripts/deploy.py` on a push to the root's `main` (`.py` and `.md` are excluded, so only the web front end ships). This repo reaches it through a submodule bump (`.apk.scripts/deploy_all.py`).
- **A node** — copied with the Softapps tree into WEB.Frontend-Assets (`/srv/www/Softapps`) and Storage-Portal (`DATABASE.server.SQL`, `:8080`); the root `.dockerignore` keeps softapp `*.py` out of images. After an edit: `up-stack.sh WEB.Frontend-Assets` and `up-stack.sh DATABASE.server.SQL`.
- **Desktop** — not packaged; run from a checkout on the scanner's Linux machine.

## Not automated
`tsc` before commit; the root submodule bump; node image rebuilds; any browser test of capture or PDF.

Repository: `https://github.com/LikeDotAudio/APK.softapp.CAPTURE.Czur-Fast-Capture`
