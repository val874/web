import {renderWorkspaceShell} from './app-shell-view.js?v=prototype-core-type235';
import {setLayoutValues,releaseLayoutRules} from './runtime-layout.js?v=prototype-core-type235';
import {captureInputFocus,restoreInputFocus,scrollPosition,restoreScroll} from './render-lifecycle.js?v=prototype-core-type235';
import {createBrowserStorage} from './browser-storage.js?v=prototype-core-type235';
import {prepareWorkspaceChats} from './storage-migrations.js?v=prototype-core-type235';
import {restoreNavigation,navigationSnapshot,rolesForOnboarding,validDate} from './navigation-state.js?v=prototype-core-type235';
import { createWorkspacePages } from './workspace-pages.js?v=prototype-core-type235';
import { createCalendarViews } from './calendar-view.js?v=prototype-core-type235';
import { createVoiceController } from './voice-controller.js?v=prototype-core-type235';
import { renderOnboarding, createOnboardingVoice, connectOnboardingPreview, connectOnboardingEffect, onboardingExample, revealWorkspace, completeOnboarding, ONBOARDING_EXAMPLE } from './onboarding-view.js?v=prototype-core-type235';
import { normalizeAppearance, applyAppearance, appearanceSettings } from './appearance.js?v=prototype-core-type235';
import { applyWeatherAppearance } from './weather-background.js?v=prototype-core-type235';
import { outageQueue, compareOutageImpact } from './queue-view.js?v=prototype-core-type235';
import { openOutageMap, closeOutageMap, selectMapEquipment, inspectMapMember, closeMapInspector } from './map-interactions.js?v=prototype-core-type235';
import { renderMessage, messageAction, positionMessageSources } from './message-view.js?v=prototype-core-type235';
import { renderComposer, composerSurface, sizeComposers } from './composer-view.js?v=prototype-core-type235';
import { projectTimeline } from './timeline-model.js?v=prototype-core-type235';
import { connectUpdatesScroll } from './updates-scroll.js?v=prototype-core-type235';
import { memberCollection, memberCommunicationHistory } from './member-view.js?v=prototype-core-type235';
import { createTimelineRenderer } from './timeline-view.js?v=prototype-core-type235';
import { escapeHtml } from './ui-utils.js?v=prototype-core-type235';
import { renderOutageSummary, mountOutageProgress, workflowFor, workflowLabel, statusFor, outageState, etrText, etrRevision, etrRevisionMarkup, compactEta, etrAccessible, journey, cardEtr, outageProgress, mobilePinnedProgress, outageCardContents, card, estimateMinutes } from './outage-presentation.js?v=prototype-core-type235';
import { createMapWorkspace } from './map-workspace.js?v=prototype-core-type235';
import {
  incidents as incidentTemplates,
  responsePeople,
  currentDate,
  serviceCaseDate,
  serviceCase,
  serviceMessages,
  faultSearchMessages,
  memberActivity,
  memberSmsUpdates,
  memberMessageSuggestions,
  sampleMembers,
  serviceMember,
  scenarioCounts,
  hourlyPeaks,
  workflowColumns,
  messages,
  incidentBriefs,
} from './mock-data.js?v=prototype-core-type235';

import { MODEL_VERSION, DEFAULT_CLOCK, SCENARIO_DATE, CLOCK_CHOICES, minutes, stamp, displayTime, lifecycles, snapshot, eventsFor, communicationsFor, equipmentFor, membersFor, teamSnapshot } from './outage-model.js?v=prototype-core-type235';
const storage=createBrowserStorage(window);
function readEnrichmentStore() { return storage.read('enrichment'); }
const enrichmentStore = readEnrichmentStore();
const prototypeTesting = ['localhost','127.0.0.1'].includes(location.hostname) && new URLSearchParams(location.search).has('prototypeTesting');
let demoClock = prototypeTesting && CLOCK_CHOICES.includes(enrichmentStore.clock) ? enrichmentStore.clock : DEFAULT_CLOCK;
const incidents = incidentTemplates.map(item => snapshot({...item,canonicalSummary:item.canonicalSummary || incidentBriefs[item.id]}, demoClock));
const localEvents = enrichmentStore.events || {};
function saveEnrichment() { return storage.write('enrichment',{version:MODEL_VERSION,clock:demoClock,events:localEvents}); }
function modelEvents(item) { return [...eventsFor(item), ...(localEvents[item.id] || []).filter(e => minutes(e.time) <= minutes(demoClock))].sort((a,b)=>minutes(a.time)-minutes(b.time)); }
function refreshSnapshots() {
 incidents.splice(0, incidents.length, ...incidentTemplates.map(template => {
  const item = snapshot({...template,canonicalSummary:template.canonicalSummary || incidentBriefs[template.id]},demoClock);
  const correction = (localEvents[item.id] || []).filter(e=>e.acceptedSummary && minutes(e.time)<=minutes(demoClock) && minutes(e.time)>=minutes(item.summaryAt || '00:00')).at(-1);
  if(correction) { item.canonicalSummary=correction.acceptedSummary; item.status=correction.acceptedHeadline || item.status; item.mobileStatus=item.status; }
  return item;
 }));
}
refreshSnapshots();
function exampleClockControl() { if (!prototypeTesting) return ''; return `<label class="example-clock"><span>Example time · November 9</span><select data-example-clock aria-label="Example time on November 9">${CLOCK_CHOICES.map(time=>`<option value="${time}" ${demoClock===time?'selected':''}>${displayTime(time)}</option>`).join('')}</select></label>`; }
function localEvent(item, category, title, description, extra={}) {
 const id=`local-${Date.now()}-${Math.random().toString(36).slice(2,6)}`;
 const record={id,outageId:item.id,time:demoClock,occurredAt:stamp(demoClock),receivedAt:stamp(demoClock),prototypeRecordedAt:new Date().toISOString(),category,title,description,source:{system:`${state.email || 'Prototype user'} · ${state.role}`,recordId:id,verification:'Manual prototype record'},equipmentIds:[],changes:[],evidence:[],...extra};
 (localEvents[item.id] ||= []).push(record); saveEnrichment(); return record;
}

const A = (name) => `./assets/${name}.svg`;
const icon = (name, cls = '') => `<img class="icon ${cls}" src="${A(name)}" alt="" />`;
const productName = 'Outage Intelligence';

function readTeamStore() { return storage.read('teams'); }
const teamOverrides = readTeamStore();
function saveTeams() { return storage.write('teams',teamOverrides); }
function teamFor(item) {
  const base = incidents.find((incident) => item.id === incident.id || item.title.includes(incident.title));
  const template = responsePeople[item.caseType === 'service' ? 'member-service' : base?.id] || {crews:[],additionalPeople:[]};
  const accepted=teamSnapshot(item);
  const override=teamOverrides[item.id];
  if(accepted && override)return {...override,crews:override.crews.map(crew=>({...crew,activity:item.activity || crew.activity,stage:item.workflow}))};
  return override || accepted || template;
}
function editableTeam(item) {
  if (!teamOverrides[item.id]) teamOverrides[item.id] = structuredClone(teamFor(item));
  return teamOverrides[item.id];
}

function readMemberMessages() { return storage.read('memberMessages'); }
const savedMemberMessages = readMemberMessages();
const scenarioCache = new Map();
const dayInfo = (date) => date === serviceCaseDate ? { kind: 'service', count: 0, serviceCount: 1 }
  : date === currentDate ? { kind: 'current', count: incidents.filter(item=>item.detected !== false).length }
  : Object.hasOwn(scenarioCounts, date) ? { kind: 'scenario', count: scenarioCounts[date] }
  : { kind: 'unavailable', count: null };
function dayIncidents() {
  const { kind, count } = dayInfo(state.day);
  if (kind === 'current') return incidents.filter(item=>item.detected !== false);
  if (kind === 'service') return [serviceCase];
  if (kind !== 'scenario') return [];
  if (!scenarioCache.has(state.day)) scenarioCache.set(state.day, Array.from({ length: count }, (_, index) => {
    const template = incidentTemplates[index % incidentTemplates.length];
    const meters=(index * 37 % 870) + 8; const restoredCount=template.restored?meters:Math.round(meters*(template.restoredCount || 0)/template.meters);
    return { ...template, status: 'Detailed reports are unavailable for this date.', mobileStatus: 'Detailed reports are unavailable for this date.', id: `scenario-${state.day}-${index}`, title: `Outage ${String(index + 1).padStart(3, '0')} · ${template.title}`, meters, metersStillOut:meters-restoredCount,restoredCount, canonicalSummary:`This illustrative outage record originally affected ${meters} members. ${restoredCount} services are recorded restored and ${meters-restoredCount} remain out. Detailed equipment and field evidence are not linked to this historical example.`, etr: index % 3 === 0 ? '0–1 hr from report' : '1–4 hr from report', etrType: 'historical', previousEtr: null, demo: true };
  }));
  return scenarioCache.get(state.day);
}
const shiftDate = (date, amount) => { const value = new Date(`${date}T12:00:00Z`); value.setUTCDate(value.getUTCDate() + amount); return value.toISOString().slice(0, 10); };

function briefFor(item) {
  if (item.canonicalSummary) return item.canonicalSummary;
  const base = incidents.find((incident) => item.id === incident.id || item.title.includes(incident.title));
  const narrative = incidentBriefs[base?.id] || `Field diagnosis has not been provided for this outage. ${statusFor(item)}`;
  return [narrative, base?.downstreamImpact].filter(Boolean).join(' ');
}

function readDemoAccount() { return storage.read('account'); }
const savedAccount = readDemoAccount();
function readFeedbackStore() { return storage.read('feedback',[]); }
function readChatStore() { return storage.read('chats'); }
const savedChats = readChatStore();
const savedWorkspaceChats=prepareWorkspaceChats(savedChats,{currentDate,persist:chats=>storage.write('chats',chats)});
const connectorDefinitions = [
  { id: 'oms', name: 'OMS', description: 'Outage records, status, restoration estimates, and crew assignments.', source: 'Outage management system', ageMinutes: 8 },
  { id: 'gis', name: 'GIS', description: 'Feeder routes, poles, service territory, and outage locations.', source: 'Geographic information system', ageMinutes: 23 },
  { id: 'network', name: 'Network connectivity', description: 'Network health and connection signals for affected areas.', source: 'Connectivity monitoring', ageMinutes: 4 },
];
const connectorTimes = Object.fromEntries(connectorDefinitions.map((connector) => [connector.id, Date.now() - connector.ageMinutes * 60_000]));
const connectorChecking = new Set();
function readNavigation() { return storage.read('navigation'); }
function readProjects() { return storage.read('projects',[]).filter(item=>item&&typeof item.id==='string'&&typeof item.name==='string'); }
const state = {
  fullName:typeof savedAccount.name==='string'?savedAccount.name:'',
  profileEmail:savedAccount.email||'',
  profileCompleted:savedAccount.profileCompleted===true,
  onboardingIndex:0,
  onboardingDraft:onboardingExample(savedAccount.role),
  onboardingDraftKind:'example',
  appearance: normalizeAppearance(savedAccount.appearance||{theme:'weather'}),
  page: savedAccount.signedIn === true ? (savedAccount.role ? 'home' : 'onboarding') : 'onboarding',
  rangeStart: currentDate,
  day: currentDate,
  view: 'cards',
  viewOverride: false,
  calendarOpen: false,
  calendarMode: 'day',
  calendarMonth: currentDate.slice(0, 7),
  calendarStart: null,
  outageNavOpen: true,
  stormStep: 0,
  mapPanel: window.innerWidth > 700,
  mapLayers: { outages: true, trucks: true, feeders: true, weather: true },
  pageIndex: 0,
  query: '',
  statusFilter: 'all',
  sort: 'impact',
  selected: 'tree',
  focusedFaultCandidate: 'A',
  lastOutageView: 'detail',
  sidebar: false,
  navPeek: false,
  mobileNav: false,
  panel: false,
  chatContextExpanded: false,
  workspaceArtifact: null,
  workspaceContextVisible: true,
  chatContextTab: 'timeline',
  tab: 'internal',
  teamAction: null,
  personProfile: null,
  signedIn: savedAccount.signedIn === true,
  email: savedAccount.email || '',
  role: savedAccount.role || null,
  outageDrafts: savedChats.outageDrafts || {},
  outageChats: savedChats.outageChats || {},
  chatContexts: savedChats.chatContexts || {},
  chatDrafts: savedChats.chatDrafts || [],
  workspaceChats: savedWorkspaceChats,
  activeWorkspaceChatId: savedChats.activeWorkspaceChatId || null,
  chatMeta: savedChats.meta || {},
  summaryUpdates: savedChats.summaryUpdates || {},
  memberMessages: savedMemberMessages,
  projects: readProjects(),
  activeProjectId: null,
  createProjectOpen: false,
  feedback: readFeedbackStore(),
  chatMenu: null,
  expanded: new Set(),
  toast: '',
};
for (const record of Object.values(state.memberMessages)) {
 if (record.schemaVersion !== MODEL_VERSION) {
  for (const message of record.sent || []) { message.status = 'Copied'; message.published = false; message.legacy = true; }
  record.schemaVersion = MODEL_VERSION;
  record.legacyDraft = record.draft || record.legacyDraft || ''; record.draft = ''; record.pending = false;
 }
}
state.focusedFaultCandidate = incidents.find(x=>x.id===state.selected)?.primaryCandidate || 'A';
const dismissedMemberUpdates = new Set();
for(const item of incidents)if(state.chatContexts[item.id])state.chatContexts[item.id].title=item.title;
const savedNavigation = readNavigation();
restoreNavigation(state,savedNavigation,{width:window.innerWidth,dayIncidents,incidents,workflowColumns});
function saveNavigation() { return storage.write('navigation',navigationSnapshot(state)); }
function saveProjects() { return storage.write('projects',state.projects); }
const activeProject = () => state.projects.find((project) => project.id === state.activeProjectId);
function memberMessageState(item) {
 const saved = state.memberMessages[item.id];
 const fixture = communicationsFor(item).at(-1);
 const suggestion = lifecycles[item.id] ? (fixture && fixture.status !== 'Sent' ? {text:fixture.text,id:fixture.id} : null) : memberMessageSuggestions[item.id];
 return {pending:!dismissedMemberUpdates.has(item.id) && (saved?.pending || !!suggestion), mode:suggestion?'suggested':'manual', draft:saved?.draft || suggestion?.text || '', sent:saved?.sent || [], schemaVersion:MODEL_VERSION, relatedEventId:fixture?.relatedEventId, ...saved, pending:!dismissedMemberUpdates.has(item.id) && ((!!saved?.pending && !(fixture?.status==='Sent' && saved?.draft===fixture.text)) || !!suggestion), draft:saved?.draft || suggestion?.text || ''};
}
function editableMemberMessageState(item) {
  if (!state.memberMessages[item.id]) state.memberMessages[item.id] = structuredClone(memberMessageState(item));
  return state.memberMessages[item.id];
}
function saveMemberMessages() { return storage.write('memberMessages',state.memberMessages); }
function sendMemberMessagePreview(item, body) {
 if (!body) return;
 const message=editableMemberMessageState(item); message.sent ||= [];
 let update=message.sent.find(x=>x.text===body&&x.status==='Copied');
 if(!update) {
  message.sent.filter(x=>x.status==='Copied').forEach(x=>x.status='Superseded');
  update={id:communicationsFor(item).find(c=>c.text===body)?.id || `COMM-LOCAL-${Date.now()}`,text:body,time:demoClock,preparedAt:demoClock,copiedAt:demoClock,status:'Copied',published:false,audience:item.metersStillOut ?? item.meters,relatedEventId:message.relatedEventId};
  message.sent.push(update);
  localEvent(item,'communication','Member message copied',`Message copied for ${update.audience} targeted members. Publication is not confirmed.`,{communicationId:update.id,communicationStatus:'Copied',original:body,relatedEventId:update.relatedEventId});
 }
 message.draft=body;message.pending=true;message.schemaVersion=MODEL_VERSION;
 saveMemberMessages();render();
}
function saveChats() { return storage.write('chats',{ outageDrafts: state.outageDrafts, outageChats: state.outageChats, chatContexts: state.chatContexts, chatDrafts: state.chatDrafts, workspaceChats: state.workspaceChats, activeWorkspaceChatId: state.activeWorkspaceChatId, meta: state.chatMeta, summaryUpdates: state.summaryUpdates }); }
function saveDemoAccount() { return storage.write('account',{ signedIn: state.signedIn, email: state.email, name:state.fullName, profileCompleted:state.profileCompleted, role: state.role, appearance: state.appearance }); }
function saveFeedback() { return storage.write('feedback',state.feedback); }
const roles = [
  { id: 'dispatch', name: 'Dispatch', summary: 'Coordinate restoration and control outbound updates.', capabilities: ['Post internal messages', 'Approve member notifications', 'View outage history'] },
  { id: 'field', name: 'Field operations', summary: 'Report what crews observe and how repairs are progressing.', capabilities: ['Report field observations', 'Post internal messages', 'View outage history'] },
  { id: 'support', name: 'Customer support', summary: 'Answer member questions using approved outage information.', capabilities: ['Draft member updates', 'View approved notifications', 'View outage history'] },
  { id: 'leadership', name: 'Operations leadership', summary: 'Review the system picture and prepare operational reports.', capabilities: ['Create reports', 'View outage history', 'View approved notifications'] },
];
const selected = () => dayIncidents().find((item) => item.id === state.selected) || incidents.find((item) => item.id === state.selected) || incidents[0];
function selectOutage(id) {
  if (!dayIncidents().some((item) => item.id === id) && !incidents.some((item) => item.id === id)) return;
  if (state.selected !== id) { state.teamAction = null; state.assetSelection = null; state.mapSelectedAsset=null;state.mapAssetInspected=false;state.mapNetworkExpanded=false;state.mapNetworkBranches={}; state.memberSelection = null; state.memberQuery = ''; state.memberPage = 0; state.memberFilters={};state.memberSort=null;state.memberFilterOpen=null; state.focusedFaultCandidate = incidents.find(x=>x.id===id)?.primaryCandidate || 'A'; }
  state.selected = id;
}
function setRange(start, end) {
  if (!validDate(start) || !validDate(end) || start > end) return;
  state.rangeStart = start;
  state.day = end;
  state.stormStep = 0;
  if ((dayInfo(end).count ?? Infinity) <= 2) { state.view = 'cards'; state.viewOverride = false; }
  else if (!state.viewOverride) state.view = dayInfo(end).count > 12 ? 'list' : 'cards';
  state.pageIndex = 0;
  state.query = '';
  state.statusFilter = 'all';
  state.page = 'home';
  state.mobileNav = false;
  state.calendarOpen = false;
  state.calendarStart = null;
  render();
}
const {shiftMonth,calendarMonth,rangeCalendar}=createCalendarViews({state,dayInfo,hourlyPeaks,formatDate:date=>formatDate(date)});

