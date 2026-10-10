const A = (name) => `./assets/${name}.svg`;
const icon = (name, cls = '') => `<img class="icon ${cls}" src="${A(name)}" alt="" />`;

const incidents = [
  { id: 'tree', title: 'Tree on line', status: 'Awaiting replacement part from Truck 357', mobileStatus: 'Awaiting replacement part', workflow: 'queued', meters: 850, etr: '10:40', priority: true, phases: [['Travel ✓', 19, true], ['Parts', 33], ['Repair', 38], ['Checks', 10]], current: 19 },
  { id: 'wire', title: 'Wire across driveway', status: 'Traveling to secure hazard; repair time unresolved', mobileStatus: 'Crew traveling to secure hazard', workflow: 'in_progress', meters: 12, etr: 'Unknown', priority: true, phases: [['Travel', 15], ['Remaining time unresolved', 85, false, true]], current: 0 },
  { id: 'unknown', title: 'Cause not yet known', status: 'Searching for fault; estimate withheld', mobileStatus: 'Searching for fault', workflow: 'in_progress', meters: 420, etr: 'Unknown', phases: [['Travel ✓', 15, true], ['Remaining time unresolved', 85, false, true]], current: 15 },
  { id: 'pole', title: 'Broken pole', status: 'Traveling · pole repair baseline 2–3h', mobileStatus: 'Crew traveling', workflow: 'in_progress', meters: 260, etr: '11:55–12:55', phases: [['Travel', 14], ['Repair', 78], ['Checks', 8]], current: 0 },
  { id: 'lightning', title: 'Lightning damage', status: 'Queued until 10:40; not yet traveling', mobileStatus: 'Crew queued until 10:40', workflow: 'queued', meters: 118, etr: '11:30–11:40', phases: [['Queue', 59], ['Travel', 14], ['Repair', 18], ['Checks', 9]], current: 0 },
  { id: 'conductor', title: 'Conductor damage', status: 'Splicing line · 45–55m repair remaining', mobileStatus: 'Line repair underway', workflow: 'in_progress', meters: 96, etr: '10:20', phases: [['Travel ✓', 20, true], ['Repair', 68], ['Checks', 12]], current: 20 },
  { id: 'squirrel', title: 'Squirrel contact', status: 'Traveling · repair baseline 20–35m', mobileStatus: 'Crew traveling', workflow: 'in_progress', meters: 64, etr: '10:00–10:15', phases: [['Travel', 28], ['Repair', 53], ['Checks', 19]], current: 0 },
  { id: 'insulator', title: 'Damaged insulator', status: 'Repair reported complete; checks underway', mobileStatus: 'Repair complete · checks underway', workflow: 'checks', meters: 32, etr: '09:25', phases: [['Travel ✓', 27, true], ['Repair ✓', 54, true], ['Checks', 19]], current: 81 },
];

const currentDate = '2026-10-09';
const historicalCounts = {
  '2018-10-11': 196, '2018-10-12': 197, '2018-10-13': 76, '2018-12-09': 122,
  '2018-08-20': 46, '2018-08-19': 38, '2018-09-20': 33, '2018-09-14': 112,
  '2018-03-02': 75, '2018-09-19': 22, '2018-01-17': 52, '2018-06-08': 18,
  '2018-09-10': 26, '2018-09-21': 24, '2018-09-16': 31, '2018-09-01': 14,
  '2018-12-28': 17, '2018-01-23': 14, '2018-05-10': 18, '2018-08-02': 19,
};
const hourlyPeaks = {
  '2018-10-11': 128, '2018-10-12': 121, '2018-10-13': 44, '2018-12-09': 42,
  '2018-08-20': 26, '2018-08-19': 26, '2018-09-20': 19, '2018-09-14': 17,
  '2018-03-02': 17, '2018-09-19': 14, '2018-01-17': 12, '2018-06-08': 12,
  '2018-09-10': 9, '2018-09-21': 9, '2018-09-16': 9, '2018-09-01': 9,
  '2018-12-28': 8, '2018-01-23': 8, '2018-05-10': 7, '2018-08-02': 7,
};
const historicalCache = new Map();
const dayInfo = (date) => date === currentDate ? { kind: 'current', count: incidents.length }
  : date === '2026-10-08' ? { kind: 'sample', count: 2 }
  : date === '2026-10-07' ? { kind: 'sample', count: 0 }
  : Object.hasOwn(historicalCounts, date) ? { kind: 'historical', count: historicalCounts[date] }
  : { kind: 'unavailable', count: null };
