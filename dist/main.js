import { renderProfileStep } from './profile-view.js?v=onboarding-profile223';
import { normalizeAppearance, applyAppearance, appearanceSettings } from './appearance.js?v=onboarding-profile223';
import { applyWeatherAppearance } from './weather-background.js?v=onboarding-profile223';
import { outageQueue, compareOutageImpact } from './queue-view.js?v=onboarding-profile223';
import { openOutageMap, closeOutageMap, selectMapEquipment, inspectMapMember, closeMapInspector } from './map-interactions.js?v=onboarding-profile223';
import { renderMessage, messageAction, positionMessageSources } from './message-view.js?v=onboarding-profile223';
import { renderComposer, composerSurface, sizeComposers } from './composer-view.js?v=onboarding-profile223';
import { projectTimeline } from './timeline-model.js?v=onboarding-profile223';
import { connectUpdatesScroll } from './updates-scroll.js?v=onboarding-profile223';
import { memberCollection, memberCommunicationHistory } from './member-view.js?v=onboarding-profile223';
import { createTimelineRenderer } from './timeline-view.js?v=onboarding-profile223';
import { escapeHtml } from './ui-utils.js?v=onboarding-profile223';
import { workflowFor, workflowLabel, statusFor, outageState, etrText, etrRevision, etrRevisionMarkup, compactEta, etrAccessible, journey, cardEtr, outageProgress, mobilePinnedProgress, outageCardContents, card, estimateMinutes } from './outage-presentation.js?v=onboarding-profile223';
import { createMapWorkspace } from './map-workspace.js?v=onboarding-profile223';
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
} from './mock-data.js?v=onboarding-profile223';

import { MODEL_VERSION, DEFAULT_CLOCK, SCENARIO_DATE, CLOCK_CHOICES, minutes, stamp, displayTime, lifecycles, snapshot, eventsFor, communicationsFor, equipmentFor, membersFor, teamSnapshot } from './outage-model.js?v=onboarding-profile223';
function readEnrichmentStore() { try { return JSON.parse(localStorage.getItem('outage-enrichment-v3') || '{}'); } catch { return {}; } }
const enrichmentStore = readEnrichmentStore();
const prototypeTesting = ['localhost','127.0.0.1'].includes(location.hostname) && new URLSearchParams(location.search).has('prototypeTesting');
let demoClock = prototypeTesting && CLOCK_CHOICES.includes(enrichmentStore.clock) ? enrichmentStore.clock : DEFAULT_CLOCK;
const incidents = incidentTemplates.map(item => snapshot({...item,canonicalSummary:item.canonicalSummary || incidentBriefs[item.id]}, demoClock));
const localEvents = enrichmentStore.events || {};
function saveEnrichment() { try { localStorage.setItem('outage-enrichment-v3', JSON.stringify({version:MODEL_VERSION,clock:demoClock,events:localEvents})); } catch {} }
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

function readTeamStore() {
  try { const value = JSON.parse(window.localStorage.getItem('outage-intelligence-teams-november9-v3') || '{}'); return value && typeof value === 'object' && !Array.isArray(value) ? value : {}; }
  catch { return {}; }
}
const teamOverrides = readTeamStore();
function saveTeams() {
  try { window.localStorage.setItem('outage-intelligence-teams-november9-v3', JSON.stringify(teamOverrides)); }
  catch { /* The demo still works without storage. */ }
}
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

function readMemberMessages() {
  try { const value = JSON.parse(window.localStorage.getItem('outage-intelligence-member-messages-november9-v3') || '{}'); return value && typeof value === 'object' && !Array.isArray(value) ? value : {}; }
  catch { return {}; }
}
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

