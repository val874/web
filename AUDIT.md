# Prototype refactor audit — October 25, 2026

## Completed

| Finding | Change | Verification |
| --- | --- | --- |
| Rendering, persistence and voice code mixed into the app entry point | Extracted storage/migrations, navigation projection, shell, calendar, account/help, project, connector and voice modules | Factory tests and browser navigation through the affected pages |
| Ad hoc font sizes and font families across stylesheets | One Inter declaration, nine semantic size tokens and five weight tokens; all app styles use them | Typography check; desktop and mobile queue/summary/member/onboarding review |
| Custom inline CSS in markup and direct element style writes | Static CSS classes; allowlisted geometry controller writes scoped rules in an external stylesheet | Source guard, SVG/HTML guard, browser custom-inline count = 0 |
| Full renders recreated the current map | Retained map container/Leaflet instance using a data/context identity | Same map instance and tile count after sidebar changes and equipment selection |
| Runtime stylesheet rules could accumulate | Detached element rules are released; connected rules reused | Repeated sidebar rerenders kept five rules at five |
| Map provider loaded before it was needed | Lazy, deduplicated Leaflet loader, with failure retry and stale-request protection | Zero Leaflet assets in onboarding/queue; one script and one stylesheet after first map |
| Active input and scroll state could be lost | Captured/restored text selection, unsent drafts and chat scroll position | Unit tests; unsent private draft survived rerender and refresh |
| Component boundaries could drift | Checks for cyclic imports, entry-point dependencies, direct storage access, inline styling and typography drift | Full repository check suite |

## Preserved

- Existing browser storage keys and record formats.
- Outage lifecycle, restoration counts, ETR, topology and communication rules.
- Existing layouts, navigation and original source observations.
- Onboarding sequencing and reduced-motion behavior.
- Copying/practice never implies confirmed publication or creates accepted workspace records.
- The browser prototype remains separate from the native app repository.

## Remaining maintenance targets

1. Split feature action branches from the central router when those features next change; keep app state ownership explicit.
2. Retire legacy CSS only after checking every retained responsive screen. The base stylesheet is still intentionally loaded.
3. Continue replacing full rerenders with local updates where a measured interaction needs it, using the retained map/member filtering patterns.

See ARCHITECTURE.md and CODE_MAP.md for current ownership and contributor rules. These changes improve structure and regression protection; they do not claim that the prototype has production authentication or authorization.