function chatEntries() {
  return [
    ...Object.entries(state.outageChats).filter(([, drafts]) => drafts.length).map(([id]) => ({ key: `outage-${id}`, label: `${state.chatContexts[id]?.title || id} chat`, open: `data-chat-incident="${escapeHtml(id)}"`, active: state.page === 'outage-chat' && state.selected === id })),
    ...Object.entries(state.workspaceChats).sort(([, a], [, b]) => (b.createdAt || 0) - (a.createdAt || 0)).map(([id, chat]) => ({ key: `workspace-${id}`, label: chat.title || 'All outages chat', open: `data-workspace-chat="${escapeHtml(id)}"`, active: state.page === 'workspace-chat' && state.activeWorkspaceChatId === id })),
  ].filter((entry) => !state.chatMeta[entry.key]?.deleted).map((entry) => ({ ...entry, meta: state.chatMeta[entry.key] || {} }));
}
function sidebar() {
  const mobile = window.matchMedia('(max-width:700px)').matches;
  const collapsed = !state.sidebar && !state.navPeek && !mobile;
  const entries = chatEntries();
  if (state.role === 'dispatch') {
    for (const item of dayIncidents().filter((item) => item.caseType !== 'service' && memberMessageState(item).pending)) {
      const key = `outage-${item.id}`;
      const update = memberMessageState(item).draft;
      const existing = entries.find((entry) => entry.key === key);
      const meta = { ...(state.chatMeta[key] || {}), unread: state.chatMeta[key]?.seenUpdate !== update };
      const request = { key, label: item.title, open: `data-recent-outage="${escapeHtml(item.id)}"`, active: state.selected === item.id && ['detail', 'outage-chat', 'member', 'outage-map', 'crew'].includes(state.page), meta };
      if (existing) Object.assign(existing, request);
      else entries.unshift(request);
    }
  }
  const chatRow = (entry) => {
    const label = entry.meta.name || entry.label;
    return `<div class="chat-row ${entry.meta.unread ? 'unread' : ''}" data-chat-key="${escapeHtml(entry.key)}"><button class="nav-item chat-link ${entry.active ? 'active' : ''}" ${entry.open} title="${escapeHtml(label)}" aria-label="Open chat: ${escapeHtml(label)}${entry.meta.unread ? ', unread' : ''}"><span class="sidebar-item-title"><i class="sidebar-attention-dot ${entry.meta.unread ? '' : 'is-empty'}" aria-hidden="true"></i><span>${escapeHtml(label)}</span></span></button><div class="chat-row-actions"><button type="button" class="chat-more" data-chat-command="menu" data-chat-key="${escapeHtml(entry.key)}" title="More chat actions" aria-label="More actions for ${escapeHtml(label)}">···</button></div></div>`;
  };
  const group = (title, items) => items.length ? `<div class="chat-group"><h2>${title}</h2>${items.map(chatRow).join('')}</div>` : '';
  const pinned = entries.filter((entry) => entry.meta.pinned && !entry.meta.archived);
  const recentChats = entries.filter((entry) => !entry.meta.pinned && !entry.meta.archived);
  const outagePage = ['detail', 'outage-map', 'member', 'crew', 'outage-chat'].includes(state.page);
  return `<aside class="sidebar ${collapsed ? 'collapsed' : ''} ${state.navPeek ? 'peek' : ''} ${state.mobileNav ? 'mobile-open' : ''}" id="app-sidebar">
    <div class="brand-row">${collapsed ? '' : `<strong>${productName}</strong>`}<button class="icon-button collapse-button" data-action="${mobile ? 'mobile-nav' : 'sidebar'}" aria-label="${mobile ? 'Close navigation' : state.navPeek ? 'Keep navigation open' : `${collapsed ? 'Expand' : 'Collapse'} sidebar`}">${icon(mobile ? 'ph-x' : collapsed || state.navPeek ? 'panel-left-open' : 'panel-left-close')}</button></div>
    <nav class="nav-primary" aria-label="Main navigation">
      <button class="nav-item ${state.page === 'home' || outagePage ? 'active' : ''}" data-page="home" data-tooltip="Outages" aria-label="Outages">${icon('ph-house')}<span>Outages</span></button>
      <button class="nav-item ${['projects', 'project'].includes(state.page) ? 'active' : ''}" data-page="projects" data-tooltip="Projects" aria-label="Projects">${icon('ph-folder')}<span>Projects</span></button>
      <button class="nav-item new-chat ${state.page === 'new-chat' ? 'active' : ''}" data-action="new-chat" data-tooltip="New chat" aria-label="New chat">${icon('ph-plus')}<span>New chat</span></button>
      ${pinned.length || recentChats.length ? `<div class="chat-section"><div class="sidebar-recent-heading"><h2>Recent</h2></div>${group('Pinned', pinned)}${recentChats.map(chatRow).join('')}</div>` : ''}
    </nav>
    <div class="nav-bottom"><button class="nav-item ${['account', 'help', 'connectors'].includes(state.page) ? 'active' : ''}" data-page="account" data-tooltip="Account" aria-label="Account">${icon('account')}<span>Account</span></button></div>
  </aside>`;
}
function chatMenu() {
  if (!state.chatMenu) return '';
  const { key, x, y } = state.chatMenu;
  const meta = state.chatMeta[key] || {};
  return `<div class="chat-actions-menu" role="menu" aria-label="Chat actions"><button type="button" role="menuitem" data-chat-command="rename" data-chat-key="${escapeHtml(key)}">Rename</button><button type="button" role="menuitem" data-chat-command="pin" data-chat-key="${escapeHtml(key)}">${meta.pinned ? 'Unpin' : 'Pin'}</button><button type="button" role="menuitem" data-chat-command="unread" data-chat-key="${escapeHtml(key)}">${meta.unread ? 'Mark as read' : 'Mark as unread'}</button><button type="button" role="menuitem" data-chat-command="archive" data-chat-key="${escapeHtml(key)}">${meta.archived ? 'Restore from archive' : 'Archive'}</button><button type="button" role="menuitem" class="chat-delete" data-chat-command="delete" data-chat-key="${escapeHtml(key)}">Permanently delete</button></div>`;
}

function composerDraftKey() {
  return ['detail', 'outage-chat', 'outage-map', 'member', 'crew'].includes(state.page) ? `outage-${state.selected}`
    : state.page === 'workspace-chat' ? `workspace-${state.activeWorkspaceChatId}` : state.activeProjectId && state.page === 'new-chat' ? `project-${state.activeProjectId}` : 'all-outages';
}
function composer() {
  const outage = state.page === 'detail' || state.page === 'outage-chat' || state.page === 'outage-map' || state.page === 'member' || state.page === 'crew';
  const placeholder = outage ? state.page==='detail' ? 'Message the outage team…' : `Ask about ${selected().title}…` : activeProject() && ['new-chat', 'workspace-chat'].includes(state.page) ? `Ask with ${activeProject().name} context…` : 'Ask about outages…';
  const location = state.page === 'outage-map';
  const memberUpdate = (state.page === 'detail' || state.page === 'member' || state.page === 'outage-chat') && state.role === 'dispatch' ? memberComposerSuggestion(selected()) : '';
  return renderComposer({placeholder:location?'Send a field update from this location…':placeholder,label:outage?(state.page==='detail'?'Message the outage team':'Private message to Accio about this outage'):'Ask about outages',draft:state.composerDrafts?.[composerDraftKey()]||'',memberUpdate,voiceIcon:icon('mic'),jump:state.page==='detail'});
}

function memberComposerSuggestion(item) {
 const message=memberMessageState(item); if(!message.pending || !message.draft)return '';
 const audience=item.metersStillOut ?? item.meters;
 return `<div class="member-suggestion-heading" aria-label="Member update ready"><div><span>MEMBER UPDATE · ${message.sent.some(x=>x.text===message.draft&&x.status==='Copied')?'COPIED':'READY'}</span><h3>Update for ${audience.toLocaleString()} members</h3></div><button type="button" data-member-message-action="dismiss" aria-label="Close member update">×</button></div><label class="member-edit-label" for="member-inline-text">Edit message</label><textarea id="member-inline-text" name="message" maxlength="500" rows="3" required>${escapeHtml(message.draft)}</textarea>`;
}

function sizeMemberComposer() { sizeComposers(); }

