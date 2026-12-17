# Accio web prototype

Standalone outage workspace. The native application is maintained separately in `val874/Accio`.

## Run locally

```sh
python3 -m http.server 4176 --directory dist
```

Open http://localhost:4176. The canonical source and served entry point is `dist/index.html`. It contains the markup, styles, script and embedded assets; no build or dependency installation is required.

## Validate

```sh
node scripts/check.mjs
```

This checks inline JavaScript syntax. Check actual behavior in a browser on desktop and mobile before sharing: outage navigation, summary collapse, calendar, media, crew and chat.

## Previous prototype

The previous repository structure is preserved on [archive/legacy-prototype](https://github.com/val874/web/tree/archive/legacy-prototype). The original modular entry point is retained in Git history (commit `ef519159a3c6ff3dced91b18ed3a4c3fa956df81`).

This repository is private and contains illustrative outage data and local browser state, not the production system. Committing here does not publish or update the separately hosted Sites prototype. Publish directory, if needed: `dist/`.
