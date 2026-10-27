# Map and electrical icon vocabulary

`dist/map-symbols.js` owns the decorative SVG for every map marker and equipment-tree row. `network-view.js` re-exports the old `utilitySymbol` name for compatibility. Map rendering imports the registry directly. No icon package, webfont, CDN, or runtime SVG fetch is required.

## Review decision

- **Phosphor Regular** is the common operational family. It matches the existing Phosphor app navigation. Its nominal 16-unit thickness on a 256 grid is optically equivalent to 1.5px on a 24px grid.
- **Lucide** also has suitable general UI coverage, but adopting it here would add a second general-purpose visual family without completing the electrical vocabulary.
- **Tabler** has broad coverage and circuit symbols, but those do not supply the complete utility distribution vocabulary either.
- **PowSyBl** was reviewed for grid-specific coverage. Its default component libraries include transformer windings, breakers, disconnectors, and bus connections. These are diagram components, not a complete set of neutral map equipment icons. Its open/closed device variants must not be used to imply an operating state absent from this prototype's records. No PowSyBl code or SVG is imported.
- **Electronic Symbols** supplies the IEEE fuse drawing. Its path is scaled/inset into the shared 24px grid and its stroke normalized to the same 1.5px weight.
- The existing neutral electrical type drawings are retained for substations, feeders, reclosers, switches, poles, insulators, and line sections. These are deliberate documented gaps, not claims that a general-purpose icon library supplies these utility symbols.

## Mapping

| Meaning | Symbol |
| --- | --- |
| Crew's reported work position | Phosphor `hard-hat` |
| Vehicle / illustrative truck route | Phosphor `truck` |
| Member service location | Phosphor `house` |
| Road access point | Phosphor `road-horizon` |
| Outage incident / approximate outage area | Phosphor `lightning` |
| Expand, close, briefing, directions | Phosphor `corners-out`, `x`, `play`, `stop`, `arrow-up-right` |
| Fuse | Adapted IEEE fuse from Electronic Symbols |
| Transformer | Existing overlapping-winding type symbol |
| Substation, feeder, recloser, switch, pole, insulator | Existing neutral electrical type symbols |
| Lateral / line section | Shared conductor with connection node |
| Unknown equipment type | Generic connection glyph, paired with the recorded type label |

All equipment represented in the five November 9 scenarios must resolve through this registry. The same type resolves identically on Overview previews, full maps, private-chat attached maps, member service markers, and the Connections hierarchy.

## Visual rules

- 24px electrical grid, 1.5px stroke, round line caps/joins; Phosphor Regular retains its original geometry.
- 22px tree/full-map glyphs; 18px preview, crew, incident, and truck glyphs; 20px member glyphs.
- Icon size stays fixed during selection. Use the existing subtle surface/contrast; no selection ring or halo.
- Equipment condition and restoration remain text/data-driven state. A symbol identifies type, not energized state, safe access, confirmed damage, or switching permission.
- Crew, vehicle, and service location remain different roles; they are never substituted for electrical assets.
- Marker titles, existing tooltips, button accessible names, and tree labels retain the operational meaning. SVG itself is decorative (`aria-hidden`, non-focusable).
- Timeline changes use Leaflet marker opacity and position updates, preserving the existing map instance.

## Sources and notices

Phosphor core: https://github.com/phosphor-icons/core/tree/2b75f3ad12b420c9504ef05df8d2564a28f8500e/assets/regular
MIT notice: `dist/assets/PHOSPHOR-LICENSE.txt`.

Electronic Symbols: https://github.com/chris-pikul/electronic-symbols/blob/9c22054b11cb865cda7c817e4a9f4a4d3be6256e/SVG/Fuse-IEEE.svg
MIT notice: `dist/assets/ELECTRONIC-SYMBOLS-LICENSE.txt`.

Reviewed alternatives: https://lucide.dev/guide/ , https://tabler.io/icons , https://github.com/powsybl/powsybl-diagram .
