# Accio web prototype

The browser-based outage workspace. The native app is maintained separately in `val874/Accio`.

## Run locally

No build or dependency installation is required. Serve the published directory:

```sh
python3 -m http.server 4176 --directory dist
```

Open http://localhost:4176. The application uses synthetic outage records and local browser storage; it is a prototype, not a production outage system.

## Verify

```sh
node scripts/check.mjs
```

See `CODE_MAP.md` for component ownership and `AGENTS.md` for development guidance.

## Deployment and source snapshot

- Publish directory: `dist/`
- Live prototype: https://outage-intelligence-prototype.valzbb.chatgpt.site/
- Synced from Sites source commit: `af51e0a6cd13e165da6e22511c36816ce5bb2737`
- Snapshot date: October 24, 2026

This repository contains the web prototype only. Updating this branch does not update the native app repository or merge changes into the web repository's main branch.