const formatDate = (date) => new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`));
const formatRange = () => state.rangeStart === state.day ? formatDate(state.day) : `${formatDate(state.rangeStart)} – ${formatDate(state.day)}`;
const formatRangeLabel = () => {
  const start = state.rangeStart;
  const end = state.day;
  if (start === end) return formatDate(end);
  if (start.slice(0, 7) === end.slice(0, 7)) return `${formatDate(start).replace(/, \d{4}$/, '')}–${Number(end.slice(8))}, ${end.slice(0, 4)}`;
  if (start.slice(0, 4) === end.slice(0, 4)) return `${formatDate(start).replace(/, \d{4}$/, '')} – ${formatDate(end)}`;
  return formatRange();
};
const outageHistoryTitle = () => state.rangeStart === state.day
  ? `${new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${state.day}T12:00:00Z`))} outages`
  : `${formatRangeLabel()} outages`;
function layoutSwitch() {
  return `<div class="view-switch" role="group" aria-label="Layout"><button data-view="cards" class="${state.view === 'cards' ? 'on' : ''}" aria-pressed="${state.view === 'cards'}">Cards</button><button data-view="list" class="${state.view === 'list' ? 'on' : ''}" aria-pressed="${state.view === 'list'}">List</button><button data-view="weather" class="${state.view === 'weather' ? 'on' : ''}" aria-pressed="${state.view === 'weather'}">Map</button></div>`;
}
function mobileLayoutSwitch() {
  return `<div class="mobile-view-switch" role="group" aria-label="Mobile layout"><button type="button" data-view="cards" class="${state.view === 'cards' ? 'on' : ''}" aria-label="Cards view" title="Cards view" aria-pressed="${state.view === 'cards'}"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg></button><button type="button" data-view="weather" class="${state.view === 'weather' ? 'on' : ''}" aria-label="Map view" title="Map view" aria-pressed="${state.view === 'weather'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16"/></svg></button></div>`;
}
function sizeMobileDateHeader() {
  const shell = document.querySelector('.app-shell');
  const bar = shell?.querySelector('.mobile-appbar:has(.mobile-date-picker)');
  if (bar) setLayoutValues(shell,{'--mobile-date-header-height':`${Math.ceil(bar.getBoundingClientRect().height)}px`});
}
function homeDatePicker(mobile = false) {
  const id = mobile ? 'mobile-range-calendar' : 'home-range-calendar';
  const activeViewport = window.matchMedia('(max-width:700px)').matches === mobile;
  const trigger = `<button type="button" class="home-date-trigger" data-action="calendar-toggle" aria-label="Choose outage date. Viewing ${formatRange()}" aria-expanded="${state.calendarOpen}" aria-controls="${id}"><span>${escapeHtml(outageHistoryTitle())}</span><span class="range-chevron" aria-hidden="true">⌄</span></button>`;
  return `<div class="range-picker-wrap ${mobile ? 'mobile-date-picker' : 'home-date-picker'}">${mobile ? trigger : `<h1>${trigger}</h1>`}<div id="${id}">${activeViewport ? rangeCalendar() : ''}</div></div>`;
}
function header(forceHistory = false, withBack = false) {
  if (forceHistory && (state.page === 'detail' || state.page === 'outage-chat' || state.page === 'outage-map' || state.page === 'member' || state.page === 'crew')) {
    const item = selected();
    const pending = memberMessageState(item).pending;
    return `<header class="page-header outage-page-header">
      <div class="outage-header-leading">
        <button type="button" class="header-back" data-page="home" aria-label="Back to outages">←</button>
        <span class="outage-header-title" title="${escapeHtml(item.title)}">${escapeHtml(item.title)}</span>
        <button type="button" class="outage-chat-launch" data-page="outage-chat" aria-label="Open private chat about ${escapeHtml(item.title)}">${icon('message-square')}<span>Private</span></button>
      </div>
      <nav class="outage-page-tabs" aria-label="Outage views"><button type="button" data-page="detail" class="${state.page === 'detail' ? 'active' : ''}" aria-current="${state.page === 'detail' ? 'page' : 'false'}">Overview</button>${item.caseType === 'service' ? '' : `<button type="button" data-page="outage-map" class="${state.page === 'outage-map' ? 'active' : ''}" aria-current="${state.page === 'outage-map' ? 'page' : 'false'}">Map</button>`}<button type="button" data-page="member" class="${state.page === 'member' ? 'active' : ''}" aria-current="${state.page === 'member' ? 'page' : 'false'}" aria-label="Members${pending ? ', member update pending review' : ''}">Members${pending ? '<span class="member-pending-dot" aria-hidden="true"></span>' : ''}</button><button type="button" data-page="crew" class="${state.page === 'crew' ? 'active' : ''}" aria-current="${state.page === 'crew' ? 'page' : 'false'}">Team</button></nav>
    </header>`;
  }
  return `<header class="page-header home-page-header">${homeDatePicker()}${layoutSwitch()}</header>`;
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
      return compareOutageImpact(a, b);
    });
}
function list() {
  const items = filteredIncidents();
  const size = pageSize('list');
  const page = Math.min(state.pageIndex, Math.max(0, Math.ceil(items.length / size) - 1));
  const row = (item) => `<button class="outage-row" data-incident="${item.id}"><span class="row-title"><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(statusFor(item))}</small></span><span class="row-status">${outageState(item)}</span><strong class="row-impact">${(item.metersStillOut ?? item.meters).toLocaleString()} <small>members out</small></strong><span class="row-etr ${item.etrType}">${etrText(item)}${etrRevisionMarkup(item)}</span></button>`;
  const hasEstimates = items.some((item) => estimateMinutes(item.etr) !== null);
  const impactAscending = state.sort === 'low-impact';
  const estimateDescending = state.sort === 'late-estimate';
  return `<div class="outage-list"><div class="outage-list-head">
    <div class="column-incident"><button data-sort="name" class="column-heading ${state.sort === 'name' ? 'selected' : ''}" aria-label="Sort incidents by name">Incident ${state.sort === 'name' ? '↑' : ''}</button><input id="outage-search" type="search" aria-label="Search incidents" placeholder="Search incidents" value="${escapeHtml(state.query)}" /></div>
    <label class="column-status"><span>Status</span><select id="status-filter" aria-label="Filter by status"><option value="all">All statuses</option>${workflowColumns.map((column) => `<option value="${column.id}" ${state.statusFilter === column.id ? 'selected' : ''}>${column.label}</option>`).join('')}</select></label>
    <div class="column-sort"><span>Impact</span><button data-sort="impact" class="${state.sort === 'impact' || impactAscending ? 'selected' : ''}" aria-label="Sort by impact, ${impactAscending ? 'low to high' : 'high to low'}">${impactAscending ? 'Low ↑' : 'High ↓'}</button></div>
    <div class="column-sort"><span>Estimate</span><button data-sort="estimate" class="${state.sort === 'estimate' || estimateDescending ? 'selected' : ''}" aria-label="Sort by estimate, ${estimateDescending ? 'latest first' : 'soonest first'}" ${hasEstimates ? '' : 'disabled title="Only historical duration ranges are available"'}>${hasEstimates ? (estimateDescending ? 'Latest ↓' : 'Soonest ↑') : (items.some((item) => item.etrType === 'historical') ? 'Historical' : '—')}</button></div>
  </div>${items.length ? items.slice(page * size, (page + 1) * size).map(row).join('') : '<div class="list-no-match">No outages match these filters.</div>'}</div>${pager(items.length, size)}`;
}

function kanban() {
  const allItems = dayIncidents();
  const visibleColumns = allItems.length && allItems.every((item) => item.caseType === 'service')
    ? workflowColumns.filter((column) => column.id === 'service')
    : workflowColumns.filter((column) => !['checks', 'service'].includes(column.id) || allItems.some((item) => workflowFor(item) === column.id));
  return `<div class="kanban-board ${visibleColumns.length === 2 ? 'two-columns' : ''}" aria-label="Outages by status">${visibleColumns.map((column) => {
    const items = allItems.filter((item) => workflowFor(item) === column.id);
    return `<section class="kanban-column" data-workflow="${column.id}" aria-label="${column.label}, ${items.length} incidents">
      <div class="kanban-column-header"><h2>${column.label}</h2><span class="column-count">${items.length}</span></div>
      <div class="kanban-stack">${items.length ? items.slice(0, 8).map((item) => `<article class="kanban-card ${item.priority ? 'priority' : ''}"><button class="kanban-open" data-incident="${item.id}" aria-label="Open ${item.title} incident"><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(statusFor(item))}</p><div class="kanban-facts"><strong>${item.meters} members</strong><span class="kanban-etr ${item.etrType}">${etrText(item)}${etrRevisionMarkup(item)}</span></div></button></article>`).join('') : '<p class="column-empty">No outages in this status</p>'}${items.length > 8 ? `<p class="column-overflow">+${items.length - 8} more in ${column.label}</p>` : ''}</div>
    </section>`;
  }).join('')}</div>`;
}

const { messagesMarkup } = createTimelineRenderer({state, selected, modelEvents, memberMessageState, briefFor, getClock:()=>demoClock});
function selectEquipment(id,{focusAsset=false}={}){selectMapEquipment(state,id);if(!mapWorkspace.updateSelection({focusAsset}))render();}
const mapWorkspace = createMapWorkspace({ state, incidents, selected, dayIncidents, render, header, formatRange, modelEvents, selectEquipment });
const { storm, assetContent, outageMap, fieldLocationActions, assetRecord, initializeMap,
  stopWeatherPlayback, focusFaultCandidate, fitAssetMap, setAssetMapInteraction,
  positionMaximizedAssetMap, updateMapTime, weatherMoments } = mapWorkspace;

function serviceCaseDashboard(item) {
  return `<section class="service-dashboard" aria-label="Single-member service case"><div class="service-hero"><div><span class="quiet-eyebrow">MEMBER SERVICE CASE</span><h2>One member reports no power</h2><p>A network outage has not been confirmed. Keep this report visible without counting it as a territory outage.</p><div class="service-tags"><span>1 member report</span><span>Cause unconfirmed</span></div></div><div class="service-checks"><h3>Next checks</h3><ol><li>Verify the meter signal.</li><li>Compare nearby member reports.</li><li>Classify or escalate when evidence is available.</li></ol></div></div><button class="service-open" type="button" data-incident="${item.id}" aria-label="Open ${escapeHtml(item.title)} service case"><span><small>MEMBER REPORT · 9:04</small><strong>${escapeHtml(item.title)}</strong><em>${escapeHtml(statusFor(item))}</em></span><b>Open case →</b></button></section>`;
}

function cards() {
  const items = dayIncidents();
  if (items.length === 1 && items[0].caseType === 'service') return serviceCaseDashboard(items[0]);
  return outageQueue(items, {day:state.day, today:currentDate, dateLabel:formatRange(), pageIndex:state.pageIndex}) + pager(items.length, 24);
}
function outages() {
  const info = dayInfo(state.day);
  const empty = info.kind === 'unavailable' ? '<div class="day-empty"><h2>No data for this date</h2><p>Choose another date in the calendar.</p></div>' : '<div class="day-empty"><h2>No outages on this day</h2><p>Use the date controls to browse another day.</p></div>';
  const content = state.view === 'weather' ? storm() : info.count === null ? empty : state.view === 'cards' ? cards() : info.count === 0 ? empty : state.view === 'list' ? list() : kanban();
  return `<main class="main-content home-main ${state.view === 'weather' ? 'map-main' : ''}">${header()}${prototypeTesting && state.day===SCENARIO_DATE?`<div class="queue-clock">${exampleClockControl()}</div>`:''}<div class="main-scroll ${state.view === 'kanban' ? 'board-scroll' : ''} ${state.view === 'weather' ? 'map-scroll' : ''}">${content}</div></main>`;
}

function newChat() {
  const project = activeProject();
  return `<main class="main-content empty-main"><div class="empty-message"><h1>${project ? `Ask with ${escapeHtml(project.name)}` : 'Start a new chat'}</h1><p>${project ? `${(project.charts || []).length + (project.files || []).filter((file) => file.kind === 'chart').length} charts · ${(project.files || []).filter((file) => file.kind !== 'chart').length} files linked to this chat. This demo does not analyze file contents.` : 'Ask across all outages, crews, or restoration.'}</p></div>${composer()}</main>`;
}

function reliabilityReportCard() {
  return `<div class="report-preview" aria-label="SAIDI and SAIFI report"><span class="report-preview-icon" aria-hidden="true">▤</span><strong>SAIDI and SAIFI report</strong><button type="button" data-action="report-preview">Preview →</button></div>`;
}

