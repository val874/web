const A = (name) => `./assets/${name}.svg`;
const icon = (name, cls = '') => `<img class="icon ${cls}" src="${A(name)}" alt="" />`;

const incidents = [
  { id: 'tree', title: 'Tree on line', status: 'Awaiting replacement part from Truck 357', mobileStatus: 'Awaiting replacement part', meters: 850, etr: '10:40', priority: true, phases: [['Travel ✓', 19, true], ['Parts', 33], ['Repair', 38], ['Checks', 10]], current: 19 },
  { id: 'wire', title: 'Wire across driveway', status: 'Traveling to secure hazard; repair time unresolved', mobileStatus: 'Crew traveling to secure hazard', meters: 12, etr: 'Unknown', priority: true, phases: [['Travel', 15], ['Remaining time unresolved', 85, false, true]], current: 0 },
  { id: 'unknown', title: 'Cause not yet known', status: 'Searching for fault; estimate withheld', mobileStatus: 'Searching for fault', meters: 420, etr: 'Unknown', phases: [['Travel ✓', 15, true], ['Remaining time unresolved', 85, false, true]], current: 15 },
  { id: 'pole', title: 'Broken pole', status: 'Traveling · pole repair baseline 2–3h', mobileStatus: 'Crew traveling', meters: 260, etr: '11:55–12:55', phases: [['Travel', 14], ['Repair', 78], ['Checks', 8]], current: 0 },
  { id: 'lightning', title: 'Lightning damage', status: 'Queued until 10:40; not yet traveling', mobileStatus: 'Crew queued until 10:40', meters: 118, etr: '11:30–11:40', phases: [['Queue', 59], ['Travel', 14], ['Repair', 18], ['Checks', 9]], current: 0 },
  { id: 'conductor', title: 'Conductor damage', status: 'Splicing line · 45–55m repair remaining', mobileStatus: 'Line repair underway', meters: 96, etr: '10:20', phases: [['Travel ✓', 20, true], ['Repair', 68], ['Checks', 12]], current: 20 },
  { id: 'squirrel', title: 'Squirrel contact', status: 'Traveling · repair baseline 20–35m', mobileStatus: 'Crew traveling', meters: 64, etr: '10:00–10:15', phases: [['Travel', 28], ['Repair', 53], ['Checks', 19]], current: 0 },
  { id: 'insulator', title: 'Damaged insulator', status: 'Repair reported complete; checks underway', mobileStatus: 'Repair complete · checks underway', meters: 32, etr: '09:25', phases: [['Travel ✓', 27, true], ['Repair ✓', 54, true], ['Checks', 19]], current: 81 },
];

const messages = [
  { time: '8:50', source: 'Field crew · Original', body: '“Tree leaning on the line.”', note: 'Crew arrival report · 8:50', quote: true },
  { time: '8:51', source: 'Field operations · Summary', body: 'Tree discovered. Removal and inspection expected; ETR 9:55.', note: 'Based on field crew report · 8:50 ↑' },
  { time: '8:52', source: 'Dispatch · Internal', body: 'Keep Matheson Gas informed of the 9:55 estimate.' },
  { time: '9:10', source: 'Field crew · Original', body: '“Need to replace a broken insulator on pole number 1840-31-0008, need to get part from truck 357.”', quote: true },
  { time: '9:13', source: 'Field operations · Summary', body: 'Repair scope expanded. Part located on Truck 357; ETR revised to 10:40.', note: 'Based on original field report · 9:10 ↑' },
];

const state = { page: 'outages', view: 'cards', selected: 'tree', sidebar: true, panel: false, tab: 'internal', drafts: [], expanded: new Set(), toast: '' };
const recent = [
  ['Heritage outage', 'zap', 'tree'], ['Why did the ETR change?', 'search', 'tree'],
  ['Tree-related outage history', 'search', 'tree'], ['Crew availability', 'zap', 'tree'],
  ["Last week's restorations", 'search', 'tree'],
];
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const selected = () => incidents.find((item) => item.id === state.selected) || incidents[0];