function readDemoAccount() {
  try { return JSON.parse(window.localStorage.getItem('outage-intelligence-demo-account') || '{}'); }
  catch { return {}; }
}
const savedAccount = readDemoAccount();
function readFeedbackStore() {
  try { const value = JSON.parse(window.localStorage.getItem('outage-intelligence-feedback') || '[]'); return Array.isArray(value) ? value : []; }
  catch { return []; }
}
function readChatStore() {
  try { return JSON.parse(window.localStorage.getItem('outage-intelligence-chats') || '{}'); }
  catch { return {}; }
}
const savedChats = readChatStore();
// Remove two duplicate prototype field reports while preserving every other crew message.
const crewReports = savedChats.outageChats?.tree;
if (Array.isArray(crewReports)) {
  const removed = crewReports.filter((message) =>
    message?.role !== 'assistant' &&
    typeof message.body === 'string' &&
    message.body.startsWith('Crew reached the pole near Rogers Road. The replacement insulator is on site, and repair is') &&
    /^(?:20:53|8:53\s*PM|21:14|9:14\s*PM)$/i.test(String(message.time || '').trim())
  );
  if (removed.length) {
    savedChats.outageChats.tree = crewReports.filter((message) => !removed.includes(message));
    const summary = savedChats.summaryUpdates?.tree;
    if (summary && removed.some((message) => message.body === summary.body && message.time === summary.time)) {
      const latestUpdate = [...savedChats.outageChats.tree].reverse().find((message) => message.contextUpdate);
      if (latestUpdate) savedChats.summaryUpdates.tree = { body: latestUpdate.body, time: latestUpdate.time };
      else delete savedChats.summaryUpdates.tree;
    }
    try { window.localStorage.setItem('outage-intelligence-chats', JSON.stringify(savedChats)); }
    catch { /* The current view still reflects the cleanup. */ }
  }
}
const savedWorkspaceChats = savedChats.workspaceChats && typeof savedChats.workspaceChats === 'object' ? savedChats.workspaceChats : {};
if (Array.isArray(savedChats.chatDrafts) && savedChats.chatDrafts.length && !savedWorkspaceChats.legacy) {
  savedWorkspaceChats.legacy = { title: savedChats.meta?.general?.name || 'Earlier workspace chat', date: currentDate, createdAt: 0, messages: savedChats.chatDrafts };
}
// A stable sample ID prevents duplicate chats on refresh.
if (!savedWorkspaceChats['november-9-reliability']) savedWorkspaceChats['november-9-reliability'] = {
  title: 'November 9 · SAIFI and SAIDI review', date: currentDate, contextDate: currentDate, createdAt: 1794268800000,
  messages: [
    { role: 'user', time: '10:00', body: 'Review all November 9 outages and create a SAIFI and SAIDI report. Highlight restoration delays and decisions needed.' },
    { role: 'assistant', time: '15:00', body: 'Five synthetic outages are available for November 9. Review their current summaries and supporting records below.' },
    { role: 'assistant', time: '10:01', body: '', report: 'reliability' }
  ]
};
Object.values(savedWorkspaceChats).forEach((chat) => {
  if (!Array.isArray(chat.messages)) return;
  if (chat.messages.some((message) => message.report === 'city-safety')) chat.title = 'Storm impact on SAIDI and SAIFI';
  chat.messages.forEach((message) => { if (message.report === 'city-safety') message.report = 'reliability'; });
});
const connectorDefinitions = [
  { id: 'oms', name: 'OMS', description: 'Outage records, status, restoration estimates, and crew assignments.', source: 'Outage management system', ageMinutes: 8 },
  { id: 'gis', name: 'GIS', description: 'Feeder routes, poles, service territory, and outage locations.', source: 'Geographic information system', ageMinutes: 23 },
  { id: 'network', name: 'Network connectivity', description: 'Network health and connection signals for affected areas.', source: 'Connectivity monitoring', ageMinutes: 4 },
];
const connectorTimes = Object.fromEntries(connectorDefinitions.map((connector) => [connector.id, Date.now() - connector.ageMinutes * 60_000]));
const connectorChecking = new Set();
function readNavigation() {
  try { const value = JSON.parse(window.sessionStorage.getItem('outage-intelligence-navigation') || '{}'); return value && typeof value === 'object' && !Array.isArray(value) ? value : {}; }
  catch { return {}; }
}
function readProjects() {
  try { const value = JSON.parse(window.localStorage.getItem('outage-intelligence-projects') || '[]'); return Array.isArray(value) ? value.filter((item) => item && typeof item.id === 'string' && typeof item.name === 'string') : []; }
  catch { return []; }
}
const state = { fullName:typeof savedAccount.name==='string'?savedAccount.name:'', profileEmail:savedAccount.email||'', profileCompleted:savedAccount.profileCompleted===true, onboardingStep:savedAccount.profileCompleted===true?'role':'profile', appearance: normalizeAppearance(savedAccount.appearance), page: savedAccount.signedIn === true ? (savedAccount.role ? 'home' : 'onboarding') : 'signin', rangeStart: currentDate, day: currentDate, view: 'cards', viewOverride: false, calendarOpen: false, calendarMode: 'day', calendarMonth: currentDate.slice(0, 7), calendarStart: null, outageNavOpen: true, stormStep: 0, mapPanel: window.innerWidth > 700, mapLayers: { outages: true, trucks: true, feeders: true, weather: true }, pageIndex: 0, query: '', statusFilter: 'all', sort: 'impact', selected: 'tree', focusedFaultCandidate: 'A', lastOutageView: 'detail', sidebar: false, navPeek: false, mobileNav: false, panel: false, chatContextExpanded: false, workspaceArtifact: null, workspaceContextVisible: true, chatContextTab: 'timeline', tab: 'internal', teamAction: null, personProfile: null, introStep: 0, introSelected: false, introChoice: null, introSubmitted: false, introApproved: false, introFeedback: '', introBriefed: false, introMic: 'idle', introReportChatId: null, signedIn: savedAccount.signedIn === true, email: savedAccount.email || '', role: savedAccount.role || null, outageDrafts: savedChats.outageDrafts || {}, outageChats: savedChats.outageChats || {}, chatContexts: savedChats.chatContexts || {}, chatDrafts: savedChats.chatDrafts || [], workspaceChats: savedWorkspaceChats, activeWorkspaceChatId: savedChats.activeWorkspaceChatId || null, chatMeta: savedChats.meta || {}, summaryUpdates: savedChats.summaryUpdates || {}, memberMessages: savedMemberMessages, projects: readProjects(), activeProjectId: null, createProjectOpen: false, feedback: readFeedbackStore(), chatMenu: null, expanded: new Set(), toast: '' };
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
if(['profile','role'].includes(savedNavigation.onboardingStep))state.onboardingStep=savedNavigation.onboardingStep;
if (state.signedIn) {
  const workspacePages = ['home', 'detail', 'outage-map', 'member', 'crew', 'outage-chat', 'new-chat', 'workspace-chat', 'projects', 'project', 'connectors', 'account', 'help'];
  if (state.role && workspacePages.includes(savedNavigation.page)) state.page = savedNavigation.page;
  else if (savedNavigation.page === 'onboarding' || (state.role && ['intro', 'setup'].includes(savedNavigation.page))) state.page = savedNavigation.page;
  if (validDate(savedNavigation.day)) state.day = savedNavigation.day;
  if (validDate(savedNavigation.rangeStart) && savedNavigation.rangeStart <= state.day) state.rangeStart = savedNavigation.rangeStart;
  if (['cards', 'list', 'weather'].includes(savedNavigation.view)) state.view = savedNavigation.view;
  if (typeof savedNavigation.outageNavOpen === 'boolean') state.outageNavOpen = savedNavigation.outageNavOpen;
  state.viewOverride = savedNavigation.viewOverride === true;
  if (typeof savedNavigation.selected === 'string' && [...dayIncidents(), ...incidents].some((item) => item.id === savedNavigation.selected)) state.selected = savedNavigation.selected;
  if (['detail', 'outage-map', 'member', 'crew'].includes(savedNavigation.lastOutageView)) state.lastOutageView = savedNavigation.lastOutageView;
  state.chatContextExpanded = savedNavigation.chatContextExpanded === true || (window.innerWidth <= 700 && savedNavigation.page === 'outage-chat');
  state.chatContextWidth = Math.max(280, Math.min(720, Number(savedNavigation.chatContextWidth) || 390));
  state.composerDrafts = savedNavigation.composerDrafts && typeof savedNavigation.composerDrafts === 'object' && !Array.isArray(savedNavigation.composerDrafts) ? savedNavigation.composerDrafts : {};
  if (['timeline', 'map', 'members', 'team'].includes(savedNavigation.chatContextTab)) state.chatContextTab = savedNavigation.chatContextTab;
  if (typeof savedNavigation.query === 'string') state.query = savedNavigation.query.slice(0, 200);
  if (savedNavigation.statusFilter === 'all' || workflowColumns.some((column) => column.id === savedNavigation.statusFilter)) state.statusFilter = savedNavigation.statusFilter;
  if (typeof savedNavigation.sort === 'string') state.sort = savedNavigation.sort;
  if (Number.isInteger(savedNavigation.pageIndex) && savedNavigation.pageIndex >= 0) state.pageIndex = savedNavigation.pageIndex;
  if (typeof savedNavigation.activeProjectId === 'string' && state.projects.some((project) => project.id === savedNavigation.activeProjectId)) state.activeProjectId = savedNavigation.activeProjectId;
  if (state.page === 'project' && !state.activeProjectId) state.page = 'projects';
}
function saveNavigation() {
  try {
    window.sessionStorage.setItem('outage-intelligence-navigation', JSON.stringify({ page: state.page, onboardingStep:state.onboardingStep, day: state.day, rangeStart: state.rangeStart, view: state.view, viewOverride: state.viewOverride, outageNavOpen: state.outageNavOpen, selected: state.selected, lastOutageView: state.lastOutageView, chatContextExpanded: state.chatContextExpanded, chatContextTab: state.chatContextTab, chatContextWidth: state.chatContextWidth, composerDrafts: state.composerDrafts, query: state.query, statusFilter: state.statusFilter, sort: state.sort, pageIndex: state.pageIndex, activeProjectId: state.activeProjectId }));
  } catch { /* Navigation still works if session storage is unavailable. */ }
}
function saveProjects() {
  try { window.localStorage.setItem('outage-intelligence-projects', JSON.stringify(state.projects)); return true; }
  catch { return false; }
}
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
function saveMemberMessages() {
  try { window.localStorage.setItem('outage-intelligence-member-messages-november9-v3', JSON.stringify(state.memberMessages)); }
  catch { /* The preview still works without storage. */ }
}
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
function saveChats() {
  try { window.localStorage.setItem('outage-intelligence-chats', JSON.stringify({ outageDrafts: state.outageDrafts, outageChats: state.outageChats, chatContexts: state.chatContexts, chatDrafts: state.chatDrafts, workspaceChats: state.workspaceChats, activeWorkspaceChatId: state.activeWorkspaceChatId, meta: state.chatMeta, summaryUpdates: state.summaryUpdates })); }
  catch { /* Local storage may be unavailable. */ }
}
function saveDemoAccount() {
  try { window.localStorage.setItem('outage-intelligence-demo-account', JSON.stringify({ signedIn: state.signedIn, email: state.email, name:state.fullName, profileCompleted:state.profileCompleted, role: state.role, appearance: state.appearance })); }
  catch { /* The prototype still works when local storage is unavailable. */ }
}
function saveFeedback() {
  try { window.localStorage.setItem('outage-intelligence-feedback', JSON.stringify(state.feedback)); }
  catch { /* The prototype still works when local storage is unavailable. */ }
}
const roles = [
  { id: 'dispatch', name: 'Dispatch', summary: 'Coordinate restoration and control outbound updates.', capabilities: ['Post internal messages', 'Approve member notifications', 'View outage history'] },
  { id: 'field', name: 'Field operations', summary: 'Report what crews observe and how repairs are progressing.', capabilities: ['Report field observations', 'Post internal messages', 'View outage history'] },
  { id: 'support', name: 'Customer support', summary: 'Answer member questions using approved outage information.', capabilities: ['Draft member updates', 'View approved notifications', 'View outage history'] },
  { id: 'leadership', name: 'Operations leadership', summary: 'Review the system picture and prepare operational reports.', capabilities: ['Create reports', 'View outage history', 'View approved notifications'] },
];
function roleIcon(id) {
  const paths = {
    dispatch: '<rect x="3" y="4" width="18" height="15" rx="2"/><path d="M3 10h18M8 16h3m2 0h3"/>',
    field: '<path d="M3 7h11v10H3zM14 10h4l3 3v4h-7z"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
    support: '<path d="M4 13v-2a8 8 0 0 1 16 0v2M4 13h3v6H5a2 2 0 0 1-2-2v-2a2 2 0 0 1 1-2Zm16 0h-3v6h2a2 2 0 0 0 2-2v-2a2 2 0 0 0-1-2ZM17 19c0 2-2 3-5 3"/>',
    leadership: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  };
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[id] || paths.leadership}</svg>`;
}
const selected = () => dayIncidents().find((item) => item.id === state.selected) || incidents.find((item) => item.id === state.selected) || incidents[0];
function selectOutage(id) {
  if (!dayIncidents().some((item) => item.id === id) && !incidents.some((item) => item.id === id)) return;
  if (state.selected !== id) { state.teamAction = null; state.assetSelection = null; state.mapSelectedAsset=null;state.mapAssetInspected=false;state.mapNetworkExpanded=false;state.mapNetworkBranches={}; state.memberSelection = null; state.memberQuery = ''; state.memberPage = 0; state.memberFilters={};state.memberSort=null;state.memberFilterOpen=null; state.focusedFaultCandidate = incidents.find(x=>x.id===id)?.primaryCandidate || 'A'; }
  state.selected = id;
}
function validDate(date) { return /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(new Date(`${date}T12:00:00Z`).getTime()); }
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
    const between = state.calendarMode === 'range' && end && date > start && date < end;
    const info = dayInfo(date);
    const heat = info.count === null ? 'unknown' : info.count === 0 ? '0' : info.count <= 12 ? '1' : info.count <= 49 ? '2' : info.count <= 99 ? '3' : '4';
    const countLabel = info.kind === 'service' ? '1 member service case; no outage confirmed' : info.count === null ? 'no data' : info.count === 0 ? 'no outages' : `${info.count} open outages`;
    const peakLabel = hourlyPeaks[date] ? `; example hourly peak ${hourlyPeaks[date]}` : '';
    return `<button type="button" class="calendar-day heat-${heat} ${edge ? 'range-edge' : ''} ${between ? 'in-range' : ''}" data-calendar-date="${date}" aria-label="${formatDate(date)}: ${countLabel}${peakLabel}" title="${formatDate(date)} · ${countLabel}${peakLabel}" aria-pressed="${edge ? 'true' : 'false'}"><span>${i + 1}</span>${info.kind === 'service' ? '<small>1 case</small>' : info.count !== null ? `<small>${info.count}</small>` : ''}</button>`;
  }).join('');
  return `<div class="calendar-month ${second ? 'second-month' : ''}"><h3>${title}</h3><div class="calendar-weekdays">${['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((day) => `<span>${day}</span>`).join('')}</div><div class="calendar-days">${days}</div></div>`;
}
function rangeCalendar() {
  if (!state.calendarOpen) return '';
  const visibleYear = Number(state.calendarMonth.slice(0, 4));
  const visibleMonth = Number(state.calendarMonth.slice(5));
  const monthOptions = Array.from({ length: 12 }, (_, index) => `<option value="${String(index + 1).padStart(2, '0')}" ${index + 1 === visibleMonth ? 'selected' : ''}>${new Intl.DateTimeFormat('en-US', { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2020, index, 1)))}</option>`).join('');
  const yearOptions = Array.from({ length: 7 }, (_, index) => visibleYear - 3 + index).map((year) => `<option value="${year}" ${year === visibleYear ? 'selected' : ''}>${year}</option>`).join('');
  return `<div class="range-popover" role="dialog" aria-label="Select date or range"><div class="range-popover-header"><div class="calendar-jump"><select id="calendar-month-select" aria-label="Calendar month">${monthOptions}</select><select id="calendar-year-select" aria-label="Calendar year">${yearOptions}</select></div><div class="calendar-navigation"><button type="button" data-calendar-shift="-1" aria-label="Previous month">‹</button><button type="button" data-calendar-shift="1" aria-label="Next month">›</button></div></div>${state.calendarStart ? `<p class="calendar-hint">${formatDate(state.calendarStart)} · choose end date</p>` : ''}<div class="calendar-months">${calendarMonth(state.calendarMonth)}</div><div class="calendar-popover-footer"><div class="calendar-mode" role="group" aria-label="Date selection mode"><button type="button" data-calendar-mode="day" class="${state.calendarMode === 'day' ? 'active' : ''}" aria-pressed="${state.calendarMode === 'day'}">Day</button><button type="button" data-calendar-mode="range" class="${state.calendarMode === 'range' ? 'active' : ''}" aria-pressed="${state.calendarMode === 'range'}">Range</button></div></div></div>`;
}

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
  return `<div class="chat-actions-menu" role="menu" aria-label="Chat actions" style="left:${x}px;top:${y}px"><button type="button" role="menuitem" data-chat-command="rename" data-chat-key="${escapeHtml(key)}">Rename</button><button type="button" role="menuitem" data-chat-command="pin" data-chat-key="${escapeHtml(key)}">${meta.pinned ? 'Unpin' : 'Pin'}</button><button type="button" role="menuitem" data-chat-command="unread" data-chat-key="${escapeHtml(key)}">${meta.unread ? 'Mark as read' : 'Mark as unread'}</button><button type="button" role="menuitem" data-chat-command="archive" data-chat-key="${escapeHtml(key)}">${meta.archived ? 'Restore from archive' : 'Archive'}</button><button type="button" role="menuitem" class="chat-delete" data-chat-command="delete" data-chat-key="${escapeHtml(key)}">Permanently delete</button></div>`;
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
  if (bar) shell.style.setProperty('--mobile-date-header-height', `${Math.ceil(bar.getBoundingClientRect().height)}px`);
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
  return `<main class="main-content outage-chat-main workspace-chat-main ${artifact ? 'workspace-artifact-open' : ''} ${state.workspaceContextVisible ? '' : 'workspace-summary-hidden'}" style="--context-width: ${state.chatContextWidth || 470}px"><header class="page-header chat-page-header"><button type="button" class="header-back" data-page="${project ? 'project' : 'home'}" aria-label="Back">←</button><h1>${escapeHtml(state.chatMeta[`workspace-${state.activeWorkspaceChatId}`]?.name || chat.title)}</h1>${chatNavigationActions(`workspace-${state.activeWorkspaceChatId}`)}</header><div class="outage-chat-layout workspace-chat-layout"><section class="outage-chat-thread workspace-chat-thread" aria-label="Conversation about all outages"><div class="outage-chat-scroll">${messages}</div>${composer()}</section>${state.workspaceContextVisible ? artifact || `<aside class="workspace-context-rail" aria-label="Chat context">${context}</aside>` : ''}</div></main>`;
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
  if (item.caseType === 'service') return `<section class="detail-summary outage-summary-block" aria-label="Service case summary"><div class="outage-summary-heading"><h2>No network outage confirmed</h2></div><div class="outage-summary-facts"><span><strong>1</strong> member report</span></div><p>One member reports no power. The meter signal and nearby reports need review before this is classified as a network outage.</p></section>`;
  return `<section class="detail-summary outage-summary-block" aria-label="Outage summary">${lifecycles[item.id] ? exampleClockControl() : ''}<div class="summary-layout"><div class="summary-copy"><p class="summary-operational-status">${escapeHtml(statusFor(item))}</p><p class="summary-narrative">${escapeHtml(briefFor(item))}</p>${item.followUp?`<p class="summary-follow-up">${escapeHtml(item.followUp)}</p>`:''}${fieldLocationActions(item, 'summary-briefing-actions')}</div><div class="summary-map-column">${assetContent(item, true)}</div></div><div class="summary-progress">${outageProgress(item,{showStatus:true})}</div></section>`;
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
  return `<main class="main-content outage-chat-main ${state.chatContextExpanded ? 'chat-context-collapsed' : ''} ${state.workspaceContextVisible ? '' : 'chat-summary-hidden'}" style="--context-width: ${state.chatContextWidth || 390}px"><header class="page-header outage-chat-header"><div class="chat-header-tab"><h1>Private</h1>${chatNavigationActions(`outage-${item.id}`)}</div><div class="outage-header-tab"><span class="outage-header-tab-icon" aria-hidden="true">${icon('ph-plug')}</span><span class="outage-header-tab-name">${escapeHtml(item.title)}</span><span class="outage-header-tab-type">Outage</span>${outageContextControls()}<button type="button" data-action="chat-context-toggle" aria-label="Close ${escapeHtml(item.title)} outage panel" title="Close outage panel">×</button></div></header><div class="outage-chat-layout"><section class="outage-chat-thread" aria-label="Private conversation about ${escapeHtml(item.title)}"><div class="outage-chat-scroll"><p class="chat-privacy-note">Your conversation with Accio. Messages aren’t posted to the outage.</p>${messages}</div>${composer()}</section>${chatScopeRail()}${outageContext()}</div></main>`;
}