function dayIncidents() {
  const { kind, count } = dayInfo(state.day);
  if (kind === 'current') return incidents;
  if (kind === 'sample') return count ? incidents.slice(0, count).map((item, index) => ({ ...item, id: `sample-${index}`, demo: true })) : [];
  if (kind !== 'historical') return [];
  if (!historicalCache.has(state.day)) historicalCache.set(state.day, Array.from({ length: count }, (_, index) => {
    const template = incidents[index % incidents.length];
    return { ...template, id: `historical-${state.day}-${index}`, title: `Outage ${String(index + 1).padStart(3, '0')} · ${template.title}`, meters: (index * 37 % 870) + 8, etr: '—', demo: true };
  }));
  return historicalCache.get(state.day);
}
const shiftDate = (date, amount) => { const value = new Date(`${date}T12:00:00Z`); value.setUTCDate(value.getUTCDate() + amount); return value.toISOString().slice(0, 10); };

const workflowColumns = [
  { id: 'queued', label: 'Queued' },
  { id: 'in_progress', label: 'In progress' },
  { id: 'checks', label: 'Checks' },
];
const workflowIds = new Set(workflowColumns.map((column) => column.id));
const normalizeWorkflow = (id) => ({ parts: 'queued', traveling: 'in_progress', investigating: 'in_progress', repairing: 'in_progress' }[id] || id);
const savedWorkflow = (() => {
  try {
    const value = JSON.parse(localStorage.getItem('wake-electric-workflow') || '{}');
    return value && typeof value === 'object' && !Array.isArray(value)
      ? Object.fromEntries(Object.entries(value).map(([id, workflow]) => [id, normalizeWorkflow(workflow)]).filter(([, workflow]) => workflowIds.has(workflow)))
      : {};
  }
  catch { return {}; }
})();

const messages = [
  { time: '8:50', source: 'Field crew · Original', body: '“Tree leaning on the line.”', note: 'Crew arrival report · 8:50', quote: true },
  { time: '8:51', source: 'Field operations · Summary', body: 'Tree discovered. Removal and inspection expected; ETR 9:55.', note: 'Based on field crew report · 8:50 ↑' },
  { time: '8:52', source: 'Dispatch · Internal', body: 'Keep Matheson Gas informed of the 9:55 estimate.' },
  { time: '9:10', source: 'Field crew · Original', body: '“Need to replace a broken insulator on pole number 1840-31-0008, need to get part from truck 357.”', quote: true },
  { time: '9:13', source: 'Field operations · Summary', body: 'Repair scope expanded. Part located on Truck 357; ETR revised to 10:40.', note: 'Based on original field report · 9:10 ↑' },
];

