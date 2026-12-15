# Current entry point

`dist/index.html` is now the self-contained current outage workspace prototype. The module and stylesheet ownership map below describes the retained older modular implementation, which is no longer loaded by the default entry point. Use focused edits in the standalone HTML for current prototype changes.

## Legacy editing guide

# Editing guide

This is a buildless static prototype. Edit `dist/`; no framework or build installation is needed.

## Find the right file first

| Change | File |
| --- | --- |
| ETR source, usability condition, deadlines, history, remaining-time display states | `dist/etr-model.js` |
| Shared snapshot logic, restoration/scope accounting, member groups | `dist/outage-model.js` |
| Five November 9 scenarios: source narratives, events, topology, crews, communications | `dist/scenarios/` (one file per scenario) |
| Other examples, role definitions, sample data | `dist/mock-data.js` |
| Account appearance preferences, palette and mock weather | `dist/appearance.js`, `dist/weather-background.js`, `dist/theme/foundation.css`, `dist/theme/account-responsive.css`, `dist/theme/workspace.css` |
| Daily outage grid, status groups and quiet states | `dist/queue-view.js` |
| ETR labels, member-count formatting, cards, shared progress bar | `dist/outage-presentation.js` |
| Deterministic electrical paths, operational labels, work report projection | `dist/map-content.js` |
| Pinned map-provider loading (only on first map use) | `dist/map-library.js` |
| Shared map entry, tree/member selection and return routing | `dist/map-interactions.js` |
| Expandable map network schematic | `dist/network-view.js` |
| Shared map/tree symbols, Phosphor subset and electrical type glyphs | `dist/map-symbols.js`, `MAP_ICONS.md` |
| Map preview/full screen, labels, geometry, persistent selection, member service card, Leaflet lifecycle | `dist/map-workspace.js` |
| Updates bubbles, source disclosures, original reports and correction forms | `dist/timeline-view.js` |
| Member search/filter/sort/paging interactions | `dist/member-controller.js` |
| Compact member cards, conditional evidence, search/status filtering | `dist/member-view.js` |
| Chronological event projection, communication grouping, milestones and attribution | `dist/timeline-model.js` |
| Updates viewport and jump-to-latest button lifecycle | `dist/updates-scroll.js` |
| Shared composer form, surface, action markup and sizing | `dist/composer-view.js` |
| Shared message bubbles, action icons and source popovers | `dist/message-view.js`, `dist/theme/messages.css` |
| HTML escaping | `dist/ui-utils.js` |
| Bundled UI SVGs, including instant sidebar/menu state icons | `dist/ui-icons.js` |
| Access plus one outage across three story screens, field/office examples, isolated draft and deterministic summary effect | `dist/onboarding-model.js`, `dist/onboarding-view.js`, `dist/theme/onboarding.css` |
| Existing-account directory and outage-team membership | `dist/team-directory.js`, `dist/team-picker.js`, `dist/theme/team-picker.css` |
| App-owned state, route/action wiring and feature composition | `dist/main.js` |
| Browser storage adapter and existing legacy migrations | `dist/browser-storage.js`, `dist/storage-migrations.js` |
| Navigation/session projection and validation | `dist/navigation-state.js` |
| Workspace/mobile shell markup | `dist/app-shell-view.js` |
| Conversation folders, membership, create/move/remove actions | `dist/project-model.js`, `dist/project-controller.js`, `dist/theme/projects.css` |
| Account/help, projects, and connectors | `dist/account-view.js`, `dist/project-view.js`, `dist/connector-view.js`; composed by `dist/workspace-pages.js` |
| Date picker presentation and local controls | `dist/calendar-view.js`, `dist/calendar-controller.js`, `dist/theme/calendar.css` |
| Workspace voice session and media/timer cleanup | `dist/voice-controller.js` |
| Focus, scroll and retained-map identity | `dist/render-lifecycle.js` |
| Measured geometry via owned external stylesheet rules | `dist/runtime-layout.js`, `dist/theme/runtime-layout.css` |
| Typeface, size and weight tokens | `dist/theme/typography.css` |
| Shared content spacing scale | `dist/theme/spacing.css` |

The map and timeline factories receive explicit state/callback dependencies. They do not create a second app state or copy the canonical outage model. Map DOM/Leaflet instances are retained when their data and preview/full-screen identity are unchanged; they are disposed when the map context changes or the page closes.

## Styles

`dist/theme.css` is the ordered entry point. Its imports preserve the existing cascade:

0. `theme/typography.css`, `theme/spacing.css` — shared type and content-spacing scales.
1. `theme/foundation.css` — font, theme tokens, base components, navigation and early page styles.
2. `theme/account-responsive.css` — account/onboarding and baseline responsive rules.
3. `theme/workspace.css` — outage, chat, map and project refinements.
4. `theme/layout-overrides.css` — shared composer, responsive layout, summary and context refinements.
5. `theme/enrichment.css` — event evidence, member records and equipment map details.

Search for the existing selector and edit it in place. Do not add a new late override when the existing rule can be adjusted. Do not reorder these imports casually; some earlier responsive rules are intentionally refined later. `dist/styles.css` remains the legacy base.

## Verification

Run `node scripts/check.mjs` from this folder. It checks all JS syntax, local module/CSS/font references, and the outage model invariants. For map/layout changes, also inspect desktop and mobile in a local browser.

Browser-local storage keys and data formats should remain stable during structural refactors. Production uses the latest summary; localhost `?prototypeTesting=1` exposes lifecycle time testing.

Before publishing changes, run `node scripts/revision.mjs <release-label>` to update all module/style cache revisions together, then run the checks. This avoids manually changing several import URLs.

## Component contracts

See [ARCHITECTURE.md](ARCHITECTURE.md) for ownership, lifecycle and styling rules. Do not emit `style` attributes or style tags from renderers. Fixed styles belong in CSS; measured values go through `runtime-layout.js`. The check suite enforces those boundaries and shared typography tokens.