function panel() {
  const item = selected();
  return `<div class="panel-scrim" data-action="panel-close"></div><aside class="conversation-panel" aria-label="${escapeHtml(item.title)} conversation"><header><span>${escapeHtml(item.title)} · Conversation</span><button data-action="panel-close">Close ×</button></header><div class="panel-scroll"><div class="pinned"><small>Current understanding</small><h2>${item.title}</h2><strong>${statusFor(item)}</strong><div><strong>${item.meters} members</strong><span class="pinned-etr ${item.etrType}">${etrText(item)}${etrRevisionMarkup(item)}</span></div>${item.id === 'tree' ? '<small>Previous predicted ETR 9:55 · part need reported at 9:10</small><p>Delivery, repair completion, switching and service restoration not confirmed.</p>' : ''}</div>${messagesMarkup()}</div>${renderComposer({id:'panel-composer',placeholder:`Post to ${item.title} internal conversation…`,label:'Post to internal conversation',voice:false})}</aside>`;
}

function roleCards() {
  return `<div class="role-grid">${roles.map((role) => `<button type="button" class="role-card ${state.role === role.id ? 'selected' : ''}" data-role="${role.id}" aria-pressed="${state.role === role.id}"><span class="role-illustration">${roleIcon(role.id)}</span><span class="role-card-top"><strong>${role.name}</strong><span class="role-check" aria-hidden="true">${state.role === role.id ? '✓' : ''}</span></span></button>`).join('')}</div>`;
}
function signInPage() {
  return `<div class="auth-shell signin-shell"><header class="auth-topbar"><strong>${productName}</strong><span>Workspace preview</span></header><main class="auth-center"><form class="auth-card" id="signin-form" autocomplete="off"><h1>Sign in</h1><p>Enter your email to continue.</p><div class="auth-fields"><label for="signin-email">Email<input id="signin-email" name="email" type="text" inputmode="email" enterkeyhint="go" autocomplete="off" placeholder="you@company.com" required /></label></div><button type="submit" class="auth-primary">Continue <span aria-hidden="true">→</span></button></form></main></div>`;
}
function onboardingPage() {
  if(state.onboardingStep==='profile')return renderProfileStep({productName,fullName:state.fullName,email:state.profileEmail||state.email});
  const activeRole = roles.find((role) => role.id === state.role);
  return `<div class="auth-shell onboarding-shell"><header class="auth-topbar"><strong>${productName}</strong><button type="button" data-action="demo-signout">Sign out</button></header><main class="onboarding-content"><button type="button" class="onboarding-back" data-action="onboarding-profile">← Back to profile</button><div class="onboarding-heading"><h1>Choose your role</h1></div>${roleCards()}<div class="onboarding-actions"><span>${activeRole ? `${activeRole.name} selected` : 'Select a role to continue'}</span><button type="button" class="auth-primary" data-action="review-setup" ${activeRole ? '' : 'disabled'}>Continue <span aria-hidden="true">→</span></button></div></main></div>`;
}
function practiceScenario() {
  const scenarios = {
    office: {
      alert: 'Member update requested', heading: 'Tree on line', context: '850 members affected', source: '850 members are affected. Predicted ETR is 10:40. The crew is waiting for a replacement insulator.',
      openTitle: 'Review an outage update', title: 'Choose the member update',
      choices: ['A crew is on site. The predicted restoration time is 10:40; the repair is waiting for a replacement part.', 'Power has been restored to every member.', 'The crew has not arrived and no estimate is available.'],
      send: 'Request approval ↑',
    },
    field: {
      alert: 'Crew assignment', heading: 'Tree on line', context: 'Near Rogers Road · Pole 1840-31-0008', source: 'The crew found a broken insulator. The replacement is on Truck 357; repair has not started.',
      openTitle: 'Open your crew assignment', title: 'Report what you found',
      choices: ['Broken insulator found. Replacement is on Truck 357; repair has not started.', 'The replacement is installed and restoration checks are complete.', 'The fault is still unknown and no crew has arrived.'],
      send: 'Post field report ↑',
    },
  };
  return scenarios[state.role === 'field' ? 'field' : 'office'];
}
function fieldPracticeIcon(index) {
  const paths = [
    '<path d="M4 16.5 9.5 11m1.5-1.5 3-3m-1-3.5a5 5 0 0 0 7 7l-6 6-4-4-6 6 2 2 6-6"/>',
    '<circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5L16 9"/>',
    '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.7 2.7 0 0 1 5.2 1c0 1.7-2.7 2-2.7 3.4M12 17h.01"/>',
  ];
  return `<span class="field-choice-icon field-choice-icon-${index}" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[index]}</svg></span>`;
}
function practiceSummary(isField) {
  const variants = isField
    ? [
        ['Repair starting', 'Broken insulator found. The replacement is on Truck 357; repair has not started.'],
        ['Checks complete', 'The replacement is installed and restoration checks are complete.'],
        ['Cause unknown', 'The fault is still unknown and no crew has arrived.'],
      ]
    : [
        ['Crew on site', '850 members affected. Predicted restoration time is 10:40; repair is waiting for a replacement part.'],
        ['Restored', 'Power has been restored to every member.'],
        ['Crew not on site', 'The crew has not arrived and no estimate is available.'],
      ];
  const selected = state.introChoice === null
    ? isField
      ? ['Tree on line', 'Crew assigned near Rogers Road. A broken insulator has been found.']
      : ['Tree on line', '850 members affected. Crew on site, waiting for a replacement insulator. Predicted ETR 10:40.']
    : variants[state.introChoice];
  const status = state.introApproved ? 'Approved' : state.introSubmitted ? isField ? 'Sent to dispatch' : 'Waiting for approval' : state.introChoice === null ? 'Current summary' : state.introChoice === 0 ? 'Proposed summary' : 'Needs review';
  return `<section class="practice-summary" aria-label="Outage summary" aria-live="polite"><span class="practice-status ${state.introChoice > 0 ? 'needs-changes' : ''}">${status}</span><h2>${escapeHtml(selected[0])}</h2><p>${escapeHtml(selected[1])}</p></section>`;
}
function introPage() {
  const step = Math.max(0, Math.min(2, state.introStep));
  const scripts = {
    dispatch: { prompt: 'Draft an SMS update for members affected by this outage.', output: 'Crews are repairing a tree-related outage affecting 850 members. The predicted restoration time is 10:40. We will share another update when the estimate changes.', heading: 'Send a member update', action: 'Send SMS preview' },
    field: { prompt: 'Report what you found at the outage.', output: 'Broken insulator found near Rogers Road. Replacement is on Truck 357; repair has not started.', heading: 'Share field findings', action: 'Post findings to dispatch' },
    support: { prompt: 'Log a note about the member calls.', output: 'Members report intermittent power near Rogers Road. I shared the approved ETR and flagged a callback request.', heading: 'Save an internal note', action: 'Save note' },
    leadership: { prompt: 'Create a report across these outages.', output: 'Create a report across outages showing member impact, restoration status, and reliability measures.', heading: 'Create a report', action: 'Create report in chat' },
  };
  const scenario = scripts[state.role] || scripts.dispatch;
  const content = step === 0
    ? `<div class="practice-stage"><h1>Find the outage that needs you</h1><p>Three outages are open. Select the one marked for action.</p><div class="practice-outage-list"><div class="practice-outage-row"><span><strong>Wire across driveway</strong><small>12 members · crew traveling</small></span></div><button type="button" class="practice-outage-row actionable" data-action="intro-open" aria-label="Open Tree on line outage"><i class="practice-alert-dot" aria-hidden="true"></i><span><strong>Tree on line</strong><small>850 members · part needed · predicted ETR 10:40</small></span><b aria-hidden="true">→</b></button><div class="practice-outage-row"><span><strong>Broken pole</strong><small>260 members · repair underway</small></span></div></div></div>`
    : step === 1
      ? `<div class="practice-stage"><h1>${state.role === 'field' ? 'Listen, then respond' : 'Talk to the outage workspace'}</h1><div class="practice-summary"><span class="practice-status">Tree on line · 850 members</span><h2>${state.role === 'field' ? 'Crew briefing' : 'Outage context'}</h2><p>${state.role === 'field' ? 'A crew is assigned near Rogers Road. The replacement insulator is on Truck 357. Tell dispatch what you found.' : 'The crew is on site and waiting for a replacement insulator. Predicted ETR is 10:40.'}</p></div>${state.role === 'field' ? `<button type="button" class="practice-listen" data-action="intro-listen">${state.introBriefed ? '↻ Replay briefing' : '▶ Listen to briefing'}</button>` : ''}<div class="practice-voice-box ${state.introMic === 'listening' ? 'is-listening' : ''}"><span class="practice-composer-label">${state.introMic === 'listening' ? 'Listening' : 'Try saying'}</span><p>“${escapeHtml(scenario.prompt)}”</p>${state.introMic === 'listening' ? `<div class="practice-listening-row"><span class="practice-waveform" aria-label="Microphone is on">${Array.from({ length: 18 }, () => '<i></i>').join('')}</span><button type="button" class="practice-mic" data-action="intro-stop">Stop and review ↑</button></div>` : `<button type="button" class="practice-mic" data-action="intro-mic" ${state.role === 'field' && !state.introBriefed ? 'disabled' : ''} aria-label="Allow microphone and simulate voice request">${icon('mic')}<span>${state.introMic === 'requesting' ? 'Requesting microphone…' : 'Talk to workspace'}</span></button>`}<small>Microphone permission is requested when you tap Talk. This practice shows a sample transcript; audio is not saved.</small>${state.introMic === 'denied' ? '<button type="button" class="practice-fallback" data-action="intro-voice-fallback">Use sample transcript instead</button>' : ''}</div></div>`
      : `<div class="practice-stage"><h1>${escapeHtml(scenario.heading)}</h1><div class="practice-review"><small>VOICE REQUEST</small><strong>${escapeHtml(scenario.prompt)}</strong><span>Sample transcript · no audio saved</span></div><div class="composer-box practice-approval-composer"><span class="practice-composer-label">${state.role === 'dispatch' ? 'SMS preview' : state.role === 'field' ? 'Field report' : state.role === 'support' ? 'Internal note' : 'Report request'}</span><p>${escapeHtml(scenario.output)}</p><div class="practice-composer-actions"><button type="button" class="send-button" data-action="intro-finish">${escapeHtml(scenario.action)} ↑</button>${state.role === 'dispatch' ? '<button type="button" class="practice-copy" data-action="intro-copy">Copy SMS</button>' : ''}</div></div>${state.introFeedback ? `<p class="practice-feedback" role="status">${escapeHtml(state.introFeedback)}</p>` : ''}</div>`;
  return `<div class="auth-shell intro-shell"><header class="auth-topbar"><strong>${productName}</strong><button type="button" data-action="demo-signout">Sign out</button></header><main class="intro-main"><div class="intro-card practice-card"><div class="intro-dots" aria-label="Step ${step + 1} of 3">${[0, 1, 2].map((index) => `<i class="${index === step ? 'active' : ''}"></i>`).join('')}</div>${content}<div class="intro-footer"><button type="button" class="intro-back" data-action="intro-back">← Back</button><span>Step ${step + 1} of 3</span></div></div></main></div>`;
}
function setupPage() {
  const activeRole = roles.find((role) => role.id === state.role);
  return `<div class="auth-shell"><header class="auth-topbar"><strong>${productName}</strong><button type="button" data-action="demo-signout">Sign out</button></header><main class="auth-center"><div class="auth-card setup-card"><div class="setup-mark" aria-hidden="true">✓</div><h1>You’re all set</h1><p>Your ${activeRole?.name || 'selected'} workspace is ready.</p><div class="setup-details"><span>Workspace access <strong>Ready</strong></span><span>Role <strong>${activeRole?.name || 'Not selected'}</strong></span></div><button type="button" class="auth-primary" data-action="enter-workspace">Open workspace <span aria-hidden="true">→</span></button></div></main></div>`;
}
function accountPage() {
  const activeRole = roles.find((role) => role.id === state.role);
  const archived = chatEntries().filter((entry) => entry.meta.archived);
  return `<main class="main-content account-main"><header class="account-header"><div><h1>Account</h1><p>Your role, appearance, connections, and archived chats.</p></div><span class="account-state">Signed in · Demo workspace</span></header><div class="account-scroll"><section class="account-profile" aria-label="Account details"><div class="profile-avatar">${icon('account')}</div><div class="profile-copy"><h2>${escapeHtml(state.fullName || state.email || 'Demo workspace user')}</h2><p>${escapeHtml(state.fullName?state.email:state.email?'Signed in to this prototype workspace':'Email not recorded for this session')}</p></div><button type="button" class="account-session-button" data-action="demo-signout">Sign out</button></section><section class="account-role-summary"><div><span class="account-eyebrow">CURRENT ROLE</span><h2>${activeRole?.name || 'No role selected'}</h2><p>${activeRole?.summary || 'Choose a role to set up your workspace.'}</p></div><button type="button" data-action="change-role">Change role →</button></section>${appearanceSettings(state.appearance)}<section class="account-utility"><div><h2>Connectors</h2><p>Review connected systems and sample data freshness.</p></div><button type="button" data-page="connectors">Open connectors →</button></section><section class="account-utility"><div><h2>Help & feedback</h2><p>Find guidance or tell us what would make the workspace better.</p></div><button type="button" data-page="help">Open help →</button></section><section class="account-archive" aria-label="Archived chats"><div class="account-section-heading"><div><h2>Archived chats</h2><p>Archived chats leave the sidebar and can be restored here.</p></div><span>${archived.length}</span></div>${archived.length ? `<div class="account-archive-list">${archived.map((entry) => `<div class="account-archive-row"><span>${escapeHtml(entry.meta.name || entry.label)}</span><button type="button" data-chat-command="archive" data-chat-key="${escapeHtml(entry.key)}" aria-label="Unarchive ${escapeHtml(entry.meta.name || entry.label)}">Unarchive</button></div>`).join('')}</div>` : '<p class="account-archive-empty">No archived chats.</p>'}</section><p class="permission-note">This is a prototype session. Role selection previews the onboarding experience; access rules are not enforced yet.</p></div></main>`;
}
function helpPage() {
  const latest = state.feedback.at(-1);
  return `<main class="main-content account-main"><header class="account-header"><div><span class="account-eyebrow">ACCOUNT</span><h1>Help & feedback</h1><p>Get oriented and share feedback on this workspace.</p></div><button type="button" class="account-back" data-page="account">← Account</button></header><div class="account-scroll help-scroll"><section class="help-guides" aria-label="Help"><h2>How can we help?</h2><div class="help-guide"><strong>Find outage details</strong><p>Open an outage to see its overview and updates. Expand the map in the summary, or choose Map for the full view. Members and Team remain available above.</p></div><div class="help-guide"><strong>Recover a chat</strong><p>Open Account → Archived chats and choose Unarchive. It will return to the sidebar.</p></div><div class="help-guide"><strong>Check source data</strong><p>Open Connectors to review sample update times and refresh a prototype connection.</p></div></section><section class="feedback-card"><h2>Submit feedback</h2><p>Tell us what was confusing or what you expected to happen.</p><form id="feedback-form"><label for="feedback-kind">Topic</label><select id="feedback-kind" name="kind"><option value="Idea">Idea</option><option value="Problem">Problem</option><option value="Other">Other</option></select><label for="feedback-message">Your feedback</label><textarea id="feedback-message" name="message" rows="5" maxlength="1000" placeholder="Describe your suggestion or issue…" required></textarea><button type="submit">Submit feedback</button></form><small>Prototype only: feedback is saved in this browser and is not sent to a support team.</small>${latest ? `<div class="feedback-saved" role="status"><strong>Last saved feedback</strong><span>${escapeHtml(latest.kind)} · ${escapeHtml(latest.time)}</span><p>${escapeHtml(latest.message)}</p></div>` : ''}</section></div></main>`;
}
const projectChartCatalog = [
  { id: 'impact', name: 'Member impact distribution', values: [56, 38, 24, 16, 10], labels: ['1', '2–5', '6–10', '11–50', '51+'] },
  { id: 'hourly', name: 'Open outages by hour', values: [18, 19, 24, 30, 38, 31, 25], labels: ['00', '04', '08', '12', '16', '20', '24'] },
  { id: 'device', name: 'Device mix', values: [52, 30, 17, 10, 7], labels: ['OH', 'Fuse', 'Pole', 'UG', 'Other'] },
];
function sampleChartSvg(chart) {
  const bars = chart.values.map((value, index) => `<rect x="${24 + index * (280 / chart.values.length)}" y="${150 - value * 1.9}" width="${Math.max(20, 230 / chart.values.length)}" height="${value * 1.9}" rx="3" fill="${index === 0 ? '#157f88' : '#83b4b2'}"/><text x="${27 + index * (280 / chart.values.length)}" y="169" font-size="10" fill="#66736e">${escapeHtml(chart.labels[index])}</text>`).join('');
  return `<svg viewBox="0 0 320 185" role="img" aria-label="Illustrative ${escapeHtml(chart.name)} chart"><line x1="18" y1="151" x2="304" y2="151" stroke="#c6ceca"/>${bars}</svg>`;
}
function projectCollection() {
  return `<main class="main-content projects-main"><div class="projects-header"><div><h1>Projects</h1><p>Keep charts, files, reports, and conversations together.</p></div><button type="button" class="project-primary" data-action="create-project">+ New project</button></div><div class="projects-scroll">${state.projects.length ? `<div class="project-grid">${state.projects.map((project) => `<button type="button" class="project-tile" data-open-project="${escapeHtml(project.id)}"><span class="project-folder-icon" aria-hidden="true">${icon('ph-folder')}</span><strong>${escapeHtml(project.name)}</strong><small>${(project.charts || []).length + (project.files || []).filter((file) => file.kind === 'chart').length} charts · ${(project.files || []).filter((file) => file.kind !== 'chart').length} files · ${(project.reports || []).length} reports</small><span>Open project →</span></button>`).join('')}</div>` : '<div class="project-empty"><span aria-hidden="true">▤</span><h2>Start with a project</h2><p>Create one place for the charts and source files you use to review outages.</p><button type="button" class="project-primary" data-action="create-project">Create project</button></div>'}</div>${state.createProjectOpen ? '<div class="project-modal-backdrop"><section class="project-modal" role="dialog" aria-modal="true" aria-labelledby="project-modal-title"><h2 id="project-modal-title">New project</h2><p>Give this collection of charts, files, and chats a name.</p><form id="project-create-form"><label for="project-name">Project name</label><input id="project-name" name="name" maxlength="80" autocomplete="off" required placeholder="e.g. Storm response"/><div class="project-modal-actions"><button type="button" data-action="cancel-project">Cancel</button><button type="submit" class="project-primary">Create project</button></div></form></section></div>' : ''}</main>`;
}
function projectDetail() {
  const project = activeProject();
  if (!project) return projectCollection();
  const charts = project.charts || [];
  const uploads = project.files || [];
  const reports = project.reports || [];
  const projectChats = Object.entries(state.workspaceChats).filter(([, chat]) => chat.projectId === project.id);
  return `<main class="main-content projects-main"><div class="projects-header project-detail-header"><div><button type="button" class="project-back" data-page="projects">← Projects</button><h1>${escapeHtml(project.name)}</h1><p>Keep charts and files beside project chats. This demo does not analyze file contents.</p></div><button type="button" class="project-primary" data-action="project-chat">Ask with this context →</button></div><div class="projects-scroll"><section class="project-section"><div class="project-section-heading"><div><h2>Charts</h2><p>Imported charts and illustrative templates.</p></div><button type="button" data-action="project-upload-chart">+ Import chart</button></div><div class="project-chart-grid">${charts.map((id) => { const chart = projectChartCatalog.find((item) => item.id === id); return chart ? `<article class="project-chart-card"><div class="project-chart-art">${sampleChartSvg(chart)}</div><div><strong>${escapeHtml(chart.name)}</strong><small>Illustrative template</small></div><button type="button" data-remove-chart="${id}" aria-label="Remove ${escapeHtml(chart.name)} from project">×</button></article>` : ''; }).join('')}${uploads.filter((file) => file.kind === 'chart').map((file) => `<article class="project-chart-card"><div class="project-chart-art">${file.type.startsWith('image/') ? `<img src="${file.data}" alt="${escapeHtml(file.name)}"/>` : '<span class="project-chart-file-icon">▥</span>'}</div><div><strong>${escapeHtml(file.name)}</strong><small>Imported chart · browser local</small></div><button type="button" data-remove-file="${escapeHtml(file.id)}" aria-label="Remove ${escapeHtml(file.name)}">×</button></article>`).join('')}</div><div class="project-template-picker"><span>Add an illustrative chart</span>${projectChartCatalog.filter((chart) => !charts.includes(chart.id)).map((chart) => `<button type="button" data-add-chart="${chart.id}">+ ${escapeHtml(chart.name)}</button>`).join('')}</div></section><section class="project-section"><div class="project-section-heading"><div><h2>Files as context</h2><p>Files stay in this browser. Demo chats show linked sources but do not read their contents.</p></div><button type="button" data-action="project-upload-file">+ Add file</button></div>${uploads.filter((file) => file.kind !== 'chart').length ? `<div class="project-file-list">${uploads.filter((file) => file.kind !== 'chart').map((file) => `<div class="project-file-row"><span aria-hidden="true">▤</span><div><strong>${escapeHtml(file.name)}</strong><small>${Math.ceil(file.size / 1024)} KB · browser local</small></div><a href="${file.data}" download="${escapeHtml(file.name)}">Download</a><button type="button" data-remove-file="${escapeHtml(file.id)}" aria-label="Remove ${escapeHtml(file.name)}">×</button></div>`).join('')}</div>` : '<p class="project-muted">Add a PDF, text file, CSV, or image to keep it with this project.</p>'}</section><section class="project-section"><div class="project-section-heading"><div><h2>Reports and chats</h2><p>Outputs created from a project conversation appear here.</p></div></div>${reports.length ? reports.map((report) => `<div class="project-file-row"><span aria-hidden="true">▣</span><div><strong>${escapeHtml(report.title)}</strong><small>Example report · ${escapeHtml(report.date)}</small></div><button type="button" data-workspace-chat="${escapeHtml(report.chatId)}">Open chat →</button></div>`).join('') : ''}${projectChats.map(([id, chat]) => `<div class="project-file-row"><span aria-hidden="true">◌</span><div><strong>${escapeHtml(chat.title)}</strong><small>Project conversation</small></div><button type="button" data-workspace-chat="${escapeHtml(id)}">Open chat →</button></div>`).join('')}${!reports.length && !projectChats.length ? '<p class="project-muted">Start a conversation to work with this project.</p>' : ''}</section></div><input id="project-file-input" type="file" hidden accept=".pdf,.txt,.md,.csv,.svg,.png,.jpg,.jpeg,.webp,application/pdf,text/plain,text/markdown,text/csv,image/*"/></main>`;
}
function connectorsPage() {
  const timestamp = (value) => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(value);
  return `<main class="main-content connectors-main"><header class="page-header"><h1>Connectors</h1></header><div class="connectors-scroll"><div class="connectors-heading"><div><h2>Connected systems</h2><p>Review source data freshness and refresh each connector.</p></div><span class="connectors-demo-label">Prototype connections</span></div><div class="connectors-grid">${connectorDefinitions.map((connector) => `<section class="connector-card" aria-labelledby="connector-${connector.id}"><div class="connector-card-top"><span class="connector-mark" aria-hidden="true">${connector.id === 'network' ? '⌁' : connector.id.toUpperCase()}</span><span class="connector-status"><span aria-hidden="true"></span>Sample data</span></div><h3 id="connector-${connector.id}">${connector.name}</h3><p class="connector-source">${connector.source}</p><p class="connector-description">${connector.description}</p><div class="connector-card-bottom"><div><span>Last data update · demo</span><strong>${timestamp(connectorTimes[connector.id])}</strong></div><button type="button" data-refresh-connector="${connector.id}" ${connectorChecking.has(connector.id) ? 'disabled' : ''}>${connectorChecking.has(connector.id) ? 'Refreshing…' : '↻ Refresh'}</button></div></section>`).join('')}</div><p class="connectors-note">These are sample connectors. Refresh updates the prototype timestamp; no external system is contacted.</p></div></main>`;
}
function placeholder(page) { const names = { settings: 'Settings' }; return `<main class="main-content placeholder-main"><h1>${names[page]}</h1><p>This destination is a placeholder in the prototype.</p>${composer()}</main>`; }