function sidebar() {
  const collapsed = !state.sidebar;
  return `<aside class="sidebar ${collapsed ? 'collapsed' : ''}">
    <div class="brand-row">${collapsed ? '' : '<strong>Wake Electric</strong>'}<button class="icon-button collapse-button" data-action="sidebar" aria-label="${collapsed ? 'Expand' : 'Collapse'} sidebar">${icon(collapsed ? 'panel-left-open' : 'panel-left-close')}</button></div>
    <nav class="nav-primary" aria-label="Main navigation">
      <button class="nav-item ${state.page === 'home' ? 'active' : ''}" data-page="home" title="Home">${icon('house')}<span>Home</span></button>
      <button class="nav-item ${state.page === 'files' ? 'active' : ''}" data-page="files" title="Files">${icon('folder')}<span>Files</span></button>
      <button class="nav-item ${state.page === 'outages' || state.page === 'detail' ? 'active' : ''}" data-page="outages" title="Chats">${icon('message-square')}<span>Chats</span></button>
      <button class="nav-item sub-item" data-action="new-chat" title="New chat"><span class="badge">${icon('plus')}</span><span>New chat</span></button>
      <div class="recent">${recent.map(([label, type, id]) => `<button class="nav-item sub-item" data-incident="${id}" title="${escapeHtml(label)}"><span class="badge">${icon(type)}</span><span>${escapeHtml(label)}</span></button>`).join('')}</div>
    </nav>
    <nav class="nav-bottom" aria-label="Account navigation"><div class="nav-divider"></div><button class="nav-item" data-page="settings" title="Settings">${icon('settings')}<span>Settings</span></button><button class="nav-item" data-page="account" title="Account">${icon('account')}<span>Account</span></button></nav>
  </aside>`;
}

function journey(item, compact = false) {
  return `<div class="journey ${compact ? 'journey-compact' : ''}"><div class="phase-bar">${item.phases.map(([label, width, done, unresolved]) => `<span class="phase ${done ? 'done' : ''} ${unresolved ? 'unresolved' : ''}" style="flex:${width}" title="${escapeHtml(label)}"></span>`).join('')}<span class="current" style="left:${item.current}%"></span></div><div class="phase-labels">${item.phases.map(([label]) => `<span>${escapeHtml(label)}</span>`).join('')}</div></div>`;
}

function card(item, index) {
  return `<button class="incident-card ${item.priority ? 'priority' : ''} ${index === 0 ? 'featured' : ''}" data-incident="${item.id}" aria-label="Open ${item.title} incident">
    <div class="card-top"><h2>${item.title}</h2><p class="desktop-status">${item.status}</p><p class="mobile-status">${item.mobileStatus}</p></div>
    <div class="card-bottom"><div class="card-facts"><strong>${item.meters} meters</strong><span>ETR ${item.etr}</span></div>${journey(item)}</div>
  </button>`;
}

function composer() {
  const placeholder = state.page === 'outages' && !window.matchMedia('(max-width:700px)').matches ? 'Ask..' : 'Message outage team…';
  return `<form class="composer" id="composer"><div class="composer-box"><input id="message-input" name="message" type="text" autocomplete="off" aria-label="Message" placeholder="${placeholder}" /><button type="button" class="voice-button" data-action="voice">${icon('mic')}<span>Use voice</span></button><button type="submit" class="send-button">Send ↑</button></div><small>Accio is Ai and can make mistakes</small></form>`;
}

function header() { return `<header class="page-header"><div><h1>Active outages</h1><strong class="impact-summary"><span class="desktop-summary">9 active · 1,870 impacted meters</span><span class="mobile-summary">8 active · 1,852 meters impacted</span></strong></div><div class="view-switch" role="group" aria-label="View"><button data-view="cards" class="${state.view === 'cards' ? 'on' : ''}">Cards</button><button data-view="list" class="${state.view === 'list' ? 'on' : ''}">List</button></div></header>`; }

function list() {
  const active = incidents.filter((i) => i.id !== 'lightning' && i.id !== 'insulator');
  const queued = incidents.filter((i) => i.id === 'lightning' || i.id === 'insulator');
  const row = (item) => `<button class="table-row" data-incident="${item.id}"><div><strong>${item.title}</strong><small>${item.status}</small></div><strong>${item.meters} meters</strong><span>ETR ${item.etr}</span>${journey(item, true)}</button>`;
  return `<div class="incident-table"><div class="table-columns"><span>Fault / status</span><span>Impact</span><span>ETR</span><span>Work state</span></div><div class="table-section"><strong>Active incidents <b>6</b></strong><span>Crews on site or blocked after diagnosis</span></div>${active.map(row).join('')}<div class="table-section"><strong>Queued incidents <b>3</b></strong><span>Not yet traveling or assigned</span></div>${queued.map(row).join('')}<button class="table-row sample-row" data-action="sample"><div><strong>Stress-test queue sample</strong><small>12 additional queued incidents · 1,852 total meters</small></div><strong>1,852 meters</strong><span>ETR varies</span><span class="sample-actions">Queue · 12 more<br />Search · Filter · Continue</span></button></div>`;
}

function outages() { return `<main class="main-content">${header()}<div class="main-scroll">${state.view === 'cards' ? `<div class="incident-grid">${incidents.map(card).join('')}</div>` : list()}</div>${composer()}</main>`; }

