# Prototype guidance

- Edit `dist/index.html` as the single source of truth.
- Preserve existing responsive layouts, embedded assets, and functionality unless explicitly asked to change them.
- Run `node scripts/check.mjs` after editing. Syntax checks are not a substitute for browser interaction and layout checks.
- Do not reintroduce archived modular code without a deliberate migration.
- Never publish the private prototype without an explicit request.
