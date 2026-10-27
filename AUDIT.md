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

## Spacing and deletion pass

- Shared spacing tokens now cover 4/8/12/16/20/24/32/40px content spacing. Existing page gutters remain 40px desktop, 28px tablet and 16px mobile. Map coordinates, icon geometry and touch-target dimensions remain explicit.
- Removed the retired role-grid, permissions-table, old practice/onboarding and old message-stack styles after checking their class names against every application JS/HTML file. Current role selection, practice isolation and source records remain intact.
- Removed the old timeline timestamp padding that overrode the shared bubble. A one-line desktop update went from 93px to 85px high. The 32px desktop gap still reserves room for hover actions; touch devices retain the separate 44px action targets.
- Removed twelve unused entry-point imports and one unreachable markup helper. The check runner discovers every test module automatically.
- Found and corrected three font shorthands that bypassed the previous longhand-only typography guard. The guard now covers shorthands too.
- Before cache revision: CSS decreased from 266,806 to 249,924 bytes (6.3%); application JS decreased by 555 bytes. These are source bytes, not network/compression benchmarks.
- Browser verification: desktop queue/Overview/Members/account, mobile Overview/Updates/composer/Members search and locate, Map/Connections, all current onboarding screens. No horizontal overflow at 374px; source checks cover the unchanged domain scenarios and record rules.

## Member controller and map/context CSS pass

- Member search, filter popovers/chips, sort controls, paging and Escape handling now live in `member-controller.js`, with explicit state/render/document dependencies. The app still owns state and delegated listeners. Data selection remains in the existing member model.
- Fixed a fresh-state filter bug: the first checkbox could mutate a temporary fallback object instead of assigning `state.memberFilters`. Added a regression check that verifies the first selection actually filters the member records.
- Preserved OR within a filter, AND across filters, priority visibility, page resets, desktop/mobile sort direction and focus after renders. Popover focus restoration now matches both the filter key and value.
- Removed 193 obsolete selector branches covering 48 retired map labels, old asset summaries, chat context sections and member communication controls. Verified absent class names against all application JS/HTML and inspected dynamic map class construction before deleting.
- Before cache revision, CSS decreased by 17,869 bytes (7.2%); the explicit member controller adds a net 636 JS bytes. Combined application CSS/JS is about 17.2 KB smaller. These are source-size figures.
- Browser checks: fresh desktop status filter = 100 matching members; adding Restored = 420; Clear all restores 420. Mobile filter, Escape, sort and search combine to locate Member 420 without changing outage-wide totals. Locate on map, member-to-network return, expanded hierarchy and desktop private summary retain their layouts. No horizontal overflow at 374px.

## Calendar/project boundaries and local updates

- Moved calendar and project action branches out of the central router into explicit controllers. App state, storage formats and accepted outage data remain under their existing owners.
- Calendar open/close, month/year, mode and first range selection replace only the active calendar slot; final date selection still uses the existing app range callback. Browser evidence: queue phase DOM keys remain unchanged when the calendar opens.
- Member search/filter/sort/paging now replace only the member collection. Communications, navigation, parent scroll containers and other workspace components remain mounted. Verified that inserting a character at the start of a search preserves the caret at position 1 and focus in the search box.
- Consolidated calendar and project selectors from the theme sections into their respective component stylesheets. Preserved selector specificity, internal cascade order and responsive rules; desktop and 374px mobile layouts checked.
- Project creation, chart add/remove, reload persistence and browser-local file rules retain the same records. New tests cover file-size limits, failed-save rollback and late completion at the 12-file limit. A completed upload no longer rerenders an unrelated page.
- Full repository checks pass, with regression coverage for reverse date ranges, Escape/outside close, project storage failure, duplicate charts and upload limits. Browser console is clean on the affected flows.

## Projects clarified as conversation organization

- Projects now contain a name and conversations. Removed chart templates, file uploads, project report collections and their actions/styles from the interface.
- Added explicit conversation membership: create a chat in a project, move an existing workspace/private outage chat into it, and remove membership without deleting the conversation.
- Project tiles show conversation counts; detail uses a compact chat list and New chat action. Existing available conversations can be selected with one native selector.
- Projects do not supply additional analysis context. Removed file/chart context claims from the composer/new-chat view and replaced the project context panel with a folder link. Original outage/day context remains attached to each conversation.
- Existing stored project fields are retained untouched for compatibility; new projects create only identity, name and creation time. Chat-generated reports remain within their original chats and no longer create project report records.
- Tests verify workspace/private membership, unchanged message/context identity, invalid destinations, persistence rollback, legacy data retention and absence of upload/chart UI. Browser checks cover create, move, open, new chat, refresh and mobile layout at 374px.

## Weather default — October 26

- Weather is the shared appearance fallback and replaces the legacy light default on existing prototype sessions. An existing dark choice is retained; later explicit Light/Dark choices carry a default-version marker and survive reload.
- Preserved mock weather selection and motion preferences, including disabled animation. Account remains the place to choose a different theme.
- Verified one root weather layer on queue, Projects and Overview; no nested summary/panel layers. Mobile header remains transparent. Appearance regression tests and repository checks pass.

## Preserved

- Existing browser storage keys and record formats.
- Outage lifecycle, restoration counts, ETR, topology and communication rules.
- Existing layouts, navigation and original source observations.
- Onboarding sequencing and reduced-motion behavior.
- Copying/practice never implies confirmed publication or creates accepted workspace records.
- The browser prototype remains separate from the native app repository.

## Remaining maintenance targets

1. Split feature action branches from the central router when those features next change; keep app state ownership explicit.
2. Continue retiring legacy CSS by component with source reachability and responsive browser evidence. This pass removed the retired onboarding/message families; the retained base stylesheet still contains active queue, chat and navigation rules.
3. Continue replacing full rerenders with local updates where a measured interaction needs it, using the retained map/member filtering patterns.

See ARCHITECTURE.md and CODE_MAP.md for current ownership and contributor rules. These changes improve structure and regression protection; they do not claim that the prototype has production authentication or authorization.
