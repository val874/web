const A = (name) => `./assets/${name}.svg`;
const icon = (name, cls = '') => `<img class="icon ${cls}" src="${A(name)}" alt="" />`;
const productName = 'Outage Intelligence';

const incidents = [
  { id: 'tree', title: 'Tree on line', status: 'Awaiting replacement part from Truck 357', mobileStatus: 'Awaiting replacement part', workflow: 'queued', meters: 850, etr: '10:40', etrType: 'predicted', priority: true, phases: [['Travel ✓', 19, true], ['Parts', 33], ['Repair', 38], ['Checks', 10]], current: 19 },
  { id: 'wire', title: 'Wire across driveway', status: 'Traveling to secure hazard; repair time unresolved', mobileStatus: 'Crew traveling to secure hazard', workflow: 'in_progress', meters: 12, etr: 'Unknown', priority: true, phases: [['Travel', 15], ['Remaining time unresolved', 85, false, true]], current: 0 },
  { id: 'unknown', title: 'Cause not yet known', status: 'Searching for fault; estimate withheld', mobileStatus: 'Searching for fault', workflow: 'in_progress', meters: 420, etr: 'Unknown', phases: [['Travel ✓', 15, true], ['Remaining time unresolved', 85, false, true]], current: 15 },
  { id: 'pole', title: 'Broken pole', status: 'Traveling · pole repair baseline 2–3h', mobileStatus: 'Crew traveling', workflow: 'in_progress', meters: 260, etr: '11:55–12:55', etrType: 'predicted', phases: [['Travel', 14], ['Repair', 78], ['Checks', 8]], current: 0 },
  { id: 'lightning', title: 'Lightning damage', status: 'Queued until 10:40; not yet traveling', mobileStatus: 'Crew queued until 10:40', workflow: 'queued', meters: 118, etr: '11:30–11:40', etrType: 'predicted', phases: [['Queue', 59], ['Travel', 14], ['Repair', 18], ['Checks', 9]], current: 0 },
  { id: 'conductor', title: 'Conductor damage', status: 'Splicing line · 45–55m repair remaining', mobileStatus: 'Line repair underway', workflow: 'in_progress', meters: 96, etr: '10:20', etrType: 'confirmed', phases: [['Travel ✓', 20, true], ['Repair', 68], ['Checks', 12]], current: 20 },
  { id: 'squirrel', title: 'Squirrel contact', status: 'Traveling · repair baseline 20–35m', mobileStatus: 'Crew traveling', workflow: 'in_progress', meters: 64, etr: '10:00–10:15', etrType: 'predicted', phases: [['Travel', 28], ['Repair', 53], ['Checks', 19]], current: 0 },
  { id: 'insulator', title: 'Damaged insulator', status: 'Repair reported complete; checks underway', mobileStatus: 'Repair complete · checks underway', workflow: 'checks', meters: 32, etr: '09:25', etrType: 'confirmed', phases: [['Travel ✓', 27, true], ['Repair ✓', 54, true], ['Checks', 19]], current: 81 },
];

const currentDate = '2026-11-09';
// Nearby dates are prototype scenarios. Their densities are adapted from the supplied charts and hourly CSV.
const scenarioCounts = {
  '2026-11-01': 0, '2026-11-02': 2, '2026-11-03': 18,
  '2026-11-04': 46, '2026-11-05': 76, '2026-11-06': 122,
  '2026-11-07': 196, '2026-11-08': 197,
};
const hourlyPeaks = {
  '2026-11-03': 12, '2026-11-04': 26, '2026-11-05': 44,
  '2026-11-06': 42, '2026-11-07': 128, '2026-11-08': 121,
};
const scenarioCache = new Map();
const dayInfo = (date) => date === currentDate ? { kind: 'current', count: incidents.length }
  : Object.hasOwn(scenarioCounts, date) ? { kind: 'scenario', count: scenarioCounts[date] }
  : { kind: 'unavailable', count: null };
function dayIncidents() {
  const { kind, count } = dayInfo(state.day);
  if (kind === 'current') return incidents;
  if (kind !== 'scenario') return [];
  if (!scenarioCache.has(state.day)) scenarioCache.set(state.day, Array.from({ length: count }, (_, index) => {
    const template = incidents[index % incidents.length];
    return { ...template, id: `scenario-${state.day}-${index}`, title: `Outage ${String(index + 1).padStart(3, '0')} · ${template.title}`, meters: (index * 37 % 870) + 8, etr: '—', etrType: 'unavailable', demo: true };
  }));
  return scenarioCache.get(state.day);
}
const shiftDate = (date, amount) => { const value = new Date(`${date}T12:00:00Z`); value.setUTCDate(value.getUTCDate() + amount); return value.toISOString().slice(0, 10); };

const workflowColumns = [
  { id: 'queued', label: 'Queued' },
  { id: 'in_progress', label: 'In progress' },
  { id: 'checks', label: 'Checks' },
];

const messages = [
  { time: '8:50', source: 'Field crew · Original', body: '“Tree leaning on the line.”', note: 'Crew arrival report · 8:50', quote: true },
  { time: '8:51', source: 'Field operations · Summary', body: 'Tree discovered. Removal and inspection expected; ETR 9:55.', note: 'Based on field crew report · 8:50 ↑' },
  { time: '8:52', source: 'Dispatch · Internal', body: 'Keep Matheson Gas informed of the 9:55 estimate.' },
  { time: '9:10', source: 'Field crew · Original', body: '“Need to replace a broken insulator on pole number 1840-31-0008, need to get part from truck 357.”', quote: true },
  { time: '9:13', source: 'Field operations · Summary', body: 'Repair scope expanded. Part located on Truck 357; ETR revised to 10:40.', note: 'Based on original field report · 9:10 ↑' },
];

