# Prototype architecture

The app remains buildless ES modules. `dist/` is the deployable source; no framework migration is required.

## Dependency direction

App router/state → feature controllers + view composition → shared renderers → domain models/utilities.

Components must not import `main.js`. Factories receive their dependencies explicitly. Canonical outage, ETR, scope, equipment and communication semantics remain in the existing tested models.

## Ownership

| Concern | Owner | Contract |
| --- | --- | --- |
| Application state and actions | `main.js` | One app state; explicit feature callbacks |
| Account/project/connector/calendar views | Matching `*-view.js` modules | Markup only; no persistence or global listeners |
| Shell/navigation presentation | `app-shell-view.js` | Receives selected outage, slots, and state |
| Storage | `browser-storage.js` | Existing keys/formats; safe reads and boolean write results |
| Migrations | `storage-migrations.js` | Existing targeted migration rules; idempotent fixture seeding |
| Session/navigation restoration | `navigation-state.js` | Validates saved values and projects a snapshot of app state |
| Shared card/summary/ETR | `outage-presentation.js` | Derives view data from the shared model; escapes text |
| Calendar controls | `calendar-controller.js` | Updates the calendar slots locally; commits dates through the app callback |
| Conversation folders | `project-model.js`, `project-controller.js` | Project membership only; explicit persistence callbacks and rollback; conversations keep their original context |
| Member controls | `member-controller.js` | Receives shared state/render/document; owns no global listeners or record copies |
| Messages/composer | `message-view.js`, `composer-view.js` | Shared surfaces across chat, Updates, and communications |
| Voice | `voice-controller.js` | Owns capture, recognition, animation and example timers; stop releases resources |
| Map provider loading | `map-library.js` | One lazy load, shared in-flight request, retry after failure |
| Maps | `map-workspace.js` | Owns Leaflet, layers, observers, retained DOM and disposal |
| Focus/scroll identity | `render-lifecycle.js` | Preserves active input selection and chat position on related rerenders |
| Onboarding | `onboarding-view.js` | Isolated practice; cancellable sequences; reduced-motion final state |

## Styling

- Inter is declared once in `theme/typography.css`.
- Sizes use semantic tokens: caption 12, body 14, input 16, subheading 18, title 20, heading 24, card title 28, display 32, hero 40.
- Weights use regular/medium/semibold/bold/display tokens.
- Content margins, padding and gaps use the shared scale in `theme/spacing.css` where applicable. Keep map coordinates, icon geometry, compact control insets and minimum touch-target dimensions distinct from content spacing.
- Existing component styles own static layout, responsive behavior and state classes. No renderer emits custom inline CSS or `<style>` tags.
- Runtime measurements use `setLayoutValues` with an allowlist of numeric geometry/animation values. These write scoped rules into `theme/runtime-layout.css`, not element style attributes. Detached component rules are released after renders.
- Third-party Leaflet owns its own map positioning implementation; the app does not fork or replace it.
- Calendar and project styles are owned by `theme/calendar.css` and `theme/projects.css`, retaining their internal responsive/cascade order.
- Preserve the relative order of existing theme imports. Use existing component rules rather than accumulating late overrides.

## Lifecycle

1. Capture active input and relevant scroll state.
2. Stop transient voice/preview work and prepare map observers for the next render.
3. Render views using the same app-owned state.
4. Reattach the Leaflet container when map data/context identity matches; otherwise dispose/recreate.
5. Mount shared progress and measured geometry, restore focus/scroll, release disconnected stylesheet rules.
6. On pagehide, release media and map resources; rebuild after a browser back/forward-cache restore.

Leaflet is loaded only when the first map is requested, so onboarding and the queue do not wait for the map provider. Changing a menu or sidebar must not reload the current map. Changing outage evidence or switching between preview/full map may require recreation. Asset selection uses the existing in-place map/tree selection path.

## Required gates

`node scripts/check.mjs` verifies domain scenarios, ETR, Updates, members, map connectivity, onboarding, storage/navigation recovery, voice cleanup, geometry validation/cleanup, typography tokens and component boundaries.

For UI/lifecycle edits, also inspect desktop and mobile: queue, Overview, Map/Connections, Members search/locate, private drafts/refresh, account/projects/calendar, and onboarding/Finish. Practice and copied communications must never become confirmed sent records.

## Next audit targets

- Continue breaking feature-specific action branches out of the central router as those features change; keep state ownership explicit.
- Retire legacy selectors only after checking all retained screens and responsive variants; the legacy base is still intentionally loaded.
- Prefer in-place updates for future small UI interactions, following the existing map/member filtering paths.

These are incremental maintenance targets, not a requirement to introduce a new framework or rewrite the domain model.
