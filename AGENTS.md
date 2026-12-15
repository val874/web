# Current web prototype

The canonical entry point is `dist/index.html` (Library revision 72). This standalone HTML intentionally includes its own styles and scripts. Edit it directly for prototype changes. Preserve unrelated behavior and browser-storage compatibility; validate inline script syntax and desktop/mobile interactions. Keep the legacy modular files below intact unless a migration is explicitly requested.

## Legacy modular implementation (retained for reference)

# Outage Intelligence prototype

Static Sites app, no build step. `dist/` is published. Read `CODE_MAP.md` before opening large files; it maps each feature and stylesheet to its owner.

- Canonical lifecycle facts belong in `dist/outage-model.js`; other fixtures in `dist/mock-data.js`.
- Shared outage labels/cards/progress belong in `dist/outage-presentation.js`.
- Maps and their runtime lifecycle belong in `dist/map-workspace.js`; Updates markup in `dist/timeline-view.js`.
- App state and event routing stay in `dist/main.js`. Keep factory dependencies explicit; preserve browser storage keys/formats.
- `dist/theme.css` only imports ordered theme sections. Edit the existing matching rule in its section instead of appending another override. Preserve import order.
- Use focused `rg -n` searches and short reads; avoid dumping entire large files.
- Run `node scripts/check.mjs`. Layout/map edits also require desktop/mobile preview.
- Production summaries always show current state. Only localhost `?prototypeTesting=1` exposes Example time.
- Copying a communication preserves the editable draft and never creates a Sent record.
- Use `node scripts/revision.mjs <release-label>` to update cache revisions together before publishing.