function home() { return `<main class="main-content empty-main"><div class="empty-message"><h1>Power’s all up</h1><p>No active outages reported. New incidents will appear here when reported.</p><small>${icon('feed-dot')} Last received 09:14:52 · 8 seconds ago</small></div>${composer()}</main>`; }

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
  return `<main class="main-content detail-main"><div class="detail-content"><div class="detail-nav"><button data-page="outages">← All outages</button><button data-action="next">Next incident ↓</button></div><h1>${item.title}</h1><p class="crew-line">Crew · Chase Kearney · Nate Reichel · Luke Retzloff</p><button class="detail-summary" data-action="panel"><div><span>${item.meters} meters</span><span>ETR ${item.id === 'tree' ? '9:55 → 10:40' : item.etr}</span></div><strong>${item.title} · ${item.status.toLowerCase()}</strong></button>${messagesMarkup()}${contextSections()}</div>${composer()}</main>`;
}

function panel() {
  const item = selected();
  return `<div class="panel-scrim" data-action="panel-close"></div><aside class="conversation-panel" aria-label="Selected conversation"><header><span>Selected · Conversation</span><button data-action="panel-close">Close ×</button></header><div class="panel-scroll"><div class="pinned"><small>Pinned · Current understanding</small><h2>${item.title}</h2><strong>${item.id === 'tree' ? 'Awaiting replacement part' : item.status}</strong><div><strong>${item.meters} meters</strong><span>ETR ${item.etr}</span></div><small>Was 9:55 · broken insulator found at 9:10</small><p>Delivery, repair completion, switching and service restoration not confirmed.</p></div>${messagesMarkup(true)}${contextSections(true)}</div><form id="panel-composer" class="panel-composer"><input name="message" placeholder="Message outage team…" aria-label="Message outage team" /><button type="submit">Send ↑</button><small>Review before sending · dispatch owns decisions</small></form></aside>`;
}

function placeholder(page) { const names = { files: 'Files', settings: 'Settings', account: 'Account' }; return `<main class="main-content placeholder-main"><h1>${names[page]}</h1><p>This destination is a placeholder in the prototype.</p>${composer()}</main>`; }

function render() {
  document.querySelector('#app').innerHTML = `<div class="app-shell">${sidebar()}${state.page === 'outages' ? outages() : state.page === 'home' ? home() : state.page === 'detail' ? detail() : placeholder(state.page)}</div>${state.panel ? panel() : ''}${state.toast ? `<div class="toast" role="status">${escapeHtml(state.toast)}</div>` : ''}`;
}

function toast(message) { state.toast = message; render(); window.setTimeout(() => { state.toast = ''; render(); }, 2600); }
document.addEventListener('click', (event) => {
  const target = event.target.closest('button, .panel-scrim'); if (!target) return;
  if (target.dataset.page) { state.page = target.dataset.page; state.sidebar = true; state.panel = false; render(); return; }
  if (target.dataset.incident) { state.selected = target.dataset.incident; state.page = 'detail'; state.sidebar = false; state.panel = false; render(); return; }
  if (target.dataset.view) { state.view = target.dataset.view; render(); return; }
  if (target.dataset.tab) { state.tab = target.dataset.tab; render(); return; }
  if (target.dataset.expand) { state.expanded.has(target.dataset.expand) ? state.expanded.delete(target.dataset.expand) : state.expanded.add(target.dataset.expand); render(); return; }
  switch (target.dataset.action) {
    case 'sidebar': state.sidebar = !state.sidebar; render(); break;
    case 'new-chat': state.page = 'home'; render(); document.querySelector('#message-input')?.focus(); break;
    case 'panel': state.panel = true; render(); break;
    case 'panel-close': state.panel = false; render(); break;
    case 'next': state.selected = incidents[(incidents.findIndex((i) => i.id === state.selected) + 1) % incidents.length].id; render(); break;
    case 'voice': toast('Voice input is not connected in this prototype.'); break;
    case 'sample': toast('Additional sample incidents are not included in this prototype.'); break;
  }
});
document.addEventListener('submit', (event) => {
  if (event.target.id !== 'composer' && event.target.id !== 'panel-composer') return;
  event.preventDefault(); const input = event.target.elements.message; const body = input.value.trim(); if (!body) return;
  state.drafts.push({ time: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }), source: 'You · Draft', body });
  state.page = 'detail'; state.tab = 'internal'; render();
});
render();
window.addEventListener('resize', () => {
  const input = document.querySelector('#message-input');
  if (input && state.page === 'outages') input.placeholder = window.matchMedia('(max-width:700px)').matches ? 'Message outage team…' : 'Ask..';
});
