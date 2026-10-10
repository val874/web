# Wake Electric prototype

A responsive, dependency-free prototype of the [Accio Figma section](https://www.figma.com/design/8hjPsx1HuSDRC8nRv0ELmH/Accio-components?node-id=102-4439). Incident information is sample data; no live outage feed or message delivery is connected.

## Run locally

```sh
python3 -m http.server 8080
```

Open <http://localhost:8080>. The app can also be opened directly as `index.html`.

## Prototype interactions

- Select an incident card or row to open its conversation.
- Switch between Cards, List, and Board from the toolbar.
- Choose a day with the calendar picker or previous/next buttons. The prototype includes a current day, quiet and empty samples, and 20 historical chart dates.
- On busy days, List opens by default and supports search, status filtering, and Impact and Estimate sorting in the table header, with 25-row pages. Estimate sorting is available when the selected rows have times. Cards paginate at 12; Board caps visible cards while keeping full column counts.
- On Board, drag an incident between **Queued**, **In progress**, and **Checks**, or use its **Move to** menu. Waiting for parts is Queued; Checks stays active until restoration is confirmed. Changes are saved in this browser only.
- Home opens the outage dashboard. Recent chats appear as a simple text list; New chat opens a blank prompt. On mobile, the menu button opens the navigation drawer.
- Expand context sections and switch between internal and member messages.
- The composer adds a local draft message to the conversation. It does not send anything externally.

The interface uses a rounded stone theme with bundled Inter typography. It remains responsive down to mobile widths. Home, Files, New chat, and mobile menu icons come from [Phosphor Icons](https://github.com/phosphor-icons/core) (MIT); the remaining SVG icons are local Figma exports.

The supplied historical charts give counts and hourly peaks for 20 dates, but no incident-level history. Historical list rows are generated examples for testing layout density and are labeled as such. Dates with no supplied data show **No data**, distinct from the illustrative zero-outage day. The data and layout decisions are described in [DESIGN.md](./DESIGN.md).