const state = { page: 'home', day: currentDate, view: 'cards', pageIndex: 0, query: '', statusFilter: 'all', sort: 'impact', selected: 'tree', sidebar: true, mobileNav: false, panel: false, tab: 'internal', drafts: [], expanded: new Set(), workflow: savedWorkflow, toast: '' };
const recent = [
  ['Heritage outage', 'tree'], ['Why did the ETR change?', 'tree'],
  ['Tree-related outage history', 'tree'], ['Crew availability', 'tree'],
  ["Last week's restorations", 'tree'],
];
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const selected = () => incidents.find((item) => item.id === state.selected) || incidents[0];
const workflowFor = (item) => !item.demo && workflowIds.has(state.workflow[item.id]) ? state.workflow[item.id] : item.workflow;
const workflowLabel = (id) => workflowColumns.find((column) => column.id === id)?.label || id;
const statusFor = (item, mobile = false) => workflowFor(item) === item.workflow ? (mobile ? item.mobileStatus : item.status) : `Moved to ${workflowLabel(workflowFor(item))}`;
function setWorkflow(id, workflow) {
  if (state.day !== currentDate) return;
  const item = incidents.find((incident) => incident.id === id);
  if (!item || !workflowIds.has(workflow)) return;
  if (workflow === item.workflow) delete state.workflow[id]; else state.workflow[id] = workflow;
  try { localStorage.setItem('wake-electric-workflow', JSON.stringify(state.workflow)); } catch {}
  render();
}
function setDay(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(new Date(`${date}T12:00:00Z`).getTime())) return;
  state.day = date;
  state.view = dayInfo(date).count > 12 ? 'list' : 'cards';
  state.pageIndex = 0;
  state.query = '';
  state.statusFilter = 'all';
  state.page = 'home';
  render();
}

function sidebar() {
  const mobile = window.matchMedia('(max-width:700px)').matches;
  const collapsed = !state.sidebar && !mobile;
  return `<aside class="sidebar ${collapsed ? 'collapsed' : ''} ${state.mobileNav ? 'mobile-open' : ''}" id="app-sidebar">
    <div class="brand-row">${collapsed ? '' : '<strong>Wake Electric</strong>'}<button class="icon-button collapse-button" data-action="${mobile ? 'mobile-nav' : 'sidebar'}" aria-label="${mobile ? 'Close navigation' : `${collapsed ? 'Expand' : 'Collapse'} sidebar`}">${icon(mobile ? 'ph-x' : collapsed ? 'panel-left-open' : 'panel-left-close')}</button></div>
    <nav class="nav-primary" aria-label="Main navigation">
      <button class="nav-item ${state.page === 'home' ? 'active' : ''}" data-page="home" title="Home">${icon('ph-house')}<span>Home</span></button>
      <button class="nav-item ${state.page === 'files' ? 'active' : ''}" data-page="files" title="Files">${icon('ph-folder')}<span>Files</span></button>
      <button class="nav-item new-chat ${state.page === 'new-chat' ? 'active' : ''}" data-action="new-chat" title="New chat">${icon('ph-note-pencil')}<span>New chat</span></button>
      <div class="chat-section"><h2>Recent</h2><div class="recent">${recent.map(([label, id]) => `<button class="nav-item chat-link" data-incident="${id}" title="${escapeHtml(label)}"><span>${escapeHtml(label)}</span></button>`).join('')}</div></div>
    </nav>
    <nav class="nav-bottom" aria-label="Account navigation"><div class="nav-divider"></div><button class="nav-item" data-page="settings" title="Settings">${icon('settings')}<span>Settings</span></button><button class="nav-item" data-page="account" title="Account">${icon('account')}<span>Account</span></button></nav>
  </aside>`;
}

function journey(item, compact = false) {
  return `<div class="journey ${compact ? 'journey-compact' : ''}"><div class="phase-bar">${item.phases.map(([label, width, done, unresolved]) => `<span class="phase ${done ? 'done' : ''} ${unresolved ? 'unresolved' : ''}" style="flex:${width}" title="${escapeHtml(label)}"></span>`).join('')}<span class="current" style="left:${item.current}%"></span></div><div class="phase-labels">${item.phases.map(([label]) => `<span>${escapeHtml(label)}</span>`).join('')}</div></div>`;
}

function card(item, index) {
  return `<button class="incident-card ${item.priority ? 'priority' : ''} ${index === 0 ? 'featured' : ''}" ${item.demo ? 'data-action="demo-record"' : `data-incident="${item.id}"`} aria-label="${item.demo ? 'Sample' : 'Open'} ${item.title} incident">
    <div class="card-top"><h2>${item.title}</h2><p class="desktop-status">${statusFor(item)}</p><p class="mobile-status">${statusFor(item, true)}</p></div>
    <div class="card-bottom"><div class="card-facts"><strong>${item.meters} meters</strong><span>ETR ${item.etr}</span></div>${journey(item)}</div>
  </button>`;
}

