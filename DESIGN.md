# Scalable outage browsing framework

## Data contract

Every selected day has one of three states: `known` with incident records, `known` with zero incidents, or `unavailable` when the prototype has no data. A day can also carry an aggregate count without real incident records. All views read the same selected day and filters.

The supplied charts report **outages open on a day**, not incidents that started that day. All 20 dates from the charts are available in the prototype. The busiest examples are 196 open on 2018-10-11 and 197 on 2018-10-12. The hourly chart peaks at 128 on 2018-10-11. Historical row details are absent from the charts, so rows generated for those dates are visibly labeled as illustrative density samples.

## Layout rules

- 0 incidents: a clear empty state, with the date still visible.
- 1–12 incidents: Cards by default; List and Board remain available.
- 13+ incidents: List by default. Its table header holds incident search, status filter, and Impact and Estimate sorting, with 25 rows per page. Estimate sorting is disabled for chart dates because they provide no incident estimates. Cards show 12 per page. Board caps visible cards per column and preserves the full counts in its header badges.
- Mobile: List rows collapse into two-line summaries; navigation remains available through the drawer.

## Time navigation

The date picker and adjacent previous/next buttons select any calendar day. Unknown dates say that data is unavailable; they never imply zero outages. Live and historical dates are labeled separately.

## Production path

Replace the in-memory day adapter with an API returning day metadata and paged incident records. Keep date, query, status, sort, and page in the request, while preserving the view components. Hour-level playback needs timestamped incident events and should be added only when those records exist.