function readDemoAccount() {
  try { return JSON.parse(window.localStorage.getItem('outage-intelligence-demo-account') || '{}'); }
  catch { return {}; }
}
const savedAccount = readDemoAccount();
const state = { page: savedAccount.signedIn === true ? (savedAccount.role ? 'home' : 'onboarding') : 'signin', rangeStart: currentDate, day: currentDate, view: 'cards', viewOverride: false, calendarOpen: false, calendarMonth: currentDate.slice(0, 7), calendarStart: null, stormStep: 0, pageIndex: 0, query: '', statusFilter: 'all', sort: 'impact', selected: 'tree', sidebar: true, mobileNav: false, panel: false, tab: 'internal', signedIn: savedAccount.signedIn === true, role: savedAccount.role || null, outageDrafts: {}, outageChats: {}, chatDrafts: [], expanded: new Set(), toast: '' };
function saveDemoAccount() {
  try { window.localStorage.setItem('outage-intelligence-demo-account', JSON.stringify({ signedIn: state.signedIn, role: state.role })); }
  catch { /* The prototype still works when local storage is unavailable. */ }
}
const roles = [
  { id: 'dispatch', name: 'Dispatch', summary: 'Coordinate restoration and control outbound updates.', capabilities: ['Post internal messages', 'Approve member notifications', 'View outage history'] },
  { id: 'field', name: 'Field operations', summary: 'Report what crews observe and how repairs are progressing.', capabilities: ['Report field observations', 'Post internal messages', 'View outage history'] },
  { id: 'support', name: 'Customer support', summary: 'Answer member questions using approved outage information.', capabilities: ['Draft member updates', 'View approved notifications', 'View outage history'] },
  { id: 'leadership', name: 'Operations leadership', summary: 'Review the system picture and prepare operational reports.', capabilities: ['Create reports', 'View outage history', 'View approved notifications'] },
];
const recent = [
  ['Heritage outage', 'tree'], ['Why did the ETR change?', 'tree'],
  ['Tree-related outage history', 'tree'], ['Crew availability', 'tree'],
  ["Last week's restorations", 'tree'],
];
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const selected = () => incidents.find((item) => item.id === state.selected) || incidents[0];
function selectOutage(id) {
  if (!incidents.some((item) => item.id === id)) return;
  state.selected = id;
}
const workflowFor = (item) => item.workflow;
const workflowLabel = (id) => workflowColumns.find((column) => column.id === id)?.label || id;
const statusFor = (item, mobile = false) => mobile ? item.mobileStatus : item.status;
const etrText = (item) => item.etr === '—' || item.etr === 'Unknown' ? 'ETR unavailable' : `${item.etrType === 'confirmed' ? 'Confirmed' : 'Predicted'} ETR ${item.etr}`;
function validDate(date) { return /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(new Date(`${date}T12:00:00Z`).getTime()); }
function setRange(start, end) {
  if (!validDate(start) || !validDate(end) || start > end) return;
  state.rangeStart = start;
  state.day = end;
  state.stormStep = 0;
  if (!state.viewOverride) state.view = dayInfo(end).count > 12 ? 'list' : 'cards';
  state.pageIndex = 0;
  state.query = '';
  state.statusFilter = 'all';
  state.page = 'home';
  state.calendarOpen = false;
  state.calendarStart = null;
  render();
}
function shiftMonth(month, amount) {
  const date = new Date(`${month}-01T12:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() + amount);
  return date.toISOString().slice(0, 7);
}
function calendarMonth(month, second = false) {
  const first = new Date(`${month}-01T12:00:00Z`);
  const year = first.getUTCFullYear();
  const number = first.getUTCMonth();
  const count = new Date(Date.UTC(year, number + 1, 0)).getUTCDate();
  const offset = first.getUTCDay();
  const title = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(first);
  const start = state.calendarStart || state.rangeStart;
  const end = state.calendarStart ? null : state.day;
  const days = Array.from({ length: offset }, () => '<span class="calendar-blank"></span>').join('') + Array.from({ length: count }, (_, i) => {
    const date = `${month}-${String(i + 1).padStart(2, '0')}`;
    const edge = date === start || date === end;
    const between = end && date > start && date < end;
    const info = dayInfo(date);
    const heat = info.count === null ? 'unknown' : info.count === 0 ? '0' : info.count <= 12 ? '1' : info.count <= 49 ? '2' : info.count <= 99 ? '3' : '4';
    const countLabel = info.count === null ? 'no data' : info.count === 0 ? 'no outages' : `${info.count} ${info.kind === 'current' ? 'active outages' : 'outages open'}`;
    const peakLabel = hourlyPeaks[date] ? `; example hourly peak ${hourlyPeaks[date]}` : '';
    return `<button type="button" class="calendar-day heat-${heat} ${edge ? 'range-edge' : ''} ${between ? 'in-range' : ''}" data-calendar-date="${date}" aria-label="${formatDate(date)}: ${countLabel}${peakLabel}" title="${formatDate(date)} · ${countLabel}${peakLabel}" aria-pressed="${edge ? 'true' : 'false'}"><span>${i + 1}</span>${info.count !== null ? `<small>${info.count}</small>` : ''}</button>`;
  }).join('');
  return `<div class="calendar-month ${second ? 'second-month' : ''}"><h3>${title}</h3><div class="calendar-weekdays">${['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((day) => `<span>${day}</span>`).join('')}</div><div class="calendar-days">${days}</div></div>`;
}
function rangeCalendar() {
  if (!state.calendarOpen) return '';
  const visibleYear = Number(state.calendarMonth.slice(0, 4));
  const visibleMonth = Number(state.calendarMonth.slice(5));
  const monthOptions = Array.from({ length: 12 }, (_, index) => `<option value="${String(index + 1).padStart(2, '0')}" ${index + 1 === visibleMonth ? 'selected' : ''}>${new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(2020, index, 1)))}</option>`).join('');
  const yearOptions = Array.from({ length: 3 }, (_, index) => Number(currentDate.slice(0, 4)) - 1 + index).map((year) => `<option value="${year}" ${year === visibleYear ? 'selected' : ''}>${year}</option>`).join('');
  return `<div class="range-popover" role="dialog" aria-label="Select date range"><div class="range-popover-header"><div class="calendar-jump"><select id="calendar-month-select" aria-label="Calendar month">${monthOptions}</select><select id="calendar-year-select" aria-label="Calendar year">${yearOptions}</select></div><div class="calendar-nav"><button type="button" data-calendar-month="-1" aria-label="Previous month">←</button><button type="button" data-calendar-month="1" aria-label="Next month">→</button></div></div><p class="calendar-hint">${state.calendarStart ? `${formatDate(state.calendarStart)} · select an end date` : 'Choose a start and end date'}</p><div class="calendar-months">${calendarMonth(state.calendarMonth)}${calendarMonth(shiftMonth(state.calendarMonth, 1), true)}</div><div class="calendar-heat-legend" aria-label="Outages open on a day">${[['unknown', 'No data'], ['0', '0'], ['1', '1–12'], ['2', '13–49'], ['3', '50–99'], ['4', '100+']].map(([level, label]) => `<span><i class="heat-${level}"></i>${label}</span>`).join('')}</div><div class="range-popover-footer"><span>${state.calendarStart ? 'Select the end date, or use one day.' : formatRange()}</span><div><button type="button" data-action="calendar-cancel">Cancel</button>${state.calendarStart ? '<button type="button" class="calendar-apply" data-action="calendar-single">Use one day</button>' : ''}</div></div></div>`;
}

function sidebar() {
  const mobile = window.matchMedia('(max-width:700px)').matches;
  const collapsed = !state.sidebar && !mobile;
  const outageRecents = incidents.filter((item) => state.outageChats[item.id]?.length).map((item) => {
    const firstMessage = state.outageChats[item.id][0].body;
    const label = `${item.title} · ${firstMessage.length > 34 ? `${firstMessage.slice(0, 34).trimEnd()}…` : firstMessage}`;
    return `<button class="nav-item chat-link ${state.page === 'outage-chat' && state.selected === item.id ? 'active' : ''}" data-chat-incident="${item.id}" title="${escapeHtml(label)}" aria-label="Open chat: ${escapeHtml(label)}"><span>${escapeHtml(label)}</span></button>`;
  }).join('');
  return `<aside class="sidebar ${collapsed ? 'collapsed' : ''} ${state.mobileNav ? 'mobile-open' : ''}" id="app-sidebar">
    <div class="brand-row">${collapsed ? '' : `<strong>${productName}</strong>`}<button class="icon-button collapse-button" data-action="${mobile ? 'mobile-nav' : 'sidebar'}" aria-label="${mobile ? 'Close navigation' : `${collapsed ? 'Expand' : 'Collapse'} sidebar`}">${icon(mobile ? 'ph-x' : collapsed ? 'panel-left-open' : 'panel-left-close')}</button></div>
    <nav class="nav-primary" aria-label="Main navigation">
      <button class="nav-item ${state.page === 'home' ? 'active' : ''}" data-page="home" title="Home">${icon('ph-house')}<span>Home</span></button>
      <button class="nav-item ${state.page === 'files' ? 'active' : ''}" data-page="files" title="Files">${icon('ph-folder')}<span>Files</span></button>
      <button class="nav-item new-chat ${state.page === 'new-chat' ? 'active' : ''}" data-action="new-chat" title="New chat">${icon('ph-note-pencil')}<span>New chat</span></button>
      <div class="chat-section"><h2>Recent</h2><div class="recent">${outageRecents}${recent.map(([label, id]) => `<button class="nav-item chat-link" data-incident="${id}" title="${escapeHtml(label)}"><span>${escapeHtml(label)}</span></button>`).join('')}</div></div>
    </nav>
    <div class="nav-bottom"><button class="nav-item ${state.page === 'account' ? 'active' : ''}" data-page="account" title="Account" aria-label="Account">${icon('account')}<span>Account</span></button></div>
  </aside>`;
}

function journey(item, compact = false) {
  return `<div class="journey ${compact ? 'journey-compact' : ''}"><div class="phase-bar">${item.phases.map(([label, width, done, unresolved]) => `<span class="phase ${done ? 'done' : ''} ${unresolved ? 'unresolved' : ''}" style="flex:${width}" title="${escapeHtml(label)}"></span>`).join('')}<span class="current" style="left:${item.current}%"></span></div><div class="phase-labels">${item.phases.map(([label]) => `<span>${escapeHtml(label)}</span>`).join('')}</div></div>`;
}

function card(item, index) {
  return `<button class="incident-card ${item.priority ? 'priority' : ''} ${index === 0 ? 'featured' : ''}" ${item.demo ? 'data-action="demo-record"' : `data-incident="${item.id}"`} aria-label="${item.demo ? 'Sample' : 'Open'} ${item.title} incident">
    <div class="card-top"><h2>${item.title}</h2><p class="desktop-status">${statusFor(item)}</p><p class="mobile-status">${statusFor(item, true)}</p></div>
    <div class="card-bottom"><div class="card-facts"><strong>${item.meters} meters</strong><span class="etr-label ${item.etrType || 'unavailable'}">${etrText(item)}</span></div>${journey(item)}</div>
  </button>`;
}

function composer() {
  const outage = state.page === 'detail' || state.page === 'outage-chat';
  const placeholder = outage ? `Ask about ${selected().title}…` : 'Ask about outages…';
  const scope = outage ? `Outage chat · separate from the internal conversation` : 'General workspace chat · draft only';
  return `<form class="composer" id="composer"><div class="composer-box"><input id="message-input" name="message" type="text" autocomplete="off" aria-label="${outage ? 'Ask about this outage' : 'Ask about outages'}" placeholder="${escapeHtml(placeholder)}" /><button type="button" class="voice-button" data-action="voice">${icon('mic')}<span>Use voice</span></button><button type="submit" class="send-button">Send ↑</button></div><small>${escapeHtml(scope)}</small></form>`;
}

const formatDate = (date) => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`));
const formatRange = () => state.rangeStart === state.day ? formatDate(state.day) : `${formatDate(state.rangeStart)} – ${formatDate(state.day)}`;
const formatRangeLabel = () => {
  const start = state.rangeStart;
  const end = state.day;
  if (start === end) return formatDate(end);
  if (start.slice(0, 7) === end.slice(0, 7)) return `${formatDate(start).replace(/, \d{4}$/, '')}–${Number(end.slice(8))}, ${end.slice(0, 4)}`;
  if (start.slice(0, 4) === end.slice(0, 4)) return `${formatDate(start).replace(/, \d{4}$/, '')} – ${formatDate(end)}`;
  return formatRange();
};
function header(forceHistory = false, withBack = false) {
  if (forceHistory && (state.page === 'detail' || state.page === 'outage-chat')) {
    const item = selected();
    const hasChat = (state.outageChats[item.id] || []).length > 0;
    return `<header class="page-header outage-page-header"><button type="button" class="header-back" data-page="home" aria-label="Back to outages">←</button><span class="outage-header-title" title="${escapeHtml(item.title)}">${escapeHtml(item.title)}</span><nav class="outage-page-tabs" aria-label="Outage views">${hasChat ? `<button type="button" data-page="outage-chat" class="${state.page === 'outage-chat' ? 'active' : ''}" aria-current="${state.page === 'outage-chat' ? 'page' : 'false'}">Chat</button>` : ''}<button type="button" data-page="detail" class="${state.page === 'detail' ? 'active' : ''}" aria-current="${state.page === 'detail' ? 'page' : 'false'}">Outage details</button></nav></header>`;
  }
  if (state.view === 'weather' && !forceHistory) return `<header class="page-header"><h1>Storm visibility</h1><p class="impact-summary">Illustrative path · ${formatRange()}</p></header>`;
  const day = dayInfo(state.day);
  const meters = incidents.reduce((total, item) => total + item.meters, 0).toLocaleString();
  const summary = day.kind === 'current' ? `${day.count} active · ${meters} meters affected` : day.kind === 'scenario' ? `${day.count} outage${day.count === 1 ? '' : 's'}${hourlyPeaks[state.day] ? ` · Hourly peak ${hourlyPeaks[state.day]}` : ''}` : 'No data for this date';
  return `<header class="page-header">${withBack ? '<button type="button" class="header-back" data-page="home" aria-label="Back to outage history">←</button>' : ''}<h1>Outage history</h1><p class="impact-summary">${formatRangeLabel()} · ${state.rangeStart !== state.day ? 'At range end · ' : ''}${summary}</p></header>`;
}

function dateBar() {
  return `<div class="date-bar"><div class="date-controls" role="group" aria-label="Browse date range"><button data-date-offset="-1" aria-label="Previous date range">←</button><div class="range-picker-wrap"><button type="button" class="range-trigger" data-action="calendar-toggle" aria-label="Select date range: ${formatRange()}" aria-expanded="${state.calendarOpen}" aria-controls="range-calendar"><span class="range-icon">▦</span><span>${formatRangeLabel()}</span><span class="range-chevron">⌄</span></button><div id="range-calendar">${rangeCalendar()}</div></div><button data-date-offset="1" aria-label="Next date range">→</button></div><div class="view-switch" role="group" aria-label="Layout"><button data-view="cards" class="${state.view === 'cards' ? 'on' : ''}" aria-pressed="${state.view === 'cards'}">Cards</button><button data-view="list" class="${state.view === 'list' ? 'on' : ''}" aria-pressed="${state.view === 'list'}">List</button><button data-view="kanban" class="${state.view === 'kanban' ? 'on' : ''}" aria-pressed="${state.view === 'kanban'}">Board</button><button data-view="weather" class="${state.view === 'weather' ? 'on' : ''}" aria-pressed="${state.view === 'weather'}">Storm</button></div></div>`;
}

const pageSize = (view) => view === 'list' ? 25 : 12;
function pager(total, size) {
  const pages = Math.ceil(total / size);
  if (pages < 2) return '';
  const page = Math.min(state.pageIndex, pages - 1);
  return `<div class="result-pager"><span>Showing ${page * size + 1}–${Math.min((page + 1) * size, total)} of ${total}</span><div><button data-page-step="-1" ${page === 0 ? 'disabled' : ''}>Previous</button><span>Page ${page + 1} of ${pages}</span><button data-page-step="1" ${page >= pages - 1 ? 'disabled' : ''}>Next</button></div></div>`;
}
function filteredIncidents() {
  const query = state.query.toLowerCase().trim();
  return dayIncidents().filter((item) => (state.statusFilter === 'all' || workflowFor(item) === state.statusFilter) && (!query || `${item.title} ${item.status}`.toLowerCase().includes(query)))
    .sort((a, b) => {
      if (state.sort === 'name') return a.title.localeCompare(b.title);
      if (state.sort === 'low-impact') return a.meters - b.meters;
      if (state.sort === 'estimate' || state.sort === 'late-estimate') {
        const aTime = estimateMinutes(a.etr);
        const bTime = estimateMinutes(b.etr);
        if (aTime === null) return bTime === null ? b.meters - a.meters : 1;
        if (bTime === null) return -1;
        return (state.sort === 'estimate' ? aTime - bTime : bTime - aTime) || b.meters - a.meters;
      }
      return b.meters - a.meters;
    });
}
function estimateMinutes(etr) {
  const match = etr.match(/\b(\d{1,2}):(\d{2})\b/);
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
}
function list() {
  const items = filteredIncidents();
  const size = pageSize('list');
  const page = Math.min(state.pageIndex, Math.max(0, Math.ceil(items.length / size) - 1));
  const row = (item) => `<button class="outage-row" ${item.demo ? 'data-action="demo-record"' : `data-incident="${item.id}"`}><span class="row-title"><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(statusFor(item))}</small></span><span class="row-status">${workflowLabel(workflowFor(item))}</span><strong class="row-impact">${item.meters.toLocaleString()} <small>meters</small></strong><span class="row-etr">${etrText(item)}</span></button>`;
  const hasEstimates = items.some((item) => estimateMinutes(item.etr) !== null);
  const impactAscending = state.sort === 'low-impact';
  const estimateDescending = state.sort === 'late-estimate';
  return `<div class="outage-list"><div class="outage-list-head">
    <div class="column-incident"><button data-sort="name" class="column-heading ${state.sort === 'name' ? 'selected' : ''}" aria-label="Sort incidents by name">Incident ${state.sort === 'name' ? '↑' : ''}</button><input id="outage-search" type="search" aria-label="Search incidents" placeholder="Search incidents" value="${escapeHtml(state.query)}" /></div>
    <label class="column-status"><span>Status</span><select id="status-filter" aria-label="Filter by status"><option value="all">All statuses</option>${workflowColumns.map((column) => `<option value="${column.id}" ${state.statusFilter === column.id ? 'selected' : ''}>${column.label}</option>`).join('')}</select></label>
    <div class="column-sort"><span>Impact</span><button data-sort="impact" class="${state.sort === 'impact' || impactAscending ? 'selected' : ''}" aria-label="Sort by impact, ${impactAscending ? 'low to high' : 'high to low'}">${impactAscending ? 'Low ↑' : 'High ↓'}</button></div>
    <div class="column-sort"><span>Estimate</span><button data-sort="estimate" class="${state.sort === 'estimate' || estimateDescending ? 'selected' : ''}" aria-label="Sort by estimate, ${estimateDescending ? 'latest first' : 'soonest first'}" ${hasEstimates ? '' : 'disabled title="No estimates for this day"'}>${hasEstimates ? (estimateDescending ? 'Latest ↓' : 'Soonest ↑') : 'No time'}</button></div>
  </div>${items.length ? items.slice(page * size, (page + 1) * size).map(row).join('') : '<div class="list-no-match">No outages match these filters.</div>'}</div>${pager(items.length, size)}`;
}

function kanban() {
  const allItems = dayIncidents();
  const visibleColumns = workflowColumns.filter((column) => column.id !== 'checks' || allItems.some((item) => workflowFor(item) === 'checks'));
  return `<div class="kanban-board ${visibleColumns.length === 2 ? 'two-columns' : ''}" aria-label="Outages by status">${visibleColumns.map((column) => {
    const items = allItems.filter((item) => workflowFor(item) === column.id);
    return `<section class="kanban-column" data-workflow="${column.id}" aria-label="${column.label}, ${items.length} incidents">
      <div class="kanban-column-header"><h2>${column.label}</h2><span class="column-count">${items.length}</span></div>
      <div class="kanban-stack">${items.length ? items.slice(0, 8).map((item) => `<article class="kanban-card ${item.priority ? 'priority' : ''}"><button class="kanban-open" ${item.demo ? 'data-action="demo-record"' : `data-incident="${item.id}"`} aria-label="${item.demo ? 'Sample' : 'Open'} ${item.title} incident"><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(statusFor(item))}</p><div class="kanban-facts"><strong>${item.meters} meters</strong><span>${etrText(item)}</span></div></button></article>`).join('') : '<p class="column-empty">No outages in this status</p>'}${items.length > 8 ? `<p class="column-overflow">+${items.length - 8} more in ${column.label}</p>` : ''}</div>
    </section>`;
  }).join('')}</div>`;
}

function storm() {
  const phases = [
    { label: 'Approaching', detail: 'Weather enters the western edge of the territory.', band: 112, risks: ['High', 'Watch', 'Low'] },
    { label: 'Crossing', detail: 'The heaviest band crosses the central feeders.', band: 300, risks: ['Watch', 'High', 'Watch'] },
    { label: 'Clearing', detail: 'The band moves east; southern feeders remain exposed.', band: 488, risks: ['Low', 'Watch', 'High'] },
  ];
  const phase = phases[state.stormStep];
  const feeders = [
    { name: 'North feeder', area: 'Northern corridor', x: 162, y: 92 },
    { name: 'Central feeder', area: 'Central corridor', x: 320, y: 170 },
    { name: 'South feeder', area: 'Southern corridor', x: 480, y: 246 },
  ];
  const rangeLabel = formatRange();
  const period = state.rangeStart > currentDate ? 'Forward scenario' : 'Historical replay';
  const chartDates = Object.keys(scenarioCounts).filter((date) => date >= state.rangeStart && date <= state.day).sort().slice(0, 7);
  return `<section class="storm-view" aria-label="Storm path and feeder risk">
    <div class="storm-heading"><div><span class="storm-eyebrow">${period} · illustrative</span><h2>Storm path and feeder risk</h2><p>Explore how a weather band could move across the territory during ${rangeLabel}.</p></div><span class="storm-step">${phase.label}</span></div>
    <div class="storm-layout"><div class="storm-map"><div class="storm-map-title"><strong>Territory overview</strong><small>Schematic positions</small></div><svg viewBox="0 0 640 330" role="img" aria-label="Illustrative storm moving west to east across three feeders"><defs><linearGradient id="storm-band"><stop stop-color="#a8a29e" stop-opacity="0"/><stop offset=".5" stop-color="#78716c" stop-opacity=".28"/><stop offset="1" stop-color="#a8a29e" stop-opacity="0"/></linearGradient></defs><rect x="18" y="18" width="604" height="294" rx="20" fill="#fafaf9" stroke="#e7e5e4"/><path d="M80 250 C180 220 180 112 285 104 S460 145 555 68" fill="none" stroke="#d6d3d1" stroke-width="24" stroke-linecap="round"/><path d="M70 246 C178 215 184 108 286 102 S462 146 566 70" fill="none" stroke="#78716c" stroke-width="2" stroke-dasharray="7 7"/><ellipse cx="${phase.band}" cy="165" rx="112" ry="178" fill="url(#storm-band)"/><path d="M60 170 H580" stroke="#a8a29e" stroke-width="2" stroke-dasharray="5 8"/><path d="M568 163 l12 7 -12 7" fill="none" stroke="#78716c" stroke-width="2"/>${feeders.map((feeder, index) => `<g><circle cx="${feeder.x}" cy="${feeder.y}" r="19" fill="#fff" stroke="${phase.risks[index] === 'High' ? '#44403c' : '#a8a29e'}" stroke-width="3"/><circle cx="${feeder.x}" cy="${feeder.y}" r="5" fill="#44403c"/><text x="${feeder.x}" y="${feeder.y - 28}" text-anchor="middle" font-size="14" font-family="Inter, sans-serif" fill="#44403c">${feeder.name}</text></g>`).join('')}<text x="36" y="295" font-size="13" font-family="Inter, sans-serif" fill="#78716c">West</text><text x="565" y="295" font-size="13" font-family="Inter, sans-serif" fill="#78716c">East</text></svg><div class="storm-legend"><span><i class="storm-key-band"></i> Weather band</span><span><i class="storm-key-line"></i> Path</span><span><i class="storm-key-dot"></i> Feeder</span></div></div>
    <div class="storm-risk"><h3>Feeders at risk</h3><p>${phase.detail}</p>${feeders.map((feeder, index) => `<div class="feeder-risk"><div><strong>${feeder.name}</strong><small>${feeder.area}</small></div><span class="risk-level risk-${phase.risks[index].toLowerCase()}">${phase.risks[index]}</span></div>`).join('')}</div></div>
    <div class="storm-timeline"><div><strong>Weather movement</strong><span>${phase.label} · stage ${state.stormStep + 1} of 3</span></div><input id="storm-progress" type="range" min="0" max="2" step="1" value="${state.stormStep}" aria-label="Storm movement stage"/><div class="storm-stage-labels"><span>Approaching</span><span>Crossing</span><span>Clearing</span></div></div>
    ${chartDates.length ? `<div class="storm-chart"><strong>Outages in selected example dates</strong><div>${chartDates.map((date) => `<span><b>${date}</b><em>${scenarioCounts[date]}</em></span>`).join('')}</div></div>` : ''}
    <p class="storm-disclaimer">Illustrative storm path, feeder risk, and outage counts. No measured weather, forecast, or feeder geography is connected. Example densities are adapted from the supplied charts and hourly CSV.</p>
  </section>`;
}

function cards() {
  const items = dayIncidents();
  const size = pageSize('cards');
  const page = Math.min(state.pageIndex, Math.max(0, Math.ceil(items.length / size) - 1));
  return `<div class="incident-grid">${items.slice(page * size, (page + 1) * size).map(card).join('')}</div>${pager(items.length, size)}`;
}
function outages() {
  const info = dayInfo(state.day);
  const empty = info.kind === 'unavailable' ? '<div class="day-empty"><h2>No data for this date</h2><p>Choose another date in the calendar.</p></div>' : '<div class="day-empty"><h2>No outages on this day</h2><p>Use the date controls to browse another day.</p></div>';
  const content = state.view === 'weather' ? storm() : info.count === null || info.count === 0 ? empty : state.view === 'cards' ? cards() : state.view === 'list' ? list() : kanban();
  return `<main class="main-content home-main">${header()}${dateBar()}<div class="main-scroll ${state.view === 'kanban' ? 'board-scroll' : ''}">${content}</div>${composer()}</main>`;
}

function newChat() {
  const drafts = state.chatDrafts.map((message) => `<article class="workspace-message"><strong>You · Draft</strong><p>${escapeHtml(message.body)}</p></article>`).join('');
  return `<main class="main-content empty-main"><div class="empty-message"><h1>Start a new chat</h1><p>Ask across outages, crews, or restoration.</p>${drafts}</div>${composer()}</main>`;
}

function messagesMarkup(inPanel = false) {
  const item = selected();
  const scoped = [...(item.id === 'tree' ? messages : []), ...(state.outageDrafts[item.id] || [])];
  const list = scoped.length ? scoped.map((message) => `<article class="message ${message.quote ? 'quote' : ''}"><time>${message.time}</time><div class="message-body"><div class="message-source">${escapeHtml(message.source)}</div><p>${escapeHtml(message.body)}</p>${message.note ? `<small>${escapeHtml(message.note)}</small>` : ''}</div></article>`).join('') : '<div class="member-empty">No messages for this outage yet.</div>';
  return `<div class="conversation-tabs"><button class="${state.tab === 'internal' ? 'selected' : ''}" data-tab="internal">Internal conversation</button><button class="${state.tab === 'member' ? 'selected' : ''}" data-tab="member">Member messages ${inPanel ? '→' : '↗'}</button></div>${state.tab === 'member' ? '<div class="member-empty">No member messages for this outage.</div>' : `<div class="message-list">${list}</div>`}`;
}

function contextSections(inPanel = false) {
  const item = selected();
  if (item.id !== 'tree') return '<p class="context-unavailable">Detailed crew, asset, and account context is not available for this outage in the prototype.</p>';
  const sections = [
    ['Location & asset', 'Heritage / Wake Forest · Feeder 5', 'Pole 1840-31-0008 · near Rogers Road'],
    ['Crew', 'Chase Kearney · Nate Reichel', 'Luke Retzloff · arrived 8:50'],
    ['Affected accounts', 'Matheson Gas · Spanish for Fun School', ''],
    ['History & conditions', '5 outages / 2 years · 4 tree, 1 lightning', 'Context, not proof of cause · clear, windy'],
  ];
  return `<div class="context-sections ${inPanel ? 'in-panel' : ''}">${sections.map(([title, line1, line2]) => `<button class="context-row ${state.expanded.has(title) ? 'expanded' : ''}" data-expand="${title}"><span><strong>${title}</strong>${(inPanel || state.expanded.has(title)) ? `<small>${line1}${line2 ? `<br />${line2}` : ''}</small>` : ''}</span><b>${state.expanded.has(title) ? '−' : '+'}</b></button>`).join('')}</div>`;
}

function detailBody(compact = false) {
  const item = selected();
  return `<div class="detail-content ${compact ? 'compact-detail' : ''}"><h1>${escapeHtml(item.title)}</h1><p class="crew-line">${item.id === 'tree' ? 'Crew · Chase Kearney · Nate Reichel · Luke Retzloff' : 'Crew details unavailable in this prototype'}</p><div class="detail-summary"><div><span>${formatRangeLabel()} · ${dayInfo(state.day).count ?? 0} active</span><span>${etrText(item)}</span></div><strong>${item.meters.toLocaleString()} meters affected · ${escapeHtml(statusFor(item))}</strong></div>${messagesMarkup()}${contextSections()}</div>`;
}
function detail() {
  return `<main class="main-content detail-main">${header(true, true)}${detailBody()}${composer()}</main>`;
}

function outageContext() {
  const item = selected();
  return `<aside class="outage-context" aria-label="Outage summary"><div class="context-card-main"><h2>${escapeHtml(item.title)}</h2><p>${escapeHtml(statusFor(item))}</p><div class="context-metrics"><span class="context-meters">${item.meters.toLocaleString()} meters affected</span><span>${etrText(item)}</span></div></div><div class="context-card-bottom"><button type="button" data-page="detail">See details →</button></div></aside>`;
}

function outageChat() {
  const item = selected();
  const drafts = state.outageChats[item.id] || [];
  const messages = drafts.length ? drafts.map((draft, index) => {
    const assistant = draft.role === 'assistant';
    return `<article class="chat-turn ${assistant ? 'chat-turn-assistant' : 'chat-turn-user'}" aria-label="${assistant ? 'Assistant' : 'You'} at ${escapeHtml(draft.time)}"><div class="chat-bubble">${escapeHtml(draft.body)}</div><div class="chat-turn-meta"><span>${assistant ? 'Assistant' : 'You'} · ${escapeHtml(draft.time)}</span>${assistant ? '' : `<button type="button" data-share-chat="${index}" ${draft.shared ? 'disabled' : ''}>${draft.shared ? 'Added to internal conversation' : 'Add to internal conversation'}</button>`}</div></article>`;
  }).join('') : `<div class="outage-chat-empty"><h2>Ask about ${escapeHtml(item.title)}</h2><p>Explore what changed, the restoration plan, or what leadership needs to know. This chat stays separate from the internal conversation.</p></div>`;
  return `<main class="main-content outage-chat-main">${header(true, true)}<div class="outage-chat-layout"><section class="outage-chat-thread" aria-label="Chat about ${escapeHtml(item.title)}"><div class="outage-chat-scroll">${messages}</div></section>${outageContext()}</div>${composer()}</main>`;
}

function panel() {
  const item = selected();
  return `<div class="panel-scrim" data-action="panel-close"></div><aside class="conversation-panel" aria-label="${escapeHtml(item.title)} conversation"><header><span>${escapeHtml(item.title)} · Conversation</span><button data-action="panel-close">Close ×</button></header><div class="panel-scroll"><div class="pinned"><small>Current understanding</small><h2>${item.title}</h2><strong>${statusFor(item)}</strong><div><strong>${item.meters} meters</strong><span>${etrText(item)}</span></div>${item.id === 'tree' ? '<small>Previous predicted ETR 9:55 · part need reported at 9:10</small><p>Delivery, repair completion, switching and service restoration not confirmed.</p>' : ''}</div>${messagesMarkup(true)}${contextSections(true)}</div><form id="panel-composer" class="panel-composer"><input name="message" placeholder="Post to ${escapeHtml(item.title)} internal conversation…" aria-label="Post to internal conversation" /><button type="submit">Post internally ↑</button><small>Explicitly adds a draft to the internal conversation</small></form></aside>`;
}

function roleCards() {
  return `<div class="role-grid">${roles.map((role) => `<button type="button" class="role-card ${state.role === role.id ? 'selected' : ''}" data-role="${role.id}" aria-pressed="${state.role === role.id}"><span class="role-card-top"><strong>${role.name}</strong><span class="role-check" aria-hidden="true">${state.role === role.id ? '✓' : ''}</span></span><span class="role-summary">${role.summary}</span><span class="role-highlights">${role.capabilities.slice(0, 2).join(' · ')}</span></button>`).join('')}</div>`;
}
function signInPage() {
  return `<div class="auth-shell"><header class="auth-topbar"><strong>${productName}</strong><span>Workspace preview</span></header><main class="auth-center"><form class="auth-card" id="signin-form" autocomplete="off"><span class="auth-eyebrow">WELCOME</span><h1>Sign in</h1><p>Enter your workspace credentials to continue.</p><div class="auth-fields"><label for="signin-email">Email<input id="signin-email" name="email" type="text" inputmode="email" autocomplete="off" placeholder="you@company.com" required /></label><label for="signin-password">Password<input id="signin-password" name="password" type="password" autocomplete="off" placeholder="Password" required /></label></div><button type="submit" class="auth-primary">Sign in <span aria-hidden="true">→</span></button><small>Prototype sign in · credentials are not checked or stored.</small></form></main></div>`;
}
function onboardingPage() {
  const activeRole = roles.find((role) => role.id === state.role);
  return `<div class="auth-shell onboarding-shell"><header class="auth-topbar"><strong>${productName}</strong><button type="button" data-action="demo-signout">Sign out</button></header><main class="onboarding-content"><div class="onboarding-heading"><span class="auth-eyebrow">SET UP YOUR WORKSPACE · STEP 2 OF 3</span><h1>Choose your role</h1><p>Select the view that best matches your work. You can change it later from Account.</p></div>${roleCards()}<div class="onboarding-actions"><span>${activeRole ? `${activeRole.name} selected` : 'Select a role to continue'}</span><button type="button" class="auth-primary" data-action="review-setup" ${activeRole ? '' : 'disabled'}>Continue <span aria-hidden="true">→</span></button></div></main></div>`;
}
function setupPage() {
  const activeRole = roles.find((role) => role.id === state.role);
  return `<div class="auth-shell"><header class="auth-topbar"><strong>${productName}</strong><button type="button" data-action="demo-signout">Sign out</button></header><main class="auth-center"><div class="auth-card setup-card"><span class="auth-eyebrow">SET UP YOUR WORKSPACE · STEP 3 OF 3</span><div class="setup-mark" aria-hidden="true">✓</div><h1>Setting up your workspace</h1><p>Your ${activeRole?.name || 'selected'} view is ready. You can review outage activity and start working in your role.</p><div class="setup-details"><span>Workspace access <strong>Ready</strong></span><span>Role <strong>${activeRole?.name || 'Not selected'}</strong></span></div><button type="button" class="auth-primary" data-action="enter-workspace">Enter workspace <span aria-hidden="true">→</span></button></div></main></div>`;
}
function accountPage() {
  const activeRole = roles.find((role) => role.id === state.role);
  return `<main class="main-content account-main"><header class="account-header"><div><span class="account-eyebrow">WORKSPACE</span><h1>Account</h1><p>Manage your demo session and role.</p></div><span class="account-state">Signed in · Demo workspace</span></header><div class="account-scroll"><section class="account-profile" aria-label="Account details"><div class="profile-avatar">${icon('account')}</div><div class="profile-copy"><h2>Demo workspace user</h2><p>No email or password is connected.</p></div><button type="button" class="account-session-button" data-action="demo-signout">Sign out</button></section><section class="account-role-summary"><div><span class="account-eyebrow">CURRENT ROLE</span><h2>${activeRole?.name || 'No role selected'}</h2><p>${activeRole?.summary || 'Choose a role to set up your workspace.'}</p></div><button type="button" data-action="change-role">Change role →</button></section><p class="permission-note">This is a prototype session. Role selection previews the onboarding experience; access rules are not enforced yet.</p></div></main>`;
}
function placeholder(page) { const names = { files: 'Files', settings: 'Settings' }; return `<main class="main-content placeholder-main"><h1>${names[page]}</h1><p>This destination is a placeholder in the prototype.</p>${composer()}</main>`; }

function render() {
  if (state.page === 'signin' || state.page === 'onboarding' || state.page === 'setup') {
    document.querySelector('#app').innerHTML = state.page === 'signin' ? signInPage() : state.page === 'onboarding' ? onboardingPage() : setupPage();
    return;
  }
  const scrollLeft = document.querySelector('.main-scroll')?.scrollLeft || 0;
  document.querySelector('#app').innerHTML = `<div class="app-shell"><div class="mobile-appbar">${state.page === 'outage-chat' || state.page === 'detail' ? '<button class="mobile-menu-button" data-page="home" aria-label="Back to outage history">←</button>' : `<button class="mobile-menu-button" data-action="mobile-nav" aria-label="Open navigation" aria-expanded="${state.mobileNav}" aria-controls="app-sidebar">${icon('ph-list')}</button>`}<strong>${state.page === 'home' ? (state.view === 'weather' ? 'Storm visibility' : 'Outage history') : state.page === 'detail' || state.page === 'outage-chat' ? escapeHtml(selected().title) : state.page === 'account' ? 'Account' : productName}</strong></div>${state.mobileNav ? '<button class="mobile-nav-scrim" data-action="mobile-nav" aria-label="Close navigation"></button>' : ''}${sidebar()}${state.page === 'home' ? outages() : state.page === 'new-chat' ? newChat() : state.page === 'detail' ? detail() : state.page === 'outage-chat' ? outageChat() : state.page === 'account' ? accountPage() : placeholder(state.page)}</div>${state.panel ? panel() : ''}${state.toast ? `<div class="toast" role="status">${escapeHtml(state.toast)}</div>` : ''}`;
  const scroller = document.querySelector('.main-scroll');
  if (state.view === 'kanban' && scroller) scroller.scrollLeft = scrollLeft;
  if (state.page === 'outage-chat') {
    const chat = document.querySelector('.outage-chat-scroll');
    if (chat) chat.scrollTop = chat.scrollHeight;
  }
}

function toast(message) { state.toast = message; render(); window.setTimeout(() => { state.toast = ''; render(); }, 2600); }
document.addEventListener('click', (event) => {
  if (state.calendarOpen && !event.target.closest('.range-picker-wrap') && !event.target.closest('[data-date-offset]')) {
    state.calendarOpen = false;
    state.calendarStart = null;
    if (!event.target.closest('button, .panel-scrim')) { render(); return; }
  }
  const target = event.target.closest('button, .panel-scrim'); if (!target) return;
  if (target.dataset.calendarMonth) { state.calendarMonth = shiftMonth(state.calendarMonth, Number(target.dataset.calendarMonth)); render(); return; }
  if (target.dataset.calendarDate) {
    const date = target.dataset.calendarDate;
    if (!state.calendarStart) { state.calendarStart = date; render(); }
    else { setRange(date < state.calendarStart ? date : state.calendarStart, date < state.calendarStart ? state.calendarStart : date); }
    return;
  }
  if (target.dataset.dateOffset) { const offset = Number(target.dataset.dateOffset); setRange(shiftDate(state.rangeStart, offset), shiftDate(state.day, offset)); return; }
  if (target.dataset.sort) {
    state.sort = target.dataset.sort === 'impact' ? (state.sort === 'impact' ? 'low-impact' : 'impact')
      : target.dataset.sort === 'estimate' ? (state.sort === 'estimate' ? 'late-estimate' : 'estimate') : 'name';
    state.pageIndex = 0; render(); return;
  }
  if (target.dataset.pageStep) { state.pageIndex = Math.max(0, state.pageIndex + Number(target.dataset.pageStep)); render(); return; }
  if (target.dataset.page) { state.page = target.dataset.page; if (state.page === 'outage-chat') state.sidebar = false; state.mobileNav = false; state.panel = false; render(); return; }
  if (target.dataset.chatIncident) { selectOutage(target.dataset.chatIncident); state.page = 'outage-chat'; state.sidebar = false; state.mobileNav = false; state.panel = false; render(); return; }
  if (target.dataset.role) { if (state.signedIn && state.page === 'onboarding' && roles.some((role) => role.id === target.dataset.role)) { state.role = target.dataset.role; render(); } return; }
  if (target.dataset.incident) { selectOutage(target.dataset.incident); state.page = 'detail'; state.mobileNav = false; state.panel = false; render(); return; }
  if (target.dataset.shareChat !== undefined) {
    const draft = state.outageChats[state.selected]?.[Number(target.dataset.shareChat)];
    if (draft && !draft.shared) {
      draft.shared = true;
      (state.outageDrafts[state.selected] ||= []).push({ ...draft, source: 'You · Shared from outage chat' });
      render();
    }
    return;
  }
  if (target.dataset.view) { state.view = target.dataset.view; state.viewOverride = true; state.pageIndex = 0; render(); return; }
  if (target.dataset.tab) { state.tab = target.dataset.tab; render(); return; }
  if (target.dataset.expand) { state.expanded.has(target.dataset.expand) ? state.expanded.delete(target.dataset.expand) : state.expanded.add(target.dataset.expand); render(); return; }
  switch (target.dataset.action) {
    case 'calendar-toggle': state.calendarOpen = !state.calendarOpen; state.calendarStart = null; state.calendarMonth = state.rangeStart.slice(0, 7); render(); break;
    case 'calendar-cancel': state.calendarOpen = false; state.calendarStart = null; render(); break;
    case 'calendar-single': setRange(state.calendarStart, state.calendarStart); break;
    case 'sidebar': state.sidebar = !state.sidebar; render(); break;
    case 'mobile-nav': state.mobileNav = !state.mobileNav; render(); break;
    case 'new-chat': state.page = 'new-chat'; state.mobileNav = false; render(); document.querySelector('#message-input')?.focus(); break;
    case 'demo-signout': state.signedIn = false; state.role = null; state.page = 'signin'; state.mobileNav = false; state.panel = false; saveDemoAccount(); render(); break;
    case 'change-role': state.page = 'onboarding'; state.mobileNav = false; render(); break;
    case 'review-setup': if (state.signedIn && roles.some((role) => role.id === state.role)) { state.page = 'setup'; render(); } break;
    case 'enter-workspace': if (state.signedIn && roles.some((role) => role.id === state.role)) { state.page = 'home'; state.sidebar = true; saveDemoAccount(); render(); } break;
    case 'panel': state.panel = true; render(); break;
    case 'panel-close': state.panel = false; render(); break;
    case 'voice': toast('Voice input is not connected in this prototype.'); break;
    case 'demo-record': toast('This is an illustrative outage; the supplied data does not include incident details.'); break;
    case 'sample': toast('Additional sample incidents are not included in this prototype.'); break;
  }
});
document.addEventListener('submit', (event) => {
  if (event.target.id === 'signin-form') {
    event.preventDefault();
    const email = event.target.elements.email.value.trim();
    const password = event.target.elements.password.value;
    if (!email || !password) return;
    state.signedIn = true; state.role = null; state.page = 'onboarding'; saveDemoAccount(); render();
    return;
  }
  if (event.target.id !== 'composer' && event.target.id !== 'panel-composer') return;
  event.preventDefault(); const input = event.target.elements.message; const body = input.value.trim(); if (!body) return;
  const draft = { time: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }), source: 'You · Draft', body };
  if (event.target.id === 'panel-composer') {
    (state.outageDrafts[state.selected] ||= []).push(draft);
    state.tab = 'internal';
  } else if (state.page === 'detail' || state.page === 'outage-chat') {
    (state.outageChats[state.selected] ||= []).push(draft);
    state.page = 'outage-chat';
    if (state.outageChats[state.selected].length === 1) state.sidebar = false;
  } else {
    state.chatDrafts.push(draft);
    state.page = 'new-chat';
  }
  render();
});
document.addEventListener('change', (event) => {
  if (event.target.id === 'status-filter') { state.statusFilter = event.target.value; state.pageIndex = 0; render(); return; }
  if (event.target.id === 'calendar-month-select' || event.target.id === 'calendar-year-select') {
    const month = event.target.id === 'calendar-month-select' ? event.target.value : state.calendarMonth.slice(5);
    const year = event.target.id === 'calendar-year-select' ? event.target.value : state.calendarMonth.slice(0, 4);
    state.calendarMonth = `${year}-${month}`;
    render();
  }
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && state.calendarOpen) { state.calendarOpen = false; state.calendarStart = null; render(); document.querySelector('.range-trigger')?.focus(); }
});
document.addEventListener('input', (event) => {
  if (event.target.id === 'storm-progress') { state.stormStep = Number(event.target.value); render(); document.querySelector('#storm-progress')?.focus(); return; }
  if (event.target.id !== 'outage-search') return;
  const cursor = event.target.selectionStart;
  state.query = event.target.value;
  state.pageIndex = 0;
  render();
  const next = document.querySelector('#outage-search');
  next?.focus();
  next?.setSelectionRange(cursor, cursor);
});
render();
window.addEventListener('resize', () => {
  if (!window.matchMedia('(max-width:700px)').matches && state.mobileNav) { state.mobileNav = false; render(); }
  const input = document.querySelector('#message-input');
  if (input && state.page === 'home') input.placeholder = window.matchMedia('(max-width:700px)').matches ? 'Message outage team…' : 'Ask..';
});