function composer() {
  const placeholder = state.page === 'home' && !window.matchMedia('(max-width:700px)').matches ? 'Ask..' : state.page === 'new-chat' ? 'Ask about an outage…' : 'Message outage team…';
  return `<form class="composer" id="composer"><div class="composer-box"><input id="message-input" name="message" type="text" autocomplete="off" aria-label="Message" placeholder="${placeholder}" /><button type="button" class="voice-button" data-action="voice">${icon('mic')}<span>Use voice</span></button><button type="submit" class="send-button">Send ↑</button></div><small>Accio is Ai and can make mistakes</small></form>`;
}

function header() {
  const day = dayInfo(state.day);
  const meters = incidents.reduce((total, item) => total + item.meters, 0).toLocaleString();
  const summary = day.kind === 'current' ? `${day.count} active · ${meters} impacted meters` : day.kind === 'historical' ? `${day.count} open on day · hourly peak ${hourlyPeaks[state.day]}` : day.kind === 'sample' ? `${day.count} sample outage${day.count === 1 ? '' : 's'}` : 'Data unavailable for this day';
  return `<header class="page-header"><div><h1>${day.kind === 'current' ? 'Active outages' : 'Outage history'}</h1><strong class="impact-summary">${summary}</strong></div><div class="view-switch" role="group" aria-label="View"><button data-view="cards" class="${state.view === 'cards' ? 'on' : ''}" aria-pressed="${state.view === 'cards'}">Cards</button><button data-view="list" class="${state.view === 'list' ? 'on' : ''}" aria-pressed="${state.view === 'list'}">List</button><button data-view="kanban" class="${state.view === 'kanban' ? 'on' : ''}" aria-pressed="${state.view === 'kanban'}" title="Kanban board by status">Board</button></div></header>`;
}

function dateBar() {
  return `<div class="date-bar"><div class="date-controls"><button data-date-offset="-1" aria-label="Previous day">←</button><label class="date-picker"><input type="date" aria-label="Select calendar date" value="${state.day}" /></label><button data-date-offset="1" aria-label="Next day">→</button></div></div>`;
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
  const row = (item) => `<button class="outage-row" ${item.demo ? 'data-action="demo-record"' : `data-incident="${item.id}"`}><span class="row-title"><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(statusFor(item))}</small></span><span class="row-status">${workflowLabel(workflowFor(item))}</span><strong class="row-impact">${item.meters.toLocaleString()} <small>meters</small></strong><span class="row-etr">${item.etr === '—' ? '—' : `ETR ${item.etr}`}</span></button>`;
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
  return `<div class="board-intro"><span>${state.day === currentDate ? 'Drag cards between statuses, or use each card’s Move to menu.' : 'Historical and sample records are read only.'}</span><span>Checks stay active until restoration is confirmed.</span></div><div class="kanban-board" aria-label="Outages by status">${workflowColumns.map((column) => {
    const items = dayIncidents().filter((item) => workflowFor(item) === column.id);
    return `<section class="kanban-column" data-workflow="${column.id}" aria-label="${column.label}, ${items.length} incidents"><div class="kanban-column-header"><h2>${column.label}</h2><span class="column-count">${items.length}</span></div><div class="kanban-stack">${items.length ? items.slice(0, 8).map((item) => `<article class="kanban-card ${item.priority ? 'priority' : ''}" ${item.demo ? '' : `draggable="true" data-drag-id="${item.id}"`}><button class="kanban-open" ${item.demo ? 'data-action="demo-record"' : `data-incident="${item.id}"`} aria-label="${item.demo ? 'Sample' : 'Open'} ${item.title} incident"><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(statusFor(item))}</p><div class="kanban-facts"><strong>${item.meters} meters</strong><span>ETR ${item.etr}</span></div></button>${item.demo ? '' : `<label class="move-label"><span>Move to</span><select data-status-for="${item.id}" aria-label="Move ${item.title} to status">${workflowColumns.map((option) => `<option value="${option.id}" ${option.id === column.id ? 'selected' : ''}>${option.label}</option>`).join('')}</select></label>`}</article>`).join('') : '<p class="column-empty">No outages in this status</p>'}${items.length > 8 ? `<p class="column-overflow">+${items.length - 8} more in ${column.label}</p>` : ''}</div></section>`;
  }).join('')}</div>`;
}