function chatMessageBody(message, index, scope) {
  if (state.editingChat === `${scope}-${index}`) return `<div class="chat-message-editor"><textarea aria-label="Edit your message" id="chat-edit-text">${escapeHtml(message.body)}</textarea><div><button type="button" data-chat-message-action="cancel" data-message-scope="${scope}" data-message-index="${index}">Cancel</button><button type="button" data-chat-message-action="save" data-message-scope="${scope}" data-message-index="${index}">Save</button></div></div>`;
  return message.report === 'reliability' ? reliabilityReportCard() : escapeHtml(message.body);
}
function chatMessageActions(message, index, scope) {
  const assistant = message.role === 'assistant';
  const button = (action,label)=>messageAction(action,label,`data-chat-message-action="${action}" data-message-scope="${scope}" data-message-index="${index}" ${['good','bad'].includes(action)?`aria-pressed="${message.rating===action}"`:''}`);
  return button('copy','Copy message')+(assistant?button('good','Good response')+button('bad','Bad response'):button('edit','Edit message'));

}
function sharedChatMessage(message,index,scope){
 const assistant=message.role==='assistant';
 return renderMessage({id:`chat-${scope}-${index}`,className:`chat-turn ${assistant?'chat-turn-assistant':'chat-turn-user'}`,label:assistant?'Assistant message':'Your message',bodyHtml:chatMessageBody(message,index,scope),actionsHtml:chatMessageActions(message,index,scope),detailsHtml:`<p>${assistant?'Accio response based on the attached outage context.':'Your original chat message.'}</p>${scope==='outage'?`<p>Context: ${escapeHtml(selected().title)}</p>`:''}`});
}
function chatNavigationActions(key) {
  return `<div class="chat-nav-actions"><button type="button" class="icon-button summary-toggle" data-action="workspace-summary-toggle" aria-label="Toggle summary" aria-pressed="${window.innerWidth <= 700 ? !!state.mobileContextOpen : state.workspaceContextVisible}" data-tooltip="Toggle summary"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="m3 6 2 2 3-4M11 6h10M3 13l2 2 3-4M11 13h10M4 20h3M11 20h10"/></svg></button><button type="button" class="icon-button" data-chat-command="menu" data-chat-key="${escapeHtml(key)}" aria-label="Chat menu" title="Chat menu">···</button></div>`;
}
function workspaceChat() {
  const chat = state.workspaceChats[state.activeWorkspaceChatId];
  if (!chat) { state.page = 'new-chat'; return newChat(); }
  if(state.activeWorkspaceChatId==='november-9-reliability') {
    const overview=incidents.filter(x=>x.detected!==false).map(x=>`${x.title}: ${x.status}; ${x.metersStillOut ?? x.meters} members out.`).join(' ');
    chat.messages[1]={role:'assistant',time:demoClock,body:`Current overview for November 9. ${overview} The downloadable report is a separate illustrative artifact, not a calculation from the current outage records. Final SAIFI and SAIDI require complete customer-interruption and restoration records.`};
  }
  const messages = chat.messages.map((message, index) => {
    const assistant = message.role === 'assistant';
    return sharedChatMessage(message,index,'workspace');
  }).join('');
  const project = state.projects.find((item) => item.id === chat.projectId);
  const projectReports = project?.reports || [];
  const reportOutput = chat.messages.some((message) => message.report === 'reliability') ? `<button type="button" class="project-context-report" data-action="report-preview">SAIDI and SAIFI report ↗</button>` : '';
  const contextDate = chat.contextDate || chat.date;
  const contextOutages = contextDate === currentDate ? incidents.filter(x=>x.detected!==false) : [];
  const dailyContext = !project && contextOutages.length ? `<div class="chat-project-context daily-chat-context"><strong>Context</strong><details class="day-context-group"><summary>${escapeHtml(formatDate(contextDate))} outages <span>${contextOutages.length}</span></summary><div class="day-context-list">${contextOutages.map((item) => `<button type="button" data-context-outage="${escapeHtml(item.id)}" data-context-date="${contextDate}"><span>${escapeHtml(item.title)}</span><small>${(item.metersStillOut ?? item.meters).toLocaleString()} members out</small></button>`).join('')}</div></details>${reportOutput}</div>` : '';
  const context = project ? `<div class="chat-project-context"><button type="button" data-open-project="${escapeHtml(project.id)}">${icon('ph-folder')} ${escapeHtml(project.name)} ↗</button><span>${(project.charts || []).length + (project.files || []).filter((file) => file.kind === 'chart').length} charts · ${(project.files || []).filter((file) => file.kind !== 'chart').length} files · ${projectReports.length} reports</span>${projectReports.filter((report) => report.chatId !== state.activeWorkspaceChatId).map((report) => `<button type="button" class="project-context-report" data-workspace-chat="${escapeHtml(report.chatId)}" aria-label="Open ${escapeHtml(report.title)}">${escapeHtml(report.title)} →</button>`).join('')}${reportOutput}</div>` : dailyContext || (reportOutput ? `<div class="chat-project-context"><strong>Context</strong><span>Across outages</span>${reportOutput}</div>` : '');
  const artifact = state.workspaceArtifact === 'report' ? `<aside class="outage-context workspace-artifact-panel report-artifact" aria-label="Report preview"><div class="context-resize-handle" data-action="context-resize" role="separator" aria-label="Resize report panel" aria-orientation="vertical" tabindex="0"></div><div class="context-panel-heading"><h2>SAIDI and SAIFI report</h2><div class="report-header-actions"><a class="report-download-icon" href="./reports/storm-saidi-saifi-2026-11-09.pdf" download="saidi-saifi-report.pdf" aria-label="Download report PDF" title="Download PDF"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m-4-4 4 4 4-4M4 16v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/></svg></a><button type="button" data-action="workspace-artifact-close" aria-label="Close report preview" title="Close report preview">×</button></div></div><div class="report-document-preview"><img src="./reports/storm-saidi-saifi-preview.png" alt="SAIDI and SAIFI sample reliability report for November 9, 2026" /></div></aside>` : state.workspaceArtifact === 'outage' ? outageContext().replace('class="outage-context"', 'class="outage-context workspace-artifact-panel"').replaceAll('data-action="chat-context-toggle"', 'data-action="workspace-artifact-close"') : '';
  return `<main class="main-content outage-chat-main workspace-chat-main ${artifact ? 'workspace-artifact-open' : ''} ${state.workspaceContextVisible ? '' : 'workspace-summary-hidden'}"><header class="page-header chat-page-header"><button type="button" class="header-back" data-page="${project ? 'project' : 'home'}" aria-label="Back">←</button><h1>${escapeHtml(state.chatMeta[`workspace-${state.activeWorkspaceChatId}`]?.name || chat.title)}</h1>${chatNavigationActions(`workspace-${state.activeWorkspaceChatId}`)}</header><div class="outage-chat-layout workspace-chat-layout"><section class="outage-chat-thread workspace-chat-thread" aria-label="Conversation about all outages"><div class="outage-chat-scroll">${messages}</div>${composer()}</section>${state.workspaceContextVisible ? artifact || `<aside class="workspace-context-rail" aria-label="Chat context">${context}</aside>` : ''}</div></main>`;
}

function memberPendingActions(index) {
  return `<div class="member-pending-actions"><button type="button" data-member-message-action="edit" data-member-update-index="${index}">Edit</button><button type="button" data-member-message-action="publish" data-member-update-index="${index}">Record publication confirmation</button></div>`;
}
function timelineNarrative(item = selected()) {
  return `<section class="timeline-updates" aria-label="Updates"><h2>Updates</h2>${messagesMarkup(item)}</section>`;
}

function memberMessagesContent(item = selected()) {
 if(item.caseType==='service')return `<section class="member-context"><h2>Member service report</h2><p>${escapeHtml(serviceMember.name)} · ${escapeHtml(serviceMember.account)}</p><p>Network outage not confirmed. Meter evidence unavailable for this example.</p></section>`;
 const supported=!!lifecycles[item.id];
 const records=supported?membersFor(item):[];
 const communications=projectTimeline(item,modelEvents(item),[...communicationsFor(item),...(memberMessageState(item).sent||[])],lifecycles[item.id]).filter(e=>e.communication).map(e=>e.communication);
 return `<section class="member-context" aria-label="Members and communications"><div class="member-overview"><h2>Member communications</h2><div class="member-overview-facts"><span><strong>${item.meters.toLocaleString()}</strong> ${item.initiallyPredicted?'initially predicted':'originally affected'}</span>${item.restored?`<span><strong>All ${(item.restoredCount ?? item.meters).toLocaleString()}</strong> members restored</span>`:`<span><strong>${(item.metersStillOut ?? item.meters).toLocaleString()}</strong> still out</span><span><strong>${(item.restoredCount || 0).toLocaleString()}</strong> restored</span>`}${item.scopeRemoved?`<span><strong>${item.scopeRemoved}</strong> removed from predicted scope · not restored</span>`:''}${item.uncertainCount?`<span><strong>${item.uncertainCount}</strong> out with inconclusive meter evidence</span>`:''}</div>${memberCommunicationHistory(communications,item.id,state.updateRatings)}</div>${memberCollection(records,lifecycles[item.id]?.originalMembers??item.meters,state.role,equipmentFor(item),state)}</section>`;
}
function memberMessages() {
  return `<main class="main-content detail-main member-main">${header(true, true)}<div class="detail-content">${memberMessagesContent()}</div></main>`;
}

function crewContent(item = selected()) {
  const people = teamFor(item);
  const entries = [
    ...people.crews.flatMap((crew, crewIndex) => crew.members.map((name, memberIndex) => ({ name, role: 'Field crew', detail: `${crew.name} · ${crew.activity || crew.stage || 'Assignment only'}`, key: 'field', crewIndex, memberIndex }))),
    ...(people.dispatch ? [{ name: people.dispatch.name, role: 'Dispatch', key: 'dispatch' }] : []),
    ...(people.support ? [{ name: people.support.name, role: 'Customer support', key: 'support' }] : []),
    ...(people.additionalPeople || []).map((person, index) => ({ ...person, key: 'additional', index })),
  ];
  const personRow = (person) => `<article class="team-person"><div class="team-avatar" aria-hidden="true">${escapeHtml(person.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase())}</div><div class="team-person-identity"><button type="button" class="team-person-link" data-person-profile="${escapeHtml(person.name)}" data-person-role="${escapeHtml(person.role)}">${escapeHtml(person.name)}</button><span>${escapeHtml(person.role)}${person.detail ? ` · ${escapeHtml(person.detail)}` : ''}</span></div><button type="button" data-team-action="remove" data-person-key="${person.key}" ${person.crewIndex !== undefined ? `data-crew-index="${person.crewIndex}" data-member-index="${person.memberIndex}"` : ''}${person.index !== undefined ? ` data-person-index="${person.index}"` : ''} aria-label="Remove ${escapeHtml(person.name)} from this outage">Remove</button></article>`;
  const action = state.teamAction;
  const actionForm = action?.type === 'add' ? `<form id="team-action-form" class="team-action-form"><div><strong>Add someone to this outage</strong><button type="button" data-team-action="cancel" aria-label="Cancel adding person">×</button></div><label for="team-person-name">Person’s name</label><input id="team-person-name" name="name" required maxlength="80" autocomplete="off" placeholder="First and last name" /><label for="team-person-role">Role</label><select id="team-person-role" name="role"><option value="field">Field crew</option><option value="dispatch">Dispatch</option><option value="support">Customer support</option><option value="coordinator">Coordinator</option></select><div class="team-crew-fields"><label for="team-crew-select">Crew</label><select id="team-crew-select" name="crew">${people.crews.map((crew, index) => `<option value="${index}">${escapeHtml(crew.name)}</option>`).join('')}<option value="new">New crew</option></select><label for="team-new-crew">New crew name (if needed)</label><input id="team-new-crew" name="crewName" maxlength="80" placeholder="Field crew" /></div><button type="submit">Add person</button></form>` : '';
  return `<section class="team-view" aria-label="People involved in this ${item.caseType === 'service' ? 'service case' : 'outage'}"><div class="team-intro"><h2>People on this ${item.caseType === 'service' ? 'case' : 'outage'}</h2><button type="button" data-team-action="add">+ Add person</button></div>${actionForm}<div class="team-person-list">${entries.length ? entries.map(personRow).join('') : '<p class="team-empty">No one is assigned yet. Add a person to this outage.</p>'}</div></section>`;
}
function crewPage() {
  return `<main class="main-content detail-main crew-main">${header(true, true)}<div class="detail-content">${crewContent()}</div></main>`;
}
function personProfile() {
  if (!state.personProfile) return '';
  const { name, role } = state.personProfile;
  const initials = name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
  const assignments = incidents.filter((incident) => {
    const people = teamFor(incident);
    return people.crews.some((crew) => crew.members.includes(name)) || people.dispatch?.name === name || people.support?.name === name || people.additionalPeople?.some((person) => person.name === name);
  });
  const examples = ['Conductor damage', 'Tree on line', 'Broken pole', 'Lightning damage'];
  const seed = [...name].reduce((sum, letter) => sum + letter.charCodeAt(0), 0);
  const past = [examples[seed % examples.length], examples[(seed + 1) % examples.length]];
  return `<div class="person-profile-backdrop" data-action="person-profile-close"><aside class="person-profile" role="dialog" aria-modal="true" aria-label="${escapeHtml(name)} profile"><button type="button" class="person-profile-close" data-action="person-profile-close" aria-label="Close profile">×</button><div class="person-profile-heading"><div class="team-avatar" aria-hidden="true">${escapeHtml(initials)}</div><div><h2>${escapeHtml(name)}</h2><p>${escapeHtml(role)}</p></div></div><h3>Current outages</h3><div class="person-profile-list">${assignments.length ? assignments.map((incident) => `<button type="button" data-person-outage="${incident.id}"><strong>${escapeHtml(incident.title)}</strong><span>${escapeHtml(statusFor(incident))} →</span></button>`).join('') : '<p>No other current outage assignments in this sample.</p>'}</div><h3>Past example assignments</h3><div class="person-profile-list">${past.map((title, index) => `<div><strong>${escapeHtml(title)}</strong><span>${index ? 'Nov 2' : 'Nov 7'} · Resolved</span></div>`).join('')}</div><small>Illustrative profile and assignment history for this prototype.</small></aside></div>`;
}

function outageSummary(item) {
 return renderOutageSummary(item,{headline:statusFor(item),narrative:briefFor(item),clockControl:lifecycles[item.id]?exampleClockControl():'',actions:fieldLocationActions(item,'summary-briefing-actions'),map:assetContent(item,true)});
}

function detailBody(compact = false) {
  const item = selected();
  return `<div class="detail-content ${compact ? 'compact-detail' : ''}">${outageSummary(item)}${timelineNarrative(item)}</div>`;
}
function detail() {
  const item = selected();
  const pinnedSummary = mobilePinnedProgress(item);
  return `<main class="main-content detail-main" data-updates-outage="${escapeHtml(item.id)}">${header(true, true)}${pinnedSummary}${detailBody()}${composer()}</main>`;
}

function outageContextControls() {
  const tabs = [['timeline', 'Overview'], ...(selected().caseType === 'service' ? [] : [['map', 'Map']]), ['members', 'Members'], ['team', 'Team']];
  const choices = tabs.map(([key, label]) => `<button type="button" data-chat-context-tab="${key}" class="${state.chatContextTab === key ? 'active' : ''}" aria-current="${state.chatContextTab === key ? 'page' : 'false'}">${label}</button>`).join('');
  return `<div class="context-header-controls"><nav class="outage-page-tabs context-header-tabs" aria-label="Outage views">${choices}</nav><details class="context-header-picker"><summary aria-label="Outage view: ${tabs.find(([key]) => key === state.chatContextTab)?.[1] || 'Overview'}">${tabs.find(([key]) => key === state.chatContextTab)?.[1] || 'Overview'} <span aria-hidden="true">⌄</span></summary><div class="context-header-menu" role="group" aria-label="Outage views">${choices}</div></details></div>`;
}
function outageContext() {
  const item = selected();
  const isService = item.caseType === 'service';
  const tabs = [['timeline', 'Overview'], ...(isService ? [] : [['map', 'Map']]), ['members', 'Members'], ['team', 'Team']];
  const content = state.chatContextTab === 'map' && !isService ? assetContent(item)
    : state.chatContextTab === 'members' ? memberMessagesContent(item)
    : state.chatContextTab === 'team' ? crewContent(item)
    : `<div class="context-timeline">${outageSummary(item)}${timelineNarrative(item)}</div>`;
  return `<aside class="outage-context" aria-label="${isService ? 'Service case' : 'Outage'} details" id="attached-outage"><div class="context-resize-handle" data-action="context-resize" role="separator" aria-label="Resize outage panel" aria-orientation="vertical" tabindex="0"></div><div class="context-panel-heading"><h2>${escapeHtml(item.title)}</h2>${outageContextControls()}<button type="button" data-action="chat-context-toggle" aria-label="Collapse outage panel" title="Collapse outage panel">×</button></div><div class="context-view">${content}</div></aside>`;
}

