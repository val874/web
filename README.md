# Accio web prototype

The browser-based outage workspace. The native application is maintained separately in `val874/Accio`.

## Current prototype

The canonical entry point is now `dist/index.html` (HTML Library revision 72, December 14, 2026). It is self-contained: no build step, package installation, or legacy module imports are required. It uses illustrative outage records and browser-local state; it is not the production outage system.

## Run locally

```sh
python3 -m http.server 4176 --directory dist
```

Open http://localhost:4176.

## Verification

Validate the inline JavaScript and review desktop/mobile layouts, navigation, summary collapse, media, crew, calendar and chat behavior before sharing. The old `node scripts/check.mjs` suite verifies the retained modular prototype, not the new standalone entry point.

## Previous implementation and deployment

The October 24, 2026 modular Sites snapshot and its existing supporting files are retained for reference. Its original entry point is available in Git history. See CODE_MAP.md and AGENTS.md for legacy implementation notes.

- Publish directory: `dist/`
- Previous Sites prototype: https://outage-intelligence-prototype.valzbb.chatgpt.site/
- Previous Sites source commit: `174c23be3c35b720ed33db211d0f0832b0513f7c`

A repository commit does not by itself update the separately hosted Sites prototype or the native application. This repository remains private.