function cards() {
  const items = dayIncidents();
  const size = pageSize('cards');
  const page = Math.min(state.pageIndex, Math.max(0, Math.ceil(items.length / size) - 1));
  return `<div class="incident-grid">${items.slice(page * size, (page + 1) * size).map(card).join('')}</div>${pager(items.length, size)}`;
}
function outages() {
  const info = dayInfo(state.day);
  const empty = info.kind === 'unavailable' ? '<div class="day-empty"><h2>No data for this date</h2><p>Choose another date in the calendar.</p></div>' : '<div class="day-empty"><h2>No outages in this sample day</h2><p>Use the date controls to browse another day.</p></div>';
  const content = info.count === null || info.count === 0 ? empty : state.view === 'cards' ? cards() : state.view === 'list' ? list() : kanban();
  return `<main class="main-content">${header()}${dateBar()}<div class="main-scroll ${state.view === 'kanban' ? 'board-scroll' : ''}">${content}</div>${composer()}</main>`;
}

function newChat() { return `<main class="main-content empty-main"><div class="empty-message"><h1>Start a new chat</h1><p>Ask about an outage, crew, or restoration.</p></div>${composer()}</main>`; }

function messagesMarkup(inPanel = false) {
  return `<div class="conversation-tabs"><button class="${state.tab === 'internal' ? 'selected' : ''}" data-tab="internal">Internal conversation</button><button class="${state.tab === 'member' ? 'selected' : ''}" data-tab="member">Member messages ${inPanel ? '→' : '↗'}</button></div>${state.tab === 'member' ? '<div class="member-empty">No member messages in this prototype.</div>' : `<div class="message-list">${inPanel ? '' : '<p class="day-label">Today · local time</p>'}${[...messages, ...state.drafts].map((m) => `<article class="message ${m.quote ? 'quote' : ''}"><time>${m.time}</time><div class="message-body"><div class="message-source">${escapeHtml(m.source)}</div><p>${escapeHtml(m.body)}</p>${m.note ? `<small>${escapeHtml(m.note)}</small>` : ''}</div></article>`).join('')}</div>`}`;
}

function contextSections(inPanel = false) {
  const sections = [
    ['Location & asset', 'Heritage / Wake Forest · Feeder 5', 'Pole 1840-31-0008 · near Rogers Road'],
    ['Crew', 'Chase Kearney · Nate Reichel', 'Luke Retzloff · arrived 8:50'],
    ['Affected accounts', 'Matheson Gas · Spanish for Fun School', ''],
    ['History & conditions', '5 outages / 2 years · 4 tree, 1 lightning', 'Context, not proof of cause · clear, windy'],
  ];
  return `<div class="context-sections ${inPanel ? 'in-panel' : ''}">${sections.map(([title, line1, line2]) => `<button class="context-row ${state.expanded.has(title) ? 'expanded' : ''}" data-expand="${title}"><span><strong>${title}</strong>${(inPanel || state.expanded.has(title)) ? `<small>${line1}${line2 ? `<br />${line2}` : ''}</small>` : ''}</span><b>${state.expanded.has(title) ? '−' : '+'}</b></button>`).join('')}</div>`;
}

