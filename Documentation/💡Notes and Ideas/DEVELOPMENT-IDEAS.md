# Development ideas — CAPTURE.Czur-Fast-Capture

These ideas are visible in the files and the history. This page is not a plan. Roadmap items are only in the root `roadmap.htm`.

## One fixture for two languages
The crop and rotation rule is tested in Python and TypeScript against one JSON file. The same pattern could hold other shared rules, such as the PDF budgets.

## The shared SDK as an optional layer
The web page calls the softapp client only if it is present (`src/sdk.ts:4`). The page still works alone.

## A named cause for a camera that does not open
The code turns a camera error into a step for its real cause: busy, unreachable or denied (`src/sdk.ts:40`).

## A catalogue for command line mistakes
`cli_problems.py` turns common mistakes into catalogue text with exit 1. It was made for ROAD-3522 (`cli_problems.py:4`). It uses the standard library only, so it works with nothing installed.
