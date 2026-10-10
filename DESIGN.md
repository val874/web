# Scalable outage browsing framework

## Data contract

The selected range has `start` and `end` dates. Cards, List, and Board use the end date as their outage snapshot. Each snapshot has one of three states: `known` with incident records, `known` with zero incidents, or `unavailable` when the prototype has no data. A day can carry an aggregate count without real incident records. Storm reads the full range.

The supplied charts report **outages open on a day**, not incidents that started that day. The hourly CSV reports simultaneous outages within each hour, not daily incident totals or outage causes. The prototype maps representative densities to November 1–9, 2026, with November 9 as its baseline date. Example days include 0 (Nov 1), 2 (Nov 2), 18 (Nov 3), 46 (Nov 4), 76 (Nov 5), 122 (Nov 6), 196 (Nov 7), and 197 (Nov 8); the baseline has 8 active outages (Nov 9). The 196 and 197 examples correspond to 128 and 121 hourly simultaneous peaks in the source data. These are synthetic November scenarios, not observations on those dates. Generated incident rows illustrate density only; opening one explains the limitation.

## Layout rules

- 0 incidents: a clear empty state, with the date still visible.
- 1–12 incidents: Cards by default; List, Board, and Storm remain available.
- 13+ incidents: List by default. Its table header holds incident search, status filter, and Impact and Estimate sorting, with 25 rows per page. Estimate sorting is disabled for generated scenario rows because they provide no incident estimates. Cards show 12 per page. Board caps visible cards per column and preserves the full counts in its header badges.
- Board hides Checks when its count is zero. Cards open their outage detail without status-move controls.
- The compact top strip carries the Outage history title and day summary. The sidebar brand/collapse row aligns to its height. Mobile shows the title in the fixed app bar and the summary below it.
- The date controls and Cards/List/Board/Storm switch share a row when the content area has room, wrapping if the sidebar or window narrows it. On mobile, the date range fills the first row and the view switch fills the next.
- Mobile: List rows collapse into two-line summaries; navigation remains available through the drawer.

## Time navigation

A single range control opens a two-month calendar on wide screens and a one-month calendar on narrow screens. The first day selected is the start; the second completes the range. Previous/next shift both dates by one day. Month and year selectors make dates accessible without stepping through every month. Known dates show the count inside each cell and use progressively darker stone fills for 1–12, 13–49, 50–99, and 100+ outages; a zero cell is outlined, while unavailable dates are unfilled. The legend states those bins. Unknown end dates say that outage data is unavailable; they never imply zero outages. The first date selection uses the density-based default view; after someone chooses a view, it persists while browsing dates.

Storm is an illustrative path and feeder risk schematic with three playback stages. Its example outage counts are adapted from the supplied charts and hourly CSV. A production version needs geocoded feeder assets, weather observations or forecasts, timestamped storm tracks, and a risk model before it can show measured or predicted feeder exposure.

## Estimate and messaging scope

Each ETR has a `predicted`, `confirmed`, or `unavailable` status in the prototype. The statuses are demonstration metadata, because the supplied source does not verify ETR confidence. Opening an outage keeps the desktop sidebar independent. The top bar centers the outage name and shows Outage details; Chat appears only after a message exists for that outage. Entering a chat collapses the left navigation until the user opens it, and the chat appears in Recent. The compact chat summary card holds the outage status, affected meters, and ETR. Its See details action switches tabs without an overlay. The detail page's internal conversation is separate from the private outage chat; both are keyed by outage ID, while the general dashboard chat is separate. Sharing a chat message to the internal conversation requires an explicit action.

## Account and roles

Demo sign in, role selection, and workspace setup are separate full-screen onboarding steps outside the workspace shell. Sign in asks for email and password, but accepts any nonempty values and does not store them. Role selection shows concise role descriptions without a permissions table. The setup screen confirms the selected role before **Enter workspace**. The sidebar entry reads simply **Account**; its page shows the current role and provides Change role and Sign out. Sign out clears the demo role and returns to Sign in. The completed demo session and selected role are stored in browser local storage, without email, passwords, or server authentication. Role permissions are proposed only, not enforced authorization. Dispatch can post internal messages and approve member notifications; Field operations can report observations and post internal messages; Customer support can draft member updates from approved information; Operations leadership can create reports. Field observations are initially assigned only to Field operations and can be revised when the team settles the policy.

## Production path

Replace the in-memory day adapter with an API returning range metadata, paged incident records, and ETR source/confidence. Keep range, query, status, sort, and page in the request. Add weather and feeder geometry feeds for the Storm view. Hour-level playback needs timestamped incident and weather events and should be added only when those records exist.