function detail() {
  const item = selected();
  return `<main class="main-content detail-main"><div class="detail-content"><div class="detail-nav"><button data-page="home">← All outages</button><button data-action="next">Next incident ↓</button></div><h1>${item.title}</h1><p class="crew-line">Crew · Chase Kearney · Nate Reichel · Luke Retzloff</p><button class="detail-summary" data-action="panel"><div><span>${item.meters} meters</span><span>ETR ${item.id === 'tree' ? '9:55 → 10:40' : item.etr}</span></div><strong>${item.title} · ${statusFor(item).toLowerCase()}</strong></button>${messagesMarkup()}${contextSections()}</div>${composer()}</main>`;
}

function panel() {
  const item = selected();
  return `<div class="panel-scrim" data-action="panel-close"></div><aside class="conversation-panel" aria-label="Selected conversation"><header><span>Selected · Conversation</span><button data-action="panel-close">Close ×</button></header><div class="panel-scroll"><div class="pinned"><small>Pinned · Current understanding</small><h2>${item.title}</h2><strong>${item.id === 'tree' ? 'Awaiting replacement part' : item.status}</strong><div><strong>${item.meters} meters</strong><span>ETR ${item.etr}</span></div><small>Was 9:55 · broken insulator found at 9:10</small><p>Delivery, repair completion, switching and service restoration not confirmed.</p></div>${messagesMarkup(true)}${contextSections(true)}</div><form id="panel-composer" class="panel-composer"><input name="message" placeholder="Message outage team…" aria-label="Message outage team" /><button type="submit">Send ↑</button><small>Review before sending · dispatch owns decisions</small></form></aside>`;
}

function placeholder(page) { const names = { files: 'Files', settings: 'Settings', account: 'Account' }; return `<main class="main-content placeholder-main"><h1>${names[page]}</h1><p>This destination is a placeholder in the prototype.</p>${composer()}</main>`; }

function render() {
  const scrollLeft = document.querySelector('.main-scroll')?.scrollLeft || 0;
  document.querySelector('#app').innerHTML = `<div class="app-shell"><div class="mobile-appbar"><button class="mobile-menu-button" data-action="mobile-nav" aria-label="Open navigation" aria-expanded="${state.mobileNav}" aria-controls="app-sidebar">${icon('ph-list')}</button><strong>Wake Electric</strong></div>${state.mobileNav ? '<button class="mobile-nav-scrim" data-action="mobile-nav" aria-label="Close navigation"></button>' : ''}${sidebar()}${state.page === 'home' ? outages() : state.page === 'new-chat' ? newChat() : state.page === 'detail' ? detail() : placeholder(state.page)}</div>${state.panel ? panel() : ''}${state.toast ? `<div class="toast" role="status">${escapeHtml(state.toast)}</div>` : ''}`;
  const scroller = document.querySelector('.main-scroll');
  if (state.view === 'kanban' && scroller) scroller.scrollLeft = scrollLeft;
}