function chatScopeRail() {
  const scopeItems = [selected()];
  return `<aside class="chat-scope-rail" aria-label="Context"><h2>Context</h2><div class="chat-scope-list">${scopeItems.map((item) => `<button type="button" class="chat-scope-item" data-action="chat-context-toggle" aria-label="Open ${escapeHtml(item.title)} outage details" aria-expanded="false" aria-controls="attached-outage"><span class="chat-scope-item-name">${icon('ph-plug')}<strong>${escapeHtml(item.title)}</strong></span><small>${(item.metersStillOut ?? item.meters).toLocaleString()} members out</small></button>`).join('')}</div></aside>`;
}

function outageChat() {
  const item = selected();
  const drafts = state.outageChats[item.id] || [];
  const messages = drafts.length ? drafts.map((draft, index) => {
    const assistant = draft.role === 'assistant';
    return sharedChatMessage(draft,index,'outage');
  }).join('') : `<div class="outage-chat-empty"><h2>Ask about ${escapeHtml(item.title)}</h2><p>Explore what changed, the restoration plan, or what leadership needs to know.</p></div>`;
  return `<main class="main-content outage-chat-main ${state.chatContextExpanded ? 'chat-context-collapsed' : ''} ${state.workspaceContextVisible ? '' : 'chat-summary-hidden'}"><header class="page-header outage-chat-header"><div class="chat-header-tab"><h1>Private</h1>${chatNavigationActions(`outage-${item.id}`)}</div><div class="outage-header-tab"><span class="outage-header-tab-icon" aria-hidden="true">${icon('ph-plug')}</span><span class="outage-header-tab-name">${escapeHtml(item.title)}</span><span class="outage-header-tab-type">Outage</span>${outageContextControls()}<button type="button" data-action="chat-context-toggle" aria-label="Close ${escapeHtml(item.title)} outage panel" title="Close outage panel">×</button></div></header><div class="outage-chat-layout"><section class="outage-chat-thread" aria-label="Private conversation about ${escapeHtml(item.title)}"><div class="outage-chat-scroll"><p class="chat-privacy-note">Your conversation with Accio. Messages aren’t posted to the outage.</p>${messages}</div>${composer()}</section>${chatScopeRail()}${outageContext()}</div></main>`;
}

function panel() {
  const item = selected();
  return `<div class="panel-scrim" data-action="panel-close"></div><aside class="conversation-panel" aria-label="${escapeHtml(item.title)} conversation"><header><span>${escapeHtml(item.title)} · Conversation</span><button data-action="panel-close">Close ×</button></header><div class="panel-scroll"><div class="pinned"><small>Current understanding</small><h2>${item.title}</h2><strong>${statusFor(item)}</strong><div><strong>${item.meters} members</strong><span class="pinned-etr ${item.etrType}">${etrText(item)}${etrRevisionMarkup(item)}</span></div>${item.id === 'tree' ? '<small>Previous predicted ETR 9:55 · part need reported at 9:10</small><p>Delivery, repair completion, switching and service restoration not confirmed.</p>' : ''}</div>${messagesMarkup()}</div>${renderComposer({id:'panel-composer',placeholder:`Post to ${item.title} internal conversation…`,label:'Post to internal conversation',voice:false})}</aside>`;
}

function onboardingPage() {
 return renderOnboarding({productName,step:state.onboardingIndex,fullName:state.fullName,email:state.profileEmail||state.email,role:state.role,roles,draft:state.onboardingDraft,kind:state.onboardingDraftKind,voiceAvailable:!!(window.SpeechRecognition||window.webkitSpeechRecognition),voiceIcon:icon('mic')});
}
function moveOnboarding(step,{history=true}={}) {
 state.page='onboarding';state.onboardingIndex=Math.max(0,Math.min(3,step));
 if(history)window.history.pushState({accioOnboarding:state.onboardingIndex},'');
 render();document.querySelector('.onboarding-flow h1')?.focus();
}
const {accountPage,helpPage,projectCollection,projectDetail,connectorsPage,placeholder,projectChartCatalog}=createWorkspacePages({state,roles,chatEntries,icon,appearanceSettings,activeProject,connectorDefinitions,connectorTimes,connectorChecking,composer});

const exampleFieldUpdate = 'Crew reached the pole near Rogers Road. The replacement insulator is on site, and repair is starting now.';
const exampleReportRequest = "How did today's storm impact our SAIDI and SAIFI? Create a report I can download.";
const isReliabilityReportPrompt = (body) => /(storm|saidi|saifi)/i.test(body) && /(impact|numbers|report|download|file)/i.test(body);
let disconnectOnboardingPreview=()=>{};
const onboardingVoice=createOnboardingVoice({environment:window,
 onDraft(value,kind){state.onboardingDraft=value;state.onboardingDraftKind=kind||'example';const label=document.querySelector('.onboarding-example-label');if(label)label.textContent=(kind==='speech'?'Your draft':'Example draft')+' · Tree on line';const input=document.querySelector('#onboarding-composer-input');if(input)input.value=value;saveNavigation();sizeComposers();},
 onStatus(value){const status=document.querySelector('#onboarding-voice-status');if(status)status.textContent=value;const button=document.querySelector('[data-action="onboard-mic"]');if(button){button.setAttribute('aria-pressed',String(value==='Listening…'));button.querySelector('.voice-button-label').textContent=value==='Listening…'?'Stop listening':'Use voice';}}
});
const voiceController=createVoiceController({state,icon,composerSurface,exampleFieldUpdate,exampleReportRequest});
const {stopVoiceCapture,voiceStatus,updateVoiceSend,startVoiceComposer,startLiveVoiceCapture,playExampleUpdate}=voiceController;

function postComposerMessage(body, { panel = false, voice = false, contextUpdate = false } = {}) {
  if (!body) return;
  if (!panel && state.composerDrafts) delete state.composerDrafts[composerDraftKey()];
  if(state.page==='detail' && lifecycles[state.selected] && !panel) {
    const isField=state.role==='field';
    localEvent(selected(),isField?'field':'operational',isField?'Field observation received':'Operational note recorded',isField?'A crew observation was recorded. The original wording is available in Details; its implications have not yet been accepted.':body,{original:body,source:{system:`${state.email || 'Prototype user'} · ${state.role}`,recordId:`USER-${Date.now()}`,verification:isField?'Unreviewed field observation':'User-recorded internal note'},voice});
    state.scrollUpdatesToBottom=true;stopVoiceCapture();render();return;
  }
  const draft = { time: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }), source: 'You · Draft', body, voice, contextUpdate };
  stopVoiceCapture();
  if (panel) {
    if(lifecycles[state.selected])localEvent(selected(),'operational','Internal note recorded',body,{original:body});
    (state.outageDrafts[state.selected] ||= []).push(draft);
    state.tab = 'internal';
  } else if (['detail', 'outage-chat', 'outage-map', 'member', 'crew'].includes(state.page)) {
    const fromLocation = state.page === 'outage-map';
    state.chatContexts[state.selected] ||= { title: selected().title, date: state.day };
    (state.outageChats[state.selected] ||= []).push(draft);
    if (lifecycles[state.selected] && /restoration estimate|predicted etr|when.*power|summar|status/i.test(body)) state.outageChats[state.selected].push({ role: 'assistant', time: draft.time, body: `${briefFor(selected())} ${compactEta(selected())}. Example as of ${displayTime(demoClock)}.` });
    if (contextUpdate) draft.acceptanceStatus = 'Unreviewed field observation';
    if (state.chatMeta[`outage-${state.selected}`]) state.chatMeta[`outage-${state.selected}`].deleted = false;
    state.page = 'outage-chat';
    if (fromLocation || state.outageChats[state.selected].length === 1) { state.chatContextExpanded = window.innerWidth <= 700; state.chatContextTab = 'timeline'; }
  } else {
    let id = state.page === 'workspace-chat' ? state.activeWorkspaceChatId : null;
    const report = isReliabilityReportPrompt(body);
    if (!id || !state.workspaceChats[id]) {
      id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      state.workspaceChats[id] = { title: report ? 'Storm impact on SAIDI and SAIFI' : body.length > 42 ? `${body.slice(0, 42).trimEnd()}…` : body, date: report ? currentDate : state.day, createdAt: Date.now(), messages: [], projectId: state.activeProjectId || null };
    }
    state.activeWorkspaceChatId = id;
    state.workspaceChats[id].messages.push(draft);
    if (report) {
      state.workspaceChats[id].messages.push({ role: 'assistant', time: draft.time, body: '', report: 'reliability' });
      const project = state.projects.find((item) => item.id === state.workspaceChats[id].projectId);
      if (project && !(project.reports || []).some((item) => item.chatId === id)) {
        (project.reports ||= []).push({ title: 'SAIDI and SAIFI report', date: state.day, chatId: id });
        saveProjects();
      }
    }
    state.page = 'workspace-chat';
    state.mobileNav = false;
  }
  saveChats();
  render();
}

let disconnectUpdatesScroll=()=>{};
function render() {
  const inputFocus=captureInputFocus(document);
  const oldChat=document.querySelector('.outage-chat-scroll');
  const oldChatKey=oldChat?.closest('main')?.dataset.chatRenderKey;
  const chatKey=state.page==='outage-chat'?`outage-${state.selected}`:state.page==='workspace-chat'?`workspace-${state.activeWorkspaceChatId}`:null;
  const chatScroll=oldChatKey===chatKey?scrollPosition(oldChat):null;
  const onboarding=['signin','onboarding','intro','setup'].includes(state.page);
  const activeAppearance=onboarding?{...state.appearance,theme:'weather'}:state.appearance;
  applyAppearance(activeAppearance);
  const oldUpdates=document.querySelector('[data-updates-outage]');
  const oldScroller=oldUpdates?.querySelector(':scope > .detail-content');
  const savedUpdateScroll=state.page==='detail'&&oldUpdates?.dataset.updatesOutage===state.selected&&oldScroller?{top:oldScroller.scrollTop,bottom:oldScroller.scrollHeight-oldScroller.clientHeight-oldScroller.scrollTop<80}:null;
  disconnectUpdatesScroll();
  stopVoiceCapture();
  onboardingVoice.stop();
  disconnectOnboardingPreview();
  if (['detail', 'outage-map', 'member', 'crew'].includes(state.page)) state.lastOutageView = state.page;
  saveNavigation();
  stopWeatherPlayback();
  window.speechSynthesis?.cancel();
  mapWorkspace.prepareRender();
  if (state.page === 'signin' || state.page === 'onboarding' || state.page === 'intro' || state.page === 'setup') {
    mapWorkspace.dispose();
    document.querySelector('#app').innerHTML = onboardingPage();
    applyWeatherAppearance(document.querySelector('#app'), activeAppearance);
    sizeComposers();releaseLayoutRules(document);
    if(state.onboardingIndex===2)disconnectOnboardingPreview=connectOnboardingPreview(document.querySelector('[data-onboarding-preview]'),{example:onboardingExample(state.role)});
    if(state.onboardingIndex===3)disconnectOnboardingPreview=connectOnboardingEffect(document.querySelector('.onboarding-effect-scene'));
    return;
  }
  const scrollLeft = document.querySelector('.main-scroll')?.scrollLeft || 0;
  const sidebarScrollTop = document.querySelector('.chat-section')?.scrollTop || 0;
  if (window.matchMedia('(max-width:700px)').matches && (state.view === 'list' || state.view === 'kanban')) state.view = 'cards';
  const pageRenderers={home:outages,'new-chat':newChat,'workspace-chat':workspaceChat,detail,'outage-map':outageMap,member:memberMessages,crew:crewPage,'outage-chat':outageChat,projects:projectCollection,project:projectDetail,account:accountPage,help:helpPage,connectors:connectorsPage};
  const content=pageRenderers[state.page]?.()||placeholder(state.page);
  const overlays=personProfile()+chatMenu()+(state.panel?panel():'')+(state.toast?`<div class="toast" role="status">${escapeHtml(state.toast)}</div>`:'');
  const markup=renderWorkspaceShell({state,outage:selected(),project:activeProject(),productName,homeDatePicker,mobileLayoutSwitch,chatNavigationActions,icon,sidebarMarkup:sidebar(),content,overlays});
  const next = document.createElement('template');
  next.innerHTML = markup;
  for (const selector of ['[data-page="home"]', '[data-page="projects"]', '[data-action="new-chat"]', '.nav-bottom [data-page="account"]']) {
    const currentButton = document.querySelector(`#app .sidebar ${selector}`);
    const nextButton = next.content.querySelector(`.sidebar ${selector}`);
    if (currentButton && nextButton) {
      currentButton.className = nextButton.className;
      nextButton.replaceWith(currentButton);
    }
  }
  document.querySelector('#app').replaceChildren(next.content);
  applyWeatherAppearance(document.querySelector('#app'), activeAppearance);
  if(state.workspaceEntrance){state.workspaceEntrance=false;revealWorkspace(document.querySelector('#app'));document.querySelector('.page-header h1')?.focus({preventScroll:true});}
  mountOutageProgress(document.querySelector('#app'));
  const chatMain=document.querySelector('.outage-chat-main');
  setLayoutValues(chatMain,{'--context-width':`${state.chatContextWidth||(chatMain?.classList.contains('workspace-chat-main')?470:390)}px`});
  if(state.chatMenu)setLayoutValues(document.querySelector('.chat-actions-menu'),{left:`${state.chatMenu.x}px`,top:`${state.chatMenu.y}px`});
  sizeMobileDateHeader();
  if (state.navPeek) document.querySelector('#app-sidebar')?.addEventListener('mouseleave', () => {
    if (state.navPeek && !state.sidebar) { state.navPeek = false; render(); }
  }, { once: true });
  document.querySelector('.chat-section')?.scrollTo(0, sidebarScrollTop);
  sizeMemberComposer();
  const detailScroller = document.querySelector('.detail-main:not(.outage-map-main) > .detail-content');
  if(savedUpdateScroll&&detailScroller)detailScroller.scrollTop=savedUpdateScroll.bottom?detailScroller.scrollHeight:savedUpdateScroll.top;
  if(state.scrollUpdatesToBottom&&detailScroller){detailScroller.scrollTop=detailScroller.scrollHeight;state.scrollUpdatesToBottom=false;}
  disconnectUpdatesScroll=connectUpdatesScroll(detailScroller,document.querySelector('[data-updates-bottom]'));
  const summary = detailScroller?.querySelector('.summary-progress');
  const pinnedSummary = document.querySelector('.mobile-pinned-summary');
  if (detailScroller && summary && pinnedSummary) {
    const updatePinnedSummary = () => {
      const visible = window.innerWidth <= 700 && summary.getBoundingClientRect().bottom <= (document.querySelector('.mobile-appbar')?.getBoundingClientRect().bottom || 48);
      pinnedSummary.classList.toggle('is-visible', visible);
      pinnedSummary.setAttribute('aria-hidden', String(!visible));
    };
    detailScroller.addEventListener('scroll', updatePinnedSummary, { passive: true });
    updatePinnedSummary();
  }
  initializeMap();
  releaseLayoutRules(document);
  restoreInputFocus(document,inputFocus);
  const scroller = document.querySelector('.main-scroll');
  if (state.view === 'kanban' && scroller) scroller.scrollLeft = scrollLeft;
  if (state.page === 'outage-chat' || state.page === 'workspace-chat') {
    const chat = document.querySelector('.outage-chat-scroll');
    if(chat){chat.closest('main').dataset.chatRenderKey=chatKey;if(chatScroll)restoreScroll(chat,chatScroll);else chat.scrollTop=chat.scrollHeight;}
  }
}