const exampleFieldUpdate = 'Crew reached the pole near Rogers Road. The replacement insulator is on site, and repair is starting now.';
const exampleReportRequest = "How did today's storm impact our SAIDI and SAIFI? Create a report I can download.";
const isReliabilityReportPrompt = (body) => /(storm|saidi|saifi)/i.test(body) && /(impact|numbers|report|download|file)/i.test(body);
let voiceSession = null;
let introStream = null;
function stopIntroMicrophone() {
  introStream?.getTracks().forEach((track) => track.stop());
  introStream = null;
}
function stopVoiceCapture() {
  if (!voiceSession) return;
  const session = voiceSession;
  voiceSession = null;
  if (session.animation) cancelAnimationFrame(session.animation);
  if (session.demoTimer) clearInterval(session.demoTimer);
  if (session.recognition) { session.recognition.onend = null; session.recognition.onresult = null; session.recognition.onerror = null; try { session.recognition.stop(); } catch { /* Already stopped. */ } }
  session.stream?.getTracks().forEach((track) => track.stop());
  session.audioContext?.close().catch(() => {});
}
function voiceStatus(message, mode) {
  const status = document.querySelector('#voice-status');
  if (status) status.textContent = message;
  if (mode) voiceSession?.form.classList.toggle('is-listening', mode === 'listening');
  const stop = document.querySelector('.voice-stop');
  if (stop && mode) {
    const listening = mode === 'listening';
    stop.dataset.action = listening ? 'voice-stop' : 'voice-live';
    stop.setAttribute('aria-label', listening ? 'Stop listening' : 'Use live microphone');
    stop.title = listening ? 'Stop listening' : 'Use live microphone';
    stop.innerHTML = listening ? '<span aria-hidden="true">■</span>' : icon('mic');
  }
}
function updateVoiceSend() {
  const send = document.querySelector('.voice-send');
  const transcript = document.querySelector('#voice-transcript');
  if (send) send.disabled = !transcript?.value.trim();
}
function startVoiceComposer() {
  const form = document.querySelector('#composer');
  if (!form || voiceSession) return;
  const typed = form.elements.message.value;
  const memberVoice = form.classList.contains('member-update-composer');
  voiceSession = { form, original: form.innerHTML, initialText: typed, stream: null, audioContext: null, animation: null, recognition: null, finalText: typed };
  form.classList.add('voice-composer');
  form.innerHTML = composerSurface(`<div class="voice-transcript-row"><textarea id="voice-transcript" name="message" rows="1" wrap="soft" aria-label="Voice message transcript" placeholder="Edit your update…">${escapeHtml(typed)}</textarea><span id="voice-status" class="voice-status sr-only" role="status"></span></div><div class="voice-controls"><button type="button" class="voice-round voice-cancel" data-action="voice-cancel" aria-label="Cancel voice input" title="Cancel"><span aria-hidden="true">×</span></button><div class="voice-waveform" role="img" aria-label="${memberVoice ? 'Voice input waveform' : 'Example playback waveform'}">${Array.from({ length: 25 }, () => '<i></i>').join('')}</div><button type="button" class="voice-round voice-stop" data-action="voice-stop" aria-label="${memberVoice ? 'Stop listening' : 'Stop playback'}" title="${memberVoice ? 'Stop listening' : 'Stop playback'}"><span aria-hidden="true">■</span></button><button type="submit" class="voice-round voice-send" aria-label="${memberVoice ? 'Copy message' : 'Send voice message'}" title="${memberVoice ? 'Copy message' : 'Submit transcript'}" disabled><span aria-hidden="true">↑</span></button></div>`,'voice-composer-panel');
  if (memberVoice) { updateVoiceSend(); startLiveVoiceCapture(); }
  else playExampleUpdate();
}
function startLiveVoiceCapture() {
  const session = voiceSession;
  if (!session) return;
  const form = session.form;
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition || !navigator.mediaDevices?.getUserMedia) { voiceStatus('Speech recognition is unavailable. You can edit and send the transcript.', 'ready'); return; }
  session.example = false;
  session.stopped = false;
  session.finalText = form.querySelector('#voice-transcript')?.value || '';
  voiceStatus('Requesting microphone access', 'ready');
  navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
    if (voiceSession !== session || session.example || session.stopped) { stream.getTracks().forEach((track) => track.stop()); return; }
    session.stream = stream;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) {
      session.audioContext = new AudioContext();
      const source = session.audioContext.createMediaStreamSource(stream);
      const analyser = session.audioContext.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      const samples = new Uint8Array(analyser.frequencyBinCount);
      const bars = [...form.querySelectorAll('.voice-waveform i')];
      const draw = () => {
        if (voiceSession !== session) return;
        analyser.getByteTimeDomainData(samples);
        const activity = samples.reduce((sum, value) => sum + Math.abs(value - 128), 0) / samples.length;
        bars.forEach((bar, index) => { bar.style.height = `${Math.min(22, 5 + activity * (1.2 + (index % 7) * .22))}px`; });
        session.animation = requestAnimationFrame(draw);
      };
      draw();
    }
    const recognition = new Recognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = navigator.language || 'en-US';
    session.recognition = recognition;
    recognition.onresult = (event) => {
      let finalText = session.finalText;
      let interim = '';
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const words = event.results[index][0].transcript.trim();
        if (event.results[index].isFinal) finalText = `${finalText} ${words}`.trim();
        else interim = `${interim} ${words}`.trim();
      }
      session.finalText = finalText;
      const transcript = form.querySelector('#voice-transcript');
      if (transcript) transcript.value = `${finalText} ${interim}`.trim();
      updateVoiceSend();
    };
    recognition.onerror = () => voiceStatus('Listening stopped. Edit or try the example.', 'ready');
    recognition.onend = () => { if (voiceSession === session) { if (!session.example) voiceStatus('Ready to send or edit.', 'ready'); session.stream?.getTracks().forEach((track) => track.stop()); if (session.animation) cancelAnimationFrame(session.animation); } };
    try { recognition.start(); voiceStatus('Listening · words appear as you speak', 'listening'); }
    catch { voiceStatus('Microphone could not start. Type or try the example.', 'ready'); session.stream.getTracks().forEach((track) => track.stop()); }
  }).catch(() => voiceStatus('Microphone unavailable. Type or try the example.', 'ready'));
}
function playExampleUpdate() {
  const session = voiceSession;
  if (!session) return;
  const transcript = session.form.querySelector('#voice-transcript');
  session.example = true;
  session.recognition?.stop();
  session.stream?.getTracks().forEach((track) => track.stop());
  if (session.animation) cancelAnimationFrame(session.animation);
  if (session.demoTimer) clearInterval(session.demoTimer);
  session.form.classList.add('is-demo');
  const words = (['home', 'new-chat', 'workspace-chat'].includes(state.page) ? exampleReportRequest : exampleFieldUpdate).split(' ');
  let count = 0;
  if (transcript) transcript.value = '';
  session.finalText = '';
  updateVoiceSend();
  voiceStatus('Example playback', 'listening');
  session.demoTimer = window.setInterval(() => {
    if (voiceSession !== session || !transcript) { clearInterval(session.demoTimer); return; }
    count = Math.min(words.length, count + 1);
    transcript.value = words.slice(0, count).join(' ');
    session.finalText = transcript.value;
    updateVoiceSend();
    if (count === words.length) {
      clearInterval(session.demoTimer);
      session.demoTimer = null;
      session.form.classList.remove('is-demo');
      voiceStatus('Ready to send or edit', 'ready');
      transcript.focus();
    }
  }, 150);
}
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
  applyAppearance(state.appearance);
  const oldUpdates=document.querySelector('[data-updates-outage]');
  const oldScroller=oldUpdates?.querySelector(':scope > .detail-content');
  const savedUpdateScroll=state.page==='detail'&&oldUpdates?.dataset.updatesOutage===state.selected&&oldScroller?{top:oldScroller.scrollTop,bottom:oldScroller.scrollHeight-oldScroller.clientHeight-oldScroller.scrollTop<80}:null;
  disconnectUpdatesScroll();
  stopVoiceCapture();
  if (['detail', 'outage-map', 'member', 'crew'].includes(state.page)) state.lastOutageView = state.page;
  saveNavigation();
  stopWeatherPlayback();
  window.speechSynthesis?.cancel();
  mapWorkspace.dispose();
  if (state.page === 'signin' || state.page === 'onboarding' || state.page === 'intro' || state.page === 'setup') {
    document.querySelector('#app').innerHTML = state.page === 'signin' ? signInPage() : state.page === 'onboarding' ? onboardingPage() : state.page === 'intro' ? introPage() : setupPage();
    applyWeatherAppearance(document.querySelector('#app'), state.appearance);
    return;
  }
  const scrollLeft = document.querySelector('.main-scroll')?.scrollLeft || 0;
  const sidebarScrollTop = document.querySelector('.chat-section')?.scrollTop || 0;
  if (window.matchMedia('(max-width:700px)').matches && (state.view === 'list' || state.view === 'kanban')) state.view = 'cards';
  const mobileTitle = state.page === 'home' ? homeDatePicker(true) : `<strong>${state.page === 'outage-chat' || state.page === 'workspace-chat' ? 'Chat' : state.page === 'detail' || state.page === 'outage-map' || state.page === 'member' || state.page === 'crew' ? escapeHtml(selected().title) : state.page === 'account' ? 'Account' : state.page === 'help' ? 'Help & feedback' : state.page === 'connectors' ? 'Connectors' : state.page === 'project' ? escapeHtml(activeProject()?.name || 'Projects') : state.page === 'projects' ? 'Projects' : productName}</strong>`;
  const outageViews = [['detail', 'Overview'], ...(selected().caseType === 'service' ? [] : [['outage-map', 'Map']]), ['member', 'Members'], ['crew', 'Team']];
  const inOutageDetails = outageViews.some(([page]) => page === state.page);
  const activeOutageLabel = outageViews.find(([page]) => page === state.page)?.[1] || 'Overview';
  const mobileAppbar = inOutageDetails
    ? `<button class="mobile-menu-button" data-page="home" aria-label="Back to outages">←</button><strong class="mobile-outage-title">${escapeHtml(selected().title)}</strong><details class="mobile-outage-picker"><summary aria-label="Outage view: ${activeOutageLabel}"><span>${activeOutageLabel}</span><span class="mobile-outage-chevron" aria-hidden="true">⌄</span></summary><div class="mobile-outage-menu" role="group" aria-label="Outage views">${outageViews.map(([page, label]) => `<button type="button" data-mobile-outage-page="${page}" class="${state.page === page ? 'on' : ''}" ${state.page === page ? 'aria-current="page"' : ''}>${label}</button>`).join('')}</div></details><button type="button" class="mobile-chat-switch" data-page="outage-chat" aria-label="Open private chat about ${escapeHtml(selected().title)}" title="Private">${icon('message-square')}<span>Private</span></button>`
    : state.page === 'outage-chat'
      ? `<button class="mobile-menu-button" data-action="mobile-chat-back" aria-label="Back to ${escapeHtml(selected().title)} outage details">←</button><strong class="mobile-outage-title">Private · ${escapeHtml(selected().title)}</strong>`
      : `<button class="mobile-menu-button" data-action="mobile-nav" aria-label="Open navigation" aria-expanded="${state.mobileNav}" aria-controls="app-sidebar">${icon('ph-list')}</button>${mobileTitle}${state.page === 'home' ? mobileLayoutSwitch() : ''}`;
  const markup = `<div class="app-shell ${state.sidebar ? 'nav-pinned' : ''} ${state.mobileContextOpen ? 'mobile-summary-open' : ''}"><div class="mobile-appbar">${mobileAppbar}${['workspace-chat', 'outage-chat'].includes(state.page) ? chatNavigationActions(state.page === 'workspace-chat' ? `workspace-${state.activeWorkspaceChatId}` : `outage-${state.selected}`) : ''}</div>${state.mobileNav ? '<button class="mobile-nav-scrim" data-action="mobile-nav" aria-label="Close navigation"></button>' : ''}${sidebar()}${state.page === 'home' ? outages() : state.page === 'new-chat' ? newChat() : state.page === 'workspace-chat' ? workspaceChat() : state.page === 'detail' ? detail() : state.page === 'outage-map' ? outageMap() : state.page === 'member' ? memberMessages() : state.page === 'crew' ? crewPage() : state.page === 'outage-chat' ? outageChat() : state.page === 'projects' ? projectCollection() : state.page === 'project' ? projectDetail() : state.page === 'account' ? accountPage() : state.page === 'help' ? helpPage() : state.page === 'connectors' ? connectorsPage() : placeholder(state.page)}</div>${personProfile()}${chatMenu()}${state.panel ? panel() : ''}${state.toast ? `<div class="toast" role="status">${escapeHtml(state.toast)}</div>` : ''}`;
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
  applyWeatherAppearance(document.querySelector('#app'), state.appearance);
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
  const scroller = document.querySelector('.main-scroll');
  if (state.view === 'kanban' && scroller) scroller.scrollLeft = scrollLeft;
  if (state.page === 'outage-chat' || state.page === 'workspace-chat') {
    const chat = document.querySelector('.outage-chat-scroll');
    if (chat) chat.scrollTop = chat.scrollHeight;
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
try{state.updateRatings=JSON.parse(localStorage.getItem('outage-update-ratings-v1')||'{}');}catch{state.updateRatings={};}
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
  if(target.dataset.updateRating){const key=target.dataset.updateKey;state.updateRatings[key]=state.updateRatings[key]===target.dataset.updateRating?null:target.dataset.updateRating;try{localStorage.setItem('outage-update-ratings-v1',JSON.stringify(state.updateRatings));}catch{}target.closest('.message-actions').querySelectorAll('[data-update-rating]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.updateRating===state.updateRatings[key])));return;}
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
  if (target.dataset.introChoice !== undefined && state.page === 'intro' && [1, 2].includes(state.introStep) && !state.introSubmitted) { state.introChoice = Number(target.dataset.introChoice); state.introApproved = false; state.introFeedback = ''; render(); return; }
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
  if (target.dataset.role) { if (state.signedIn && state.page === 'onboarding' && roles.some((role) => role.id === target.dataset.role)) { state.role = target.dataset.role; render(); } return; }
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
    case 'demo-signout': stopIntroMicrophone(); state.signedIn = false; state.email = '';state.fullName='';state.profileEmail='';state.profileCompleted=false;state.onboardingStep='profile'; state.role = null; state.page = 'signin'; state.mobileNav = false; state.panel = false; saveDemoAccount(); render(); break;
    case 'onboarding-profile': state.onboardingStep='profile';state.profileEmail=state.email;render();break;
    case 'change-role': state.onboardingStep=state.profileCompleted?'role':'profile';state.page = 'onboarding'; state.mobileNav = false; render(); break;
    case 'review-setup': if (state.signedIn && roles.some((role) => role.id === state.role)) { state.introStep = 0; state.introSelected = false; state.introChoice = null; state.introSubmitted = false; state.introApproved = false; state.introFeedback = ''; state.introBriefed = false; state.introMic = 'idle'; state.page = 'intro'; render(); } break;
    case 'intro-open': if (state.page === 'intro' && state.introStep === 0) { state.introSelected = true; state.introStep = 1; render(); } break;
    case 'intro-back': if (state.page === 'intro') { stopIntroMicrophone(); state.introMic = 'idle'; if (state.introStep === 0) {state.page = 'onboarding';state.onboardingStep='role';} else state.introStep -= 1; state.introFeedback = ''; render(); } break;
    case 'intro-listen': if (state.page === 'intro' && state.introStep === 1 && state.role === 'field') {
      state.introBriefed = true; render();
      if (window.speechSynthesis && window.SpeechSynthesisUtterance) window.speechSynthesis.speak(new SpeechSynthesisUtterance('Tree on line near Rogers Road. Eight hundred fifty members affected. The crew found a broken insulator. Replacement is on Truck 357. Report your findings to dispatch.'));
      break;
    }
    case 'intro-mic': if (state.page === 'intro' && state.introStep === 1) {
      if (state.role === 'field' && !state.introBriefed) break;
      state.introMic = 'requesting'; render();
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error('Microphone unavailable');
        introStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        state.introMic = 'listening'; render();
      } catch { state.introMic = 'denied'; state.introFeedback = 'Microphone unavailable. You can continue with the sample transcript.'; render(); }
      break;
    }
    case 'intro-stop': if (state.page === 'intro' && state.introStep === 1 && state.introMic === 'listening') { stopIntroMicrophone(); state.introMic = 'complete'; state.introStep = 2; render(); } break;
    case 'intro-voice-fallback': if (state.page === 'intro' && state.introStep === 1) { state.introStep = 2; render(); } break;
    case 'intro-finish': if (state.page === 'intro' && state.introStep === 2) {
      const time = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      if (state.role === 'dispatch') {
        const message = editableMemberMessageState(incidents.find((item) => item.id === 'tree'));
        (message.sent ||= []).push({ time, text: 'Crews are repairing a tree-related outage affecting 850 members. The predicted restoration time is 10:40. We will share another update when the estimate changes.', preview: true });
        message.pending = false; saveMemberMessages();
      } else if (state.role === 'field' || state.role === 'support') {
        (state.outageDrafts.tree ||= []).push({ time, source: state.role === 'field' ? 'Field operations · Practice report' : 'Customer support · Practice note', body: state.role === 'field' ? 'Broken insulator found near Rogers Road. Replacement is on Truck 357; repair has not started.' : 'Members report intermittent power near Rogers Road. I shared the approved ETR and flagged a callback request.' });
        saveChats();
      } else if (state.role === 'leadership') {
        const id = `practice-report-${Date.now()}`;
        state.workspaceChats[id] = { title: 'Outage impact and reliability report', date: state.day, createdAt: Date.now(), messages: [{ role: 'user', time, body: 'Create a report across outages showing member impact, restoration status, and reliability measures.' }, { role: 'assistant', time, body: '', report: 'reliability' }] };
        state.introReportChatId = id; state.activeWorkspaceChatId = id; saveChats();
      }
      state.page = 'setup'; render(); break;
    }
    case 'intro-copy': if (state.page === 'intro' && state.introStep === 2 && state.role === 'dispatch') {
      const body = document.querySelector('.practice-approval-composer p')?.textContent || '';
      try { await navigator.clipboard.writeText(body); state.page = 'setup'; render(); }
      catch { state.introFeedback = 'Copy was unavailable in this browser. You can use the SMS preview button.'; render(); }
      break;
    }
    case 'intro-next': if (state.page === 'intro') { if (state.introStep === 0 && state.introSelected) state.introStep = 1; else if (state.introStep === 1 && state.introChoice !== null) state.introStep = 2; else if (state.introStep === 2 && (state.role === 'dispatch' ? state.introApproved : state.introSubmitted)) state.page = 'setup'; render(); } break;
    case 'intro-submit': if (state.page === 'intro' && state.introStep === 2 && state.introChoice === 0) { state.introSubmitted = true; render(); } break;
    case 'intro-approve': if (state.page === 'intro' && state.introStep === 2 && state.role === 'dispatch' && state.introSubmitted && state.introChoice === 0) { state.introApproved = true; render(); } break;
    case 'enter-workspace': if (state.signedIn && roles.some((role) => role.id === state.role)) { state.page = state.introReportChatId ? 'workspace-chat' : 'home'; state.sidebar = false; saveDemoAccount(); render(); } break;
    case 'panel': state.panel = true; render(); break;
    case 'panel-close': state.panel = false; render(); break;
    case 'voice': startVoiceComposer(); break;
    case 'voice-cancel': {
      const session = voiceSession;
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
      const session = voiceSession;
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
  if(event.target.id==='profile-form'){
    event.preventDefault();
    const form=event.target,fullName=form.elements.fullName.value.trim(),email=form.elements.email.value.trim();
    if(!fullName){form.elements.fullName.setCustomValidity('Enter your full name.');form.elements.fullName.reportValidity();return;}
    if(!email||!form.reportValidity())return;
    state.fullName=fullName;state.email=email;state.profileEmail=email;state.profileCompleted=true;state.onboardingStep='role';
    saveDemoAccount();render();return;
  }
  if (event.target.id === 'signin-form') {
    event.preventDefault();
    const email = event.target.elements.email.value.trim();
    if (!email) return;
    state.signedIn = true; state.email = email;state.profileEmail=email;state.onboardingStep='profile';state.profileCompleted=false; state.role = null; state.page = 'onboarding'; saveDemoAccount(); render();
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
  if(event.target.closest('#profile-form')){event.target.setCustomValidity('');if(event.target.name==='fullName')state.fullName=event.target.value;if(event.target.name==='email')state.profileEmail=event.target.value;return;}
  if(event.target.matches('[data-enriched-member-search]')) {const cursor=event.target.selectionStart;state.memberQuery=event.target.value;state.memberPage=0;render();const next=document.querySelector('[data-enriched-member-search]');next?.focus();return;}
  if (event.target.id === 'voice-transcript') {
    if (voiceSession?.demoTimer) { clearInterval(voiceSession.demoTimer); voiceSession.demoTimer = null; voiceSession.form.classList.remove('is-demo'); voiceStatus('Edited transcript · ready to send.', 'ready'); }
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
  document.body.style.cursor = 'col-resize';
  document.body.style.userSelect = 'none';
  event.preventDefault();
});
window.addEventListener('pointermove', (event) => {
  if (!resizingContext) return;
  const layout = document.querySelector('.outage-chat-layout');
  if (!layout) return;
  const maxWidth = Math.max(240, layout.clientWidth - 280);
  const width = Math.max(240, Math.min(maxWidth, layout.getBoundingClientRect().right - event.clientX));
  state.chatContextWidth = Math.round(width);
  document.querySelector('.outage-chat-main')?.style.setProperty('--context-width', `${state.chatContextWidth}px`);
  mapWorkspace.map?.invalidateSize();
});
window.addEventListener('pointerup', () => {
  if (!resizingContext) return;
  resizingContext = false;
  fitAssetMap();
  document.body.style.cursor = '';
  document.body.style.userSelect = '';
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
  main.style.setProperty('--context-width', `${state.chatContextWidth}px`);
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
document.addEventListener('visibilitychange', () => {
  document.querySelectorAll('[data-weather]').forEach(surface => surface.setAttribute('data-weather-playback', document.hidden || !state.appearance.motion ? 'paused' : 'running'));
});
