# Outage Intelligence prototype

A responsive, dependency-free prototype of the [Accio Figma section](https://www.figma.com/design/8hjPsx1HuSDRC8nRv0ELmH/Accio-components?node-id=102-4439). Incident information is sample data; no live outage feed or message delivery is connected.

## Run locally

```sh
python3 -m http.server 8080
```

Open <http://localhost:8080>. The app can also be opened directly as `index.html`.

## Prototype interactions

- Select an incident card or row to open its conversation.
- Switch between Cards, List, Board, and Storm from the toolbar. A chosen view persists while browsing dates.
- Open the single date range control and select a start and end day in its calendar. Use the arrows beside it to move the whole range one day at a time. Cards, List, and Board show the snapshot at the range end. The calendar shows counts and a stone heat scale for known example dates; blank dates mean no data, while an outlined white cell with `0` means no outages. The prototype is anchored on November 9, 2026, with quiet, empty, medium, and busy examples on the preceding days.
- On busy days, List opens by default and supports search, status filtering, and Impact and Estimate sorting in the table header, with 25-row pages. Estimate sorting is available when the selected rows have times. Cards paginate at 12; Board caps visible cards while keeping full column counts.
- Board groups incidents into **Queued**, **In progress**, and **Checks**. The Checks column is hidden when empty. Waiting for parts is Queued.
- Storm shows an interactive, schematic weather path and feeder risk across the selected range. This is illustrative, not measured weather or a forecast. Example outage counts are shown alongside it where available.
- A signed-out visitor sees a full-screen Sign in page with email and password inputs. Any nonempty values continue to a separate Choose your role page for Dispatch, Field operations, Customer support, or Operations leadership. A short setup screen follows role selection, then **Enter workspace** opens Home. The bottom sidebar item is simply **Account**; its page shows the chosen role, Change role, and Sign out. Signing out returns to Sign in. Credentials are not checked or stored; only the completed demo session and role are saved locally. These screens do not authenticate users or enforce access.
- Home opens the outage dashboard. Recent chats appear as a simple text list; New chat opens a general prompt. On mobile, the menu button opens the navigation drawer.
- Opening an outage keeps the left sidebar independent. The top bar centers the outage name and shows Outage details; a Chat tab appears after a message is sent for that outage. Entering an outage chat collapses the left navigation, which can be reopened with its expand control. The chat appears in Recent with its outage name and first prompt. Chat messages use compact bubbles with sender and time beneath each message. A compact summary card at the top right of Chat shows outage status, affected meters, and ETR; **See details** switches to the details tab without opening an overlay. Chat messages enter the internal conversation only when **Add to internal conversation** is selected. The dashboard prompt creates a separate general chat draft. Nothing is sent externally.
- ETR labels distinguish predicted, confirmed, and unavailable examples. These classifications are prototype data, not verified operational estimates.

The interface uses a rounded stone theme with bundled Inter typography. It remains responsive down to mobile widths. Home, Files, New chat, and mobile menu icons come from [Phosphor Icons](https://github.com/phosphor-icons/core) (MIT); the remaining SVG icons are local Figma exports.

The supplied historical charts and hourly CSV inform the range of example counts and simultaneous hourly peaks. They do not describe November 2026 outages or give incident-level history. Rows for busy example days are generated for testing layout density; opening one explains that limitation. Dates outside the examples show **No data**, distinct from the illustrative zero-outage day. The data and layout decisions are described in [DESIGN.md](./DESIGN.md).
