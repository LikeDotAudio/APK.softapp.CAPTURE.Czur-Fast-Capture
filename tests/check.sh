#!/bin/sh
# The repo's one check (npm test): Python tests, TypeScript build, the committed
# dist/ equals a fresh build of src/, and the shared crop fixture on the TS side.
# Needs: python3 with opencv-python, numpy, img2pdf; node; `npm ci` once.
set -e
cd "$(dirname "$0")/.."
python3 -m unittest discover -s tests -p 'test_*.py'
out=$(mktemp -d)
trap 'rm -rf "$out"' EXIT
npx tsc --outDir "$out"
if ! diff -r "$out" dist >/dev/null; then
  echo "dist/ is stale: run npm run build and commit dist/" >&2
  diff -r "$out" dist >&2 || true
  exit 1
fi
echo "dist/ matches src/"
node --test tests/*.test.mjs