function toast(message) { state.toast = message; render(); window.setTimeout(() => { state.toast = ''; render(); }, 2600); }
document.addEventListener('click', (event) => {
  const target = event.target.closest('button, .panel-scrim'); if (!target) return;
  if (target.dataset.dateOffset) { setDay(shiftDate(state.day, Number(target.dataset.dateOffset))); return; }
  if (target.dataset.sort) {
    state.sort = target.dataset.sort === 'impact' ? (state.sort === 'impact' ? 'low-impact' : 'impact')
      : target.dataset.sort === 'estimate' ? (state.sort === 'estimate' ? 'late-estimate' : 'estimate') : 'name';
    state.pageIndex = 0; render(); return;
  }
  if (target.dataset.pageStep) { state.pageIndex = Math.max(0, state.pageIndex + Number(target.dataset.pageStep)); render(); return; }
  if (target.dataset.page) { state.page = target.dataset.page; state.sidebar = true; state.mobileNav = false; state.panel = false; render(); return; }
  if (target.dataset.incident) { state.selected = target.dataset.incident; state.page = 'detail'; state.sidebar = false; state.mobileNav = false; state.panel = false; render(); return; }
  if (target.dataset.view) { state.view = target.dataset.view; state.pageIndex = 0; render(); return; }
  if (target.dataset.tab) { state.tab = target.dataset.tab; render(); return; }
  if (target.dataset.expand) { state.expanded.has(target.dataset.expand) ? state.expanded.delete(target.dataset.expand) : state.expanded.add(target.dataset.expand); render(); return; }
  switch (target.dataset.action) {
    case 'sidebar': state.sidebar = !state.sidebar; render(); break;
    case 'mobile-nav': state.mobileNav = !state.mobileNav; render(); break;
    case 'new-chat': state.page = 'new-chat'; state.mobileNav = false; render(); document.querySelector('#message-input')?.focus(); break;
    case 'panel': state.panel = true; render(); break;
    case 'panel-close': state.panel = false; render(); break;
    case 'next': state.selected = incidents[(incidents.findIndex((i) => i.id === state.selected) + 1) % incidents.length].id; render(); break;
    case 'voice': toast('Voice input is not connected in this prototype.'); break;
    case 'demo-record': toast('This is an illustrative row; the supplied charts do not include incident details.'); break;
    case 'sample': toast('Additional sample incidents are not included in this prototype.'); break;
  }
});
document.addEventListener('submit', (event) => {
  if (event.target.id !== 'composer' && event.target.id !== 'panel-composer') return;
  event.preventDefault(); const input = event.target.elements.message; const body = input.value.trim(); if (!body) return;
  state.drafts.push({ time: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }), source: 'You · Draft', body });
  state.page = 'detail'; state.tab = 'internal'; render();
});
document.addEventListener('change', (event) => {
  if (event.target.type === 'date') { setDay(event.target.value); return; }
  if (event.target.id === 'status-filter') { state.statusFilter = event.target.value; state.pageIndex = 0; render(); return; }
  const id = event.target.dataset.statusFor;
  if (id) setWorkflow(id, event.target.value);
});
document.addEventListener('input', (event) => {
  if (event.target.id !== 'outage-search') return;
  const cursor = event.target.selectionStart;
  state.query = event.target.value;
  state.pageIndex = 0;
  render();
  const next = document.querySelector('#outage-search');
  next?.focus();
  next?.setSelectionRange(cursor, cursor);
});
document.addEventListener('dragstart', (event) => {
  const card = event.target.closest('.kanban-card');
  if (!card) return;
  event.dataTransfer.effectAllowed = 'move';
  event.dataTransfer.setData('text/plain', card.dataset.dragId);
  card.classList.add('dragging');
});
document.addEventListener('dragend', () => {
  document.querySelectorAll('.kanban-card.dragging, .kanban-column.drop-target').forEach((element) => element.classList.remove('dragging', 'drop-target'));
});
document.addEventListener('dragover', (event) => {
  const column = event.target.closest('.kanban-column');
  if (!column) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = 'move';
  document.querySelectorAll('.kanban-column.drop-target').forEach((element) => { if (element !== column) element.classList.remove('drop-target'); });
  column.classList.add('drop-target');
});
document.addEventListener('dragleave', (event) => {
  const column = event.target.closest('.kanban-column');
  if (column && !column.contains(event.relatedTarget)) column.classList.remove('drop-target');
});
document.addEventListener('drop', (event) => {
  const column = event.target.closest('.kanban-column');
  if (!column) return;
  event.preventDefault();
  const id = event.dataTransfer.getData('text/plain');
  setWorkflow(id, column.dataset.workflow);
});
render();
window.addEventListener('resize', () => {
  if (!window.matchMedia('(max-width:700px)').matches && state.mobileNav) { state.mobileNav = false; render(); }
  const input = document.querySelector('#message-input');
  if (input && state.page === 'home') input.placeholder = window.matchMedia('(max-width:700px)').matches ? 'Message outage team…' : 'Ask..';
});