function toast(message) { state.toast = message; render(); window.setTimeout(() => { state.toast = ''; render(); }, 2600); }
function runChatCommand(key, command, trigger) {
  if (!key || (!key.startsWith('sample-') && !key.startsWith('workspace-') && !key.startsWith('outage-'))) return;
  const meta = state.chatMeta[key] ||= {};
  if (command === 'menu') {
    const rect = trigger.getBoundingClientRect();
    state.chatMenu = { key, x: Math.max(8, Math.min(window.innerWidth - 206, rect.right - 196)), y: Math.max(8, Math.min(window.innerHeight - 240, rect.bottom + 4)) };
    render(); document.querySelector('.chat-actions-menu button')?.focus(); return;
  }
  state.chatMenu = null;
  if (command === 'pin') { meta.pinned = !meta.pinned; if (meta.pinned) meta.archived = false; }
  else if (command === 'archive') { meta.archived = !meta.archived; if (meta.archived) meta.pinned = false; }
  else if (command === 'unread') meta.unread = !meta.unread;
  else if (command === 'rename') {
    const current = meta.name || Array.from(document.querySelectorAll('.chat-row')).find((row) => row.dataset.chatKey === key)?.querySelector('.chat-link span')?.textContent || 'Chat';
    const name = window.prompt('Rename chat', current)?.trim();
    if (name) meta.name = name.slice(0, 80);
  } else if (command === 'delete') {
    if (!window.confirm('Permanently delete this chat? This cannot be undone.')) return;
    meta.deleted = true;
    if (key.startsWith('workspace-')) {
      const id = key.slice(10);
      delete state.workspaceChats[id];
      if (state.activeWorkspaceChatId === id) { state.activeWorkspaceChatId = null; if (state.page === 'workspace-chat') state.page = 'home'; }
    }
    if (key.startsWith('outage-')) {
      const id = key.slice(7);
      delete state.outageChats[id]; delete state.chatContexts[id];
      if (state.page === 'outage-chat' && state.selected === id) state.page = 'home';
    }
  }
  saveChats(); render();
}
document.addEventListener('contextmenu', (event) => {
  const row = event.target.closest('.chat-row');
  if (!row) return;
  event.preventDefault();
  state.chatMenu = { key: row.dataset.chatKey, x: Math.max(8, Math.min(window.innerWidth - 206, event.clientX)), y: Math.max(8, Math.min(window.innerHeight - 240, event.clientY)) };
  render(); document.querySelector('.chat-actions-menu button')?.focus();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && event.target.closest('.mobile-outage-picker[open]')) { event.target.closest('.mobile-outage-picker').open = false; event.target.closest('.mobile-outage-picker').querySelector('summary')?.focus(); }
  if (event.key === 'Escape' && state.chatMenu) { state.chatMenu = null; render(); }
  if (event.key === 'Escape' && state.personProfile) { state.personProfile = null; render(); }
  if(event.key==='Escape'&&document.querySelector('.map-network-panel .asset-detail-card')&&!document.querySelector(':popover-open')){closeMapInspector(state);if(!mapWorkspace.updateSelection())render();return;}
  const expandedMap = document.querySelector('.asset-map-shell.is-maximized');
  if (event.key === 'Escape' && expandedMap) { expandedMap.querySelector('.map-maximize')?.click(); expandedMap.querySelector('.map-maximize')?.focus(); }
});
state.updateRatings=storage.read('ratings');
document.addEventListener('toggle',event=>{if(event.target.matches?.('.message-source-popover')&&event.newState==='open')positionMessageSources(event.target);},true);
document.addEventListener('click', async (event) => {
  const mobilePicker = document.querySelector('.mobile-outage-picker[open]');
  if (mobilePicker && !mobilePicker.contains(event.target)) mobilePicker.open = false;
  if (state.chatMenu && !event.target.closest('.chat-actions-menu, [data-chat-command]')) { state.chatMenu = null; document.querySelector('.chat-actions-menu')?.remove(); }
  if (state.calendarOpen && !event.target.closest('.range-picker-wrap') && !event.target.closest('[data-date-offset]')) {
    state.calendarOpen = false;
    state.calendarStart = null;
    if (!event.target.closest('button, .panel-scrim')) { render(); return; }
  }
  const target = event.target.closest('[data-etr-info], button, .panel-scrim, .person-profile-backdrop'); if (!target) return;
  if (target.dataset.mobileOutagePage) { state.page = target.dataset.mobileOutagePage; if(state.page==='outage-map')openOutageMap(state); render(); document.querySelector('.mobile-outage-picker summary')?.focus(); return; }
  if(target.dataset.correctSummary) { if(modelEvents(selected()).some(event=>event.id===target.dataset.correctSummary&&event.category==='analysis')){state.correctingEvent=target.dataset.correctSummary;render();requestAnimationFrame(()=>document.querySelector(`[data-event-id="${CSS.escape(state.correctingEvent)}"] .message-source-popover`)?.showPopover());}return; }
  if(target.dataset.relatedUpdate) {
    const eventId=target.dataset.relatedUpdate;
    if(state.page==='outage-chat'||state.page==='workspace-chat')state.chatContextTab='timeline';else state.page='detail';
    render();requestAnimationFrame(()=>{const event=document.querySelector(`[data-event-id="${CSS.escape(eventId)}"]`);if(event){event.querySelector('.message-source-popover')?.showPopover();event.scrollIntoView({block:'center',behavior:'smooth'});}});return;
  }
  if(target.hasAttribute('data-network-members')){if(['outage-chat','workspace-chat'].includes(state.page))state.chatContextTab='members';else state.page='member';render();return;}
  if(target.dataset.networkAsset||target.dataset.equipmentEvent){selectEquipment(target.dataset.networkAsset||target.dataset.equipmentEvent,{focusAsset:true});return;}
  if(target.dataset.locateMember){
   const member=membersFor(selected()).find(m=>m.id===target.dataset.locateMember);
   if(!member?.coordinates)return;
   inspectMapMember(state,member.id);if(!mapWorkspace.updateSelection({focusMember:true}))render();return;
  }
  if(target.dataset.memberFilterOpen){state.memberFilterOpen=state.memberFilterOpen===target.dataset.memberFilterOpen?null:target.dataset.memberFilterOpen;render();document.querySelector('#member-filter-popover input')?.focus();return;}
  if(target.hasAttribute('data-member-filter-close')){state.memberFilterOpen=null;render();return;}
  if(target.hasAttribute('data-member-clear')){state.memberFilters={};state.memberQuery='';state.memberFilterOpen=null;state.memberPage=0;render();return;}
  if(target.dataset.memberFilterRemove){const key=target.dataset.memberFilterRemove;state.memberFilters[key]=state.memberFilters[key].filter(v=>v!==target.dataset.filterValue);state.memberPage=0;render();return;}
  if(target.dataset.memberSort||target.hasAttribute('data-member-sort-direction')){const current=state.memberSort||{key:'name',direction:'asc'};const key=target.dataset.memberSort||current.key;state.memberSort={key,direction:current.key===key&&current.direction==='asc'?'desc':'asc'};state.memberPage=0;render();return;}
  if(target.dataset.memberPage!==undefined) {state.memberPage=Math.max(0,Number(target.dataset.memberPage));render();return;}
  if (target.dataset.memberMessageAction) {
    if (state.role !== 'dispatch') return;
    const item = selected();
    const action = target.dataset.memberMessageAction;
    if (action === 'dismiss') { dismissedMemberUpdates.add(item.id); render(); return; }
    if (action === 'copy') {
      const body = target.closest('form')?.elements.message.value.trim();
      if (!body) return;
      try { await navigator.clipboard.writeText(body); sendMemberMessagePreview(item, body); toast('Copied. Publication is not confirmed.'); }
      catch { toast('Copy was unavailable. The message is still ready to edit.'); }
      return;
    }
    const index = Number(target.dataset.memberUpdateIndex);
    const message = editableMemberMessageState(item);
    const update = message.sent?.[index];
    if (!update || update.published) return;
    if (action === 'edit') {
      message.draft = update.text;
      update.status = 'Superseded';
      dismissedMemberUpdates.delete(item.id);
      saveMemberMessages(); render();
      document.querySelector('#member-inline-text')?.focus();
    } else if (action === 'publish') {
      if (!window.confirm('Record a manual publication confirmation for this prototype? This does not send or publish the message.')) return;
      update.published = true; update.status = 'Sent'; update.confirmedAt = demoClock;
      update.confirmationSource = `${state.email || 'Prototype user'} · manual confirmation`;
      message.pending=false; message.draft=''; dismissedMemberUpdates.add(item.id);
      localEvent(item, 'communication', 'Member publication manually confirmed', `Authorized user recorded publication for ${update.audience || item.meters} targeted members.`, {communicationId:update.id,communicationStatus:'Sent',original:update.text,relatedEventId:update.relatedEventId});
      saveMemberMessages(); render();
    }
    return;
  }
  if (target.dataset.personProfile) { state.personProfile = { name: target.dataset.personProfile, role: target.dataset.personRole }; render(); return; }
  if (target.dataset.action === 'person-profile-close') { if (target.classList.contains('person-profile-backdrop') && target !== event.target) return; state.personProfile = null; render(); return; }
  if (target.dataset.personOutage) { selectOutage(target.dataset.personOutage); state.personProfile = null; state.page = 'crew'; render(); return; }
  if (target.dataset.teamAction) {
    const type = target.dataset.teamAction;
    if (type === 'remove') {
      const team = editableTeam(selected());
      const key = target.dataset.personKey;
      if (key === 'field') {
        const crewIndex = Number(target.dataset.crewIndex);
        team.crews[crewIndex]?.members.splice(Number(target.dataset.memberIndex), 1);
        if (team.crews[crewIndex]?.members.length === 0) team.crews.splice(crewIndex, 1);
      } else if (key === 'dispatch' || key === 'support') team[key] = null;
      else if (key === 'additional') team.additionalPeople?.splice(Number(target.dataset.personIndex), 1);
      saveTeams(); render();
      return;
    }
    state.teamAction = type === 'cancel' ? null : { type };
    render();
    document.querySelector('#team-person-name')?.focus();
    return;
  }
  if (target.dataset.etrInfo) { const open = target.getAttribute('aria-expanded') !== 'true'; target.setAttribute('aria-expanded', String(open)); return; }
  if(target.hasAttribute('data-bubble-copy')){try{await navigator.clipboard.writeText(target.dataset.bubbleCopy);toast('Copied');}catch{toast('Unable to copy');}return;}
  if(target.dataset.updateRating){const key=target.dataset.updateKey;state.updateRatings[key]=state.updateRatings[key]===target.dataset.updateRating?null:target.dataset.updateRating;storage.write('ratings',state.updateRatings);target.closest('.message-actions').querySelectorAll('[data-update-rating]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.updateRating===state.updateRatings[key])));return;}
  if (target.dataset.chatMessageAction) {
    const action = target.dataset.chatMessageAction;
    const scope = target.dataset.messageScope;
    const index = Number(target.dataset.messageIndex);
    const message = (scope === 'workspace' ? state.workspaceChats[state.activeWorkspaceChatId]?.messages : state.outageChats[state.selected])?.[index];
    if (!message) return;
    if (action === 'copy') { navigator.clipboard.writeText(message.report ? `${window.location.origin}/reports/storm-saidi-saifi-2026-11-09.pdf` : message.body).then(() => toast('Copied')).catch(() => toast('Unable to copy')); return; }
    if (action === 'edit' && message.role !== 'assistant') state.editingChat = `${scope}-${index}`;
    if (action === 'cancel') state.editingChat = null;
    if (action === 'save' && message.role !== 'assistant') {
      const text = document.querySelector('#chat-edit-text')?.value.trim();
      if (!text) return;
      message.body = text; state.editingChat = null; saveChats();
    }
    if (['good', 'bad'].includes(action) && message.role === 'assistant') { message.rating = message.rating === action ? null : action; saveChats(); }
    render(); return;
  }
  if (target.dataset.chatCommand) { runChatCommand(target.dataset.chatKey, target.dataset.chatCommand, target); return; }
  if (target.dataset.refreshConnector) {
    const id = target.dataset.refreshConnector;
    if (!connectorDefinitions.some((connector) => connector.id === id) || connectorChecking.has(id)) return;
    connectorChecking.add(id); render();
    window.setTimeout(() => { connectorTimes[id] = Date.now(); connectorChecking.delete(id); if (state.page === 'connectors') render(); }, 650);
    return;
  }
  if (target.dataset.mapLayer) { const layer = target.dataset.mapLayer; state.mapLayers[layer] = !state.mapLayers[layer]; target.classList.toggle('on', state.mapLayers[layer]); target.setAttribute('aria-pressed', String(state.mapLayers[layer])); if (mapWorkspace.map && mapWorkspace.overlays) { state.mapLayers[layer] ? mapWorkspace.map.addLayer(mapWorkspace.overlays[layer]) : mapWorkspace.map.removeLayer(mapWorkspace.overlays[layer]); } return; }
  if (target.dataset.faultCandidate) { focusFaultCandidate(target.dataset.faultCandidate); return; }
  if (target.dataset.calendarShift) { state.calendarMonth = shiftMonth(state.calendarMonth, Number(target.dataset.calendarShift)); render(); return; }
  if (target.dataset.calendarMode) { state.calendarMode = target.dataset.calendarMode; state.calendarStart = null; render(); return; }
  if (target.dataset.calendarDate) {
    const date = target.dataset.calendarDate;
    if (state.calendarMode === 'day') { setRange(date, date); return; }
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
  if (target.dataset.openProject) { if (state.projects.some((project) => project.id === target.dataset.openProject)) { state.activeProjectId = target.dataset.openProject; state.page = 'project'; state.mobileNav = false; render(); } return; }
  if (target.dataset.addChart) { const project = activeProject(); if (project && projectChartCatalog.some((chart) => chart.id === target.dataset.addChart) && !(project.charts || []).includes(target.dataset.addChart)) { (project.charts ||= []).push(target.dataset.addChart); saveProjects(); render(); } return; }
  if (target.dataset.removeChart) { const project = activeProject(); if (project) { project.charts = (project.charts || []).filter((id) => id !== target.dataset.removeChart); saveProjects(); render(); } return; }
  if (target.dataset.removeFile) { const project = activeProject(); if (project) { project.files = (project.files || []).filter((file) => file.id !== target.dataset.removeFile); saveProjects(); render(); } return; }
  if (target.dataset.chatContextTab) { state.chatContextTab = target.dataset.chatContextTab; if (state.chatContextTab === 'map'){state.mapPanel=false;openOutageMap(state);} render(); return; }
  if (target.dataset.contextOutage) {
    state.day = target.dataset.contextDate; state.rangeStart = state.day;
    selectOutage(target.dataset.contextOutage); state.workspaceContextVisible = true; state.workspaceArtifact = 'outage'; state.chatContextTab = 'timeline'; render(); return;
  }
  if (target.dataset.recentOutage) {
    selectOutage(target.dataset.recentOutage);
    const key = `outage-${state.selected}`;
    state.chatMeta[key] = { ...state.chatMeta[key], unread: false, seenUpdate: memberMessageState(selected()).draft };
    saveChats();
    state.page = 'detail'; state.navPeek = false; state.mobileNav = false; render(); return;
  }
  if (target.dataset.navOutage) { selectOutage(target.dataset.navOutage); state.page = 'detail'; state.navPeek = false; state.mobileNav = false; state.panel = false; render(); return; }
  if (target.dataset.page) { if (target.dataset.page === 'home' && target.closest('#app-sidebar.collapsed') && window.innerWidth > 700) { state.navPeek = true; render(); return; } state.page = target.dataset.page; if(state.page==='outage-map')openOutageMap(state); if (!['project', 'workspace-chat'].includes(state.page)) state.activeProjectId = null; if (state.page === 'outage-chat') state.chatContextExpanded = window.innerWidth <= 700; state.mobileNav = false; state.panel = false; render(); return; }
  if (target.dataset.workspaceChat) { const id = target.dataset.workspaceChat; if (!state.workspaceChats[id]) return; state.activeWorkspaceChatId = id; state.activeProjectId = state.workspaceChats[id].projectId || null; state.page = 'workspace-chat'; state.mobileNav = false; state.panel = false; if (state.chatMeta[`workspace-${id}`]) state.chatMeta[`workspace-${id}`].unread = false; saveChats(); render(); return; }
  if (target.dataset.chatIncident) { const context = state.chatContexts[target.dataset.chatIncident]; if (context?.date) { state.day = context.date; state.rangeStart = context.date; } selectOutage(target.dataset.chatIncident); state.page = 'outage-chat'; state.lastOutageView = 'detail'; state.chatContextExpanded = window.innerWidth <= 700; state.chatContextTab = 'timeline'; state.mobileNav = false; state.panel = false; const meta = state.chatMeta[`outage-${target.dataset.chatIncident}`]; if (meta) meta.unread = false; saveChats(); render(); return; }
  if (target.dataset.incident) { const key = target.closest('.chat-row')?.dataset.chatKey; if (key && state.chatMeta[key]) { state.chatMeta[key].unread = false; saveChats(); } const previousPage = state.page; selectOutage(target.dataset.incident); state.page = ['detail', 'outage-map', 'member', 'crew', 'outage-chat'].includes(previousPage) ? previousPage : 'detail'; if (selected().caseType === 'service' && state.page === 'outage-map') state.page = 'detail'; state.mobileNav = false; state.panel = false; render(); return; }
  if (target.dataset.shareChat !== undefined) {
    const draft = state.outageChats[state.selected]?.[Number(target.dataset.shareChat)];
    if (draft && !draft.shared) {
      draft.shared = true;
      (state.outageDrafts[state.selected] ||= []).push({ ...draft, source: 'You · Shared from outage chat' });
      saveChats();
      render();
    }
    return;
  }
  if (target.dataset.view) { state.view = target.dataset.view; state.viewOverride = true; state.pageIndex = 0; render(); return; }
  if (target.dataset.tab) { state.tab = target.dataset.tab; render(); return; }
  if (target.dataset.expand) { state.expanded.has(target.dataset.expand) ? state.expanded.delete(target.dataset.expand) : state.expanded.add(target.dataset.expand); render(); return; }
  switch (target.dataset.action) {
    case 'location-toggle': {
      document.querySelector('.outage-summary-block .map-maximize')?.click();
      break;
    }
    case 'mobile-chat-back': state.page = selected().caseType === 'service' && state.lastOutageView === 'outage-map' ? 'detail' : state.lastOutageView; render(); break;
    case 'chat-context-toggle': state.chatContextExpanded = !state.chatContextExpanded; render(); break;
    case 'asset-speak': {
      if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) break;
      const resetButton = () => { target.dataset.speaking = 'false'; target.innerHTML = '<span aria-hidden="true">▶</span> Listen to briefing'; target.setAttribute('aria-label', 'Listen to the full asset briefing'); };
      if (target.dataset.speaking === 'true') { window.speechSynthesis.cancel(); resetButton(); break; }
      const asset = assetRecord(selected());
      const summary = selected().canonicalSummary || `${asset.heading}. ${assetLocation(selected())}. ${asset.summary}`;
      if (!summary) break;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(summary);
      utterance.onend = utterance.onerror = resetButton;
      target.dataset.speaking = 'true'; target.innerHTML = '<span aria-hidden="true">■</span> Stop audio'; target.setAttribute('aria-label', 'Stop asset briefing audio');
      window.speechSynthesis.speak(utterance);
      break;
    }
    case 'workspace-summary-toggle': if (window.innerWidth <= 700) { state.mobileContextOpen = !state.mobileContextOpen; state.workspaceContextVisible = true; } else state.workspaceContextVisible = !state.workspaceContextVisible; render(); break;
    case 'report-preview': state.workspaceContextVisible = true; state.workspaceArtifact = 'report'; render(); break;
    case 'workspace-artifact-close': state.workspaceArtifact = null; render(); break;
    case 'asset-detail-close': {
      closeMapInspector(state);if(!mapWorkspace.updateSelection())render();
      requestAnimationFrame(()=>document.querySelector(`[data-network-asset="${CSS.escape(state.mapSelectedAsset||'')}"]`)?.focus());
      break;
    }
    case 'map-close': closeOutageMap(state);render();break;
    case 'map-maximize': openOutageMap(state);render();break;
    case 'map-play': {
      if (mapWorkspace.playback) { stopWeatherPlayback(); break; }
      if (state.stormStep >= weatherMoments().length - 1) { state.stormStep = 0; updateMapTime(); }
      target.textContent = 'Pause'; target.setAttribute('aria-label', 'Pause map timeline');
      mapWorkspace.playback = window.setInterval(() => {
        if (state.stormStep >= weatherMoments().length - 1) { stopWeatherPlayback(); return; }
        state.stormStep += 1;
        updateMapTime();
      }, 300);
      break;
    }
    case 'map-panel': state.mapPanel = !state.mapPanel; render(); break;
    case 'calendar-toggle': state.calendarOpen = !state.calendarOpen; state.calendarStart = null; state.calendarMode = state.rangeStart === state.day ? 'day' : 'range'; state.calendarMonth = state.rangeStart.slice(0, 7); render(); break;
    case 'sidebar': state.sidebar = state.navPeek ? true : !state.sidebar; state.navPeek = false; render(); break;
    case 'outage-nav-toggle': state.outageNavOpen = !state.outageNavOpen; render(); break;
    case 'mobile-nav': state.mobileNav = !state.mobileNav; render(); break;
    case 'new-chat': state.activeProjectId = null; state.page = 'new-chat'; state.mobileNav = false; render(); document.querySelector('#message-input')?.focus(); break;
    case 'create-project': state.createProjectOpen = true; render(); document.querySelector('#project-name')?.focus(); break;
    case 'cancel-project': state.createProjectOpen = false; render(); break;
    case 'project-chat': if (activeProject()) { state.page = 'new-chat'; render(); document.querySelector('#message-input')?.focus(); } break;
    case 'project-upload-chart':
    case 'project-upload-file': {
      const input = document.querySelector('#project-file-input');
      if (input) { input.dataset.kind = target.dataset.action === 'project-upload-chart' ? 'chart' : 'file'; input.accept = input.dataset.kind === 'chart' ? '.svg,.png,.jpg,.jpeg,.webp,.csv,image/*,text/csv' : '.pdf,.txt,.md,.csv,.svg,.png,.jpg,.jpeg,.webp,application/pdf,text/plain,text/markdown,text/csv,image/*'; input.click(); }
      break;
    }
    case 'demo-signout': onboardingVoice.stop(); state.signedIn=false;state.email='';state.fullName='';state.profileEmail='';state.profileCompleted=false;state.role=null;state.onboardingIndex=0;state.onboardingDraft=ONBOARDING_EXAMPLE;state.onboardingDraftKind='example';state.page='onboarding';state.mobileNav=false;state.panel=false;saveDemoAccount();window.history.replaceState({accioOnboarding:0},'');render();break;
    case 'change-role': state.onboardingIndex=0;state.page='onboarding';state.mobileNav=false;window.history.pushState({accioOnboarding:0},'');render();break;
    case 'onboard-next': if(state.page==='onboarding'){
      onboardingVoice.stop();
      if(state.onboardingIndex<3)moveOnboarding(state.onboardingIndex+1);
      else {completeOnboarding(state);saveDemoAccount();window.history.replaceState({},'');render();}
    }break;
    case 'onboard-open': if(state.page==='onboarding'&&state.onboardingIndex===1)moveOnboarding(2);break;
    case 'onboard-back': if(state.page==='onboarding'&&state.onboardingIndex>0)window.history.back();break;
    case 'onboard-example': if(state.page==='onboarding'&&state.onboardingIndex===2){disconnectOnboardingPreview();onboardingVoice.example(onboardingExample(state.role));}break;
    case 'onboard-mic': if(state.page==='onboarding'&&state.onboardingIndex===2){disconnectOnboardingPreview();onboardingVoice.listen(state.onboardingDraft);}break;
    case 'panel': state.panel = true; render(); break;
    case 'panel-close': state.panel = false; render(); break;
    case 'voice': startVoiceComposer(); break;
    case 'voice-cancel': {
      const session = voiceController.session;
      if (!session) break;
      stopVoiceCapture();
      session.form.innerHTML = session.original;
      session.form.classList.remove('voice-composer', 'is-demo', 'is-listening');
      session.form.elements.message.value = session.initialText;
      (session.form.querySelector('#member-inline-text') || session.form.querySelector('#message-input'))?.focus();
      sizeMemberComposer();
      break;
    }
    case 'voice-stop': {
      const session = voiceController.session;
      if (!session) break;
      session.stopped = true;
      if (session.demoTimer) clearInterval(session.demoTimer);
      session.form.classList.remove('is-demo');
      session.recognition?.stop();
      session.stream?.getTracks().forEach((track) => track.stop());
      if (session.animation) cancelAnimationFrame(session.animation);
      voiceStatus('Ready to send or edit.', 'ready');
      break;
    }
    case 'voice-live': startLiveVoiceCapture(); break;
    case 'sample': toast('Additional sample incidents are not included in this prototype.'); break;
  }
});
document.addEventListener('submit', async (event) => {
  if(event.target.matches('.summary-correction-form')) {
   if(!modelEvents(selected()).some(record=>record.id===event.target.dataset.correctionEvent&&record.category==='analysis'))return;
   event.preventDefault();const item=selected();const summary=event.target.elements.summary.value.trim();const headline=event.target.elements.headline.value.trim();if(!summary||!headline)return;
   localEvent(item,'correction','Operational interpretation corrected','A user accepted a corrected shared narrative. Original source evidence is unchanged.',{supersedes:event.target.dataset.correctionEvent,acceptedSummary:summary,acceptedHeadline:headline,changes:[['Headline',item.status,headline],['Summary',briefFor(item),summary]]});
   refreshSnapshots();state.correctingEvent=null;render();return;
  }
  if (event.target.id === 'project-create-form') {
    event.preventDefault();
    const name = event.target.elements.name.value.trim().replace(/\s+/g, ' ').slice(0, 80);
    if (!name) return;
    const project = { id: `project-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, name, charts: [], files: [], reports: [], createdAt: Date.now() };
    state.projects.unshift(project); state.activeProjectId = project.id;
    if (!saveProjects()) { state.projects.shift(); state.activeProjectId = null; toast('Unable to save this project in this browser.'); return; }
    state.createProjectOpen = false; state.page = 'project'; render();
    return;
  }
  if (event.target.id === 'team-action-form') {
    event.preventDefault();
    const action = state.teamAction;
    const name = event.target.elements.name.value.trim().replace(/\s+/g, ' ').slice(0, 80);
    if (!action || !name) return;
    const team = editableTeam(selected());
    if (action.type === 'add') {
      const role = event.target.elements.role.value;
      if (role === 'field') {
        const crewIndex = event.target.elements.crew.value === 'new' ? -1 : Number(event.target.elements.crew.value);
        if (crewIndex >= 0 && team.crews[crewIndex]) team.crews[crewIndex].members.push(name);
        else team.crews.push({ name: event.target.elements.crewName.value.trim().slice(0, 80) || 'Field crew', members: [name] });
      } else if ((role === 'dispatch' || role === 'support') && !team[role]) team[role] = { name };
      else (team.additionalPeople ||= []).push({ name, role: role === 'dispatch' ? 'Dispatch' : role === 'support' ? 'Customer support' : 'Coordinator' });
    }
    state.teamAction = null;
    saveTeams(); render();
    return;
  }
  if (event.target.id === 'feedback-form') {
    event.preventDefault();
    const message = event.target.elements.message.value.trim();
    if (!message) return;
    state.feedback.push({ kind: event.target.elements.kind.value, message, time: new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date()) });
    saveFeedback(); render();
    return;
  }
  if(event.target.id==='onboarding-access'){
    event.preventDefault();
    const form=event.target,fullName=form.elements.fullName.value.trim(),email=form.elements.email.value.trim(),role=form.elements.role.value;
    if(!fullName){form.elements.fullName.setCustomValidity('Enter your full name.');form.elements.fullName.reportValidity();return;}
    if(!email||!form.reportValidity()||!rolesForOnboarding(role))return;
    state.fullName=fullName;state.email=email;state.profileEmail=email;state.role=role;state.profileCompleted=true;state.signedIn=true;
    if(state.onboardingDraftKind==='example')state.onboardingDraft=onboardingExample(role);
    saveDemoAccount();moveOnboarding(1);return;
  }
  if(event.target.id==='onboarding-composer'){
    event.preventDefault();state.onboardingDraft=event.target.elements.message.value;onboardingVoice.stop();
    if(state.onboardingIndex===2)moveOnboarding(3);
    else if(state.onboardingIndex===3){completeOnboarding(state);saveDemoAccount();window.history.replaceState({},'');render();}
    return;
  }
  if (event.target.id !== 'composer' && event.target.id !== 'panel-composer') return;
  event.preventDefault();
  if (event.target.classList.contains('member-update-composer')) {
    const body=event.target.elements.message.value.trim(); if(!body)return;
    try {await navigator.clipboard.writeText(body);sendMemberMessagePreview(selected(),body);toast('Message copied. Publication is not confirmed.');} catch {toast('Copy unavailable. Draft preserved.');}
    return;
  }
  postComposerMessage(event.target.elements.message.value.trim(), { panel: event.target.id === 'panel-composer', voice: event.target.classList.contains('voice-composer'), contextUpdate: state.page === 'outage-map' });
});
document.addEventListener('change', (event) => {
  if(event.target.closest('#onboarding-access')){if(event.target.name==='role')state.role=event.target.value;saveNavigation();return;}
  if (event.target.matches('[data-appearance]')) {
    const key = event.target.dataset.appearance;
    if (!['theme', 'weather', 'motion'].includes(key)) return;
    const scrollTop = document.querySelector('.account-scroll')?.scrollTop || 0;
    state.appearance = normalizeAppearance({...state.appearance, [key]: key === 'motion' ? event.target.checked : event.target.value});
    saveDemoAccount(); render();
    const scroller = document.querySelector('.account-scroll'); if (scroller) scroller.scrollTop = scrollTop;
    document.querySelector(`[data-appearance="${key}"]${key === 'theme' ? ':checked' : ''}`)?.focus({preventScroll:true});
    return;
  }
  if(event.target.matches('[data-example-clock]')) {
   demoClock=event.target.value; refreshSnapshots(); state.memberPage=0;state.assetSelection=null;
   if(selected().detected===false) {state.selected=incidents.find(item=>item.detected!==false)?.id || 'tree';state.chatContextTab='timeline';}
   state.focusedFaultCandidate=selected().primaryCandidate || 'A';saveEnrichment();render();return;
  }
  if(event.target.matches('[data-member-filter]')) {
   const key=event.target.dataset.memberFilter,value=event.target.value;
   if(key==='medical'&&!['dispatch','support'].includes(state.role))return;
   const filters=state.memberFilters||={},values=new Set(filters[key]||[]);
   event.target.checked?values.add(value):values.delete(value);filters[key]=[...values];state.memberPage=0;render();
   [...document.querySelectorAll('[data-member-filter]')].find(el=>el.value===value)?.focus();return;
  }
  if(event.target.matches('[data-member-sort-select]')){state.memberSort={key:event.target.value,direction:state.memberSort?.direction||'asc'};state.memberPage=0;render();return;}
  if (event.target.id === 'project-file-input') {
    const file = event.target.files?.[0];
    const project = activeProject();
    const kind = event.target.dataset.kind === 'chart' ? 'chart' : 'file';
    if (!file || !project) return;
    if (file.size > 750_000) { toast('Choose a file under 750 KB for this browser-local prototype.'); return; }
    if ((project.files || []).length >= 12) { toast('This prototype holds up to 12 files per project.'); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const item = { id: `file-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, name: file.name.slice(0, 120), type: file.type || 'application/octet-stream', size: file.size, data: String(reader.result), kind };
      (project.files ||= []).push(item);
      if (!saveProjects()) { project.files.pop(); toast('Browser storage is full. Remove a file and try again.'); return; }
      render();
    };
    reader.onerror = () => toast('This file could not be read.');
    reader.readAsDataURL(file);
    return;
  }
  if (event.target.id === 'status-filter') { state.statusFilter = event.target.value; state.pageIndex = 0; render(); return; }
  if (event.target.id === 'team-person-role') { event.target.closest('form')?.querySelector('.team-crew-fields')?.toggleAttribute('hidden', event.target.value !== 'field'); return; }
  if (event.target.id === 'calendar-month-select' || event.target.id === 'calendar-year-select') {
    const month = event.target.id === 'calendar-month-select' ? event.target.value : state.calendarMonth.slice(5);
    const year = event.target.id === 'calendar-year-select' ? event.target.value : state.calendarMonth.slice(0, 4);
    state.calendarMonth = `${year}-${month}`;
    render();
  }
});
document.addEventListener('keydown', (event) => {
  if(event.key==='Escape'&&state.memberFilterOpen){state.memberFilterOpen=null;render();return;}
  if (event.key === 'Escape' && state.calendarOpen) { state.calendarOpen = false; state.calendarStart = null; render(); document.querySelector(window.matchMedia('(max-width:700px)').matches ? '.mobile-date-picker .home-date-trigger' : '.home-date-picker .home-date-trigger')?.focus(); }
  if (event.target.id === 'message-input' && event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    event.target.closest('form')?.requestSubmit();
  }
});
document.addEventListener('input', (event) => {
  if(event.target.closest('#onboarding-access')){event.target.setCustomValidity?.('');if(event.target.name==='fullName')state.fullName=event.target.value;if(event.target.name==='email')state.profileEmail=event.target.value;if(event.target.name==='role')state.role=event.target.value;saveNavigation();return;}
  if(event.target.id==='onboarding-composer-input'){onboardingVoice.stop();const status=document.querySelector('#onboarding-voice-status');if(status)status.textContent='Draft edited · ready to continue';state.onboardingDraft=event.target.value;state.onboardingDraftKind='typed';const label=document.querySelector('.onboarding-example-label');if(label)label.textContent='Your draft · Tree on line';saveNavigation();sizeComposers();return;}
  if(event.target.matches('[data-enriched-member-search]')) {const cursor=event.target.selectionStart;state.memberQuery=event.target.value;state.memberPage=0;render();const next=document.querySelector('[data-enriched-member-search]');next?.focus();return;}
  if (event.target.id === 'voice-transcript') {
    if (voiceController.session?.demoTimer) { clearInterval(voiceController.session.demoTimer); voiceController.session.demoTimer = null; voiceController.session.form.classList.remove('is-demo'); voiceStatus('Edited transcript · ready to send.', 'ready'); }
    updateVoiceSend(); return;
  }
  if (event.target.id === 'storm-progress') { stopWeatherPlayback(); state.stormStep = Number(event.target.value); updateMapTime(); return; }
  if (event.target.id === 'message-input') { (state.composerDrafts ||= {})[composerDraftKey()] = event.target.value; saveNavigation(); sizeMemberComposer(); return; }
  if (event.target.id === 'member-inline-text' && state.role === 'dispatch') {
    editableMemberMessageState(selected()).draft = event.target.value;
    saveMemberMessages();
    sizeMemberComposer();
    return;
  }
  if (event.target.matches('[data-member-search]')) {
    const query = event.target.value.trim().toLowerCase();
    const records = event.target.closest('.member-context')?.querySelectorAll('[data-member-record]') || [];
    let visible = 0;
    records.forEach((record) => { record.hidden = !record.dataset.search.includes(query); if (!record.hidden) visible += 1; });
    const empty = event.target.closest('.member-context')?.querySelector('.member-no-results');
    if (empty) empty.hidden = visible !== 0;
    return;
  }
  if (event.target.id !== 'outage-search') return;
  const cursor = event.target.selectionStart;
  state.query = event.target.value;
  state.pageIndex = 0;
  render();
  const next = document.querySelector('#outage-search');
  next?.focus();
  next?.setSelectionRange(cursor, cursor);
});
let wasMobileMap = window.innerWidth <= 700;
let resizingContext = false;
document.addEventListener('pointerdown', (event) => {
  if (!event.target.closest('[data-action="context-resize"]')) return;
  resizingContext = true;
  document.body.classList.add('is-resizing-context');
  event.preventDefault();
});
window.addEventListener('pointermove', (event) => {
  if (!resizingContext) return;
  const layout = document.querySelector('.outage-chat-layout');
  if (!layout) return;
  const maxWidth = Math.max(240, layout.clientWidth - 280);
  const width = Math.max(240, Math.min(maxWidth, layout.getBoundingClientRect().right - event.clientX));
  state.chatContextWidth = Math.round(width);
  setLayoutValues(document.querySelector('.outage-chat-main'),{'--context-width':`${state.chatContextWidth}px`});
  mapWorkspace.map?.invalidateSize();
});
window.addEventListener('pointerup', () => {
  if (!resizingContext) return;
  resizingContext = false;
  fitAssetMap();
  document.body.classList.remove('is-resizing-context');
  saveNavigation();
});
document.addEventListener('keydown', (event) => {
  if (!event.target.matches('[data-action="context-resize"]') || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  const main = document.querySelector('.outage-chat-main');
  const current = parseInt(getComputedStyle(main).getPropertyValue('--context-width'), 10) || 390;
  const layout = document.querySelector('.outage-chat-layout');
  const maxWidth = Math.max(240, layout.clientWidth - 280);
  state.chatContextWidth = Math.round(Math.max(240, Math.min(maxWidth, current + (event.key === 'ArrowLeft' ? 32 : -32))));
  setLayoutValues(main,{'--context-width':`${state.chatContextWidth}px`});
  saveNavigation();
  mapWorkspace.map?.invalidateSize();
});
window.addEventListener('resize', () => {
  const mobile = window.innerWidth <= 700;
  positionMaximizedAssetMap();
  sizeMemberComposer();
  sizeMobileDateHeader();
  if (mobile !== wasMobileMap) {
    // Rebuild responsive navigation markup when crossing the layout breakpoint.
    state.mobileNav = false;
    state.navPeek = false;
    if (mobile && (state.view === 'list' || state.view === 'kanban')) state.view = 'cards';
    if (mobile && state.mapPanel && (state.view === 'weather' || state.page === 'outage-map')) state.mapPanel = false;
    render();
  }
  else mapWorkspace.map?.invalidateSize();
  requestAnimationFrame(fitAssetMap);
  wasMobileMap = mobile;
});
state.focusedFaultCandidate=selected().primaryCandidate || 'A';
render();
window.addEventListener('resize', () => {
  if (!window.matchMedia('(max-width:700px)').matches && state.mobileNav) { state.mobileNav = false; render(); }
  const input = document.querySelector('#message-input');
  if (input && state.page === 'home') input.placeholder = window.matchMedia('(max-width:700px)').matches ? 'Message outage team…' : 'Ask..';
});

// Existing tabs should use the role most recently saved in Account/onboarding.
function syncAccountRole() {
  if (!state.signedIn || ['onboarding', 'intro', 'setup'].includes(state.page)) return;
  const account = readDemoAccount();
  if (account.signedIn !== true) return;
  const appearance = normalizeAppearance(account.appearance);
  const profileChanged=typeof account.name==='string'&&account.name!==state.fullName;
  if(profileChanged)state.fullName=account.name;
  const appearanceChanged = JSON.stringify(appearance) !== JSON.stringify(state.appearance);
  const roleChanged = roles.some(role => role.id === account.role) && account.role !== state.role;
  if (roleChanged) state.role = account.role;
  if (appearanceChanged) state.appearance = appearance;
  if (roleChanged || appearanceChanged || profileChanged) render();
}
window.addEventListener('storage', (event) => {
  if (event.key === 'outage-intelligence-demo-account') syncAccountRole();
});
window.addEventListener('focus', syncAccountRole);

document.addEventListener('keydown', (event) => { if (event.target.matches('[data-etr-info]') && ['Enter', ' '].includes(event.key)) { event.preventDefault(); event.stopPropagation(); event.target.click(); } });

// Stop ambient work in background tabs; preserve the user's explicit pause choice.
window.addEventListener('pagehide',()=>{onboardingVoice.stop();stopVoiceCapture();mapWorkspace.dispose();});
window.addEventListener('pageshow',event=>{if(event.persisted)render();});
document.addEventListener('visibilitychange', () => {
  if(document.hidden)onboardingVoice.stop();
  document.querySelectorAll('[data-weather]').forEach(surface => surface.setAttribute('data-weather-playback', document.hidden || !state.appearance.motion ? 'paused' : 'running'));
});

// Browser Back moves within practice without publishing or creating workspace records.
window.addEventListener('popstate',event=>{if(state.page==='onboarding'&&Number.isInteger(event.state?.accioOnboarding))moveOnboarding(event.state.accioOnboarding,{history:false});});
if(state.page==='onboarding')window.history.replaceState({accioOnboarding:state.onboardingIndex},'');
