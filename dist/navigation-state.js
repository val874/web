import {onboardingExample,ONBOARDING_EXAMPLE} from './onboarding-model.js?v=prototype-member-message252';
export const rolesForOnboarding=role=>['dispatch','field','support','leadership'].includes(role);
export const validDate=date=>/^\d{4}-\d{2}-\d{2}$/.test(date)&&!Number.isNaN(new Date(`${date}T12:00:00Z`).getTime());
export function restoreNavigation(state,savedNavigation,{width,dayIncidents,incidents,workflowColumns}) {
const practice = savedNavigation.onboardingPractice;
if(practice && typeof practice==='object') {
 state.onboardingIndex=Number.isInteger(practice.step)?Math.max(0,Math.min(3,practice.step)):0;
 state.onboardingDraft=typeof practice.draft==='string'?practice.draft:ONBOARDING_EXAMPLE;
 state.onboardingDraftKind=['speech','typed'].includes(practice.kind)?practice.kind:'example';
 if(typeof practice.fullName==='string')state.fullName=practice.fullName;
 if(typeof practice.email==='string')state.profileEmail=practice.email;
 if(rolesForOnboarding(practice.role))state.role=practice.role;
}
if(state.onboardingDraftKind==='example')state.onboardingDraft=onboardingExample(state.role);


if (state.signedIn) {
  const workspacePages = ['home', 'detail', 'outage-map', 'member', 'crew', 'outage-chat', 'new-chat', 'workspace-chat', 'projects', 'project', 'connectors', 'account', 'help'];
  if (state.role && workspacePages.includes(savedNavigation.page)) state.page = savedNavigation.page;
  else if (['onboarding','intro','setup'].includes(savedNavigation.page)) state.page = 'onboarding';
  if (validDate(savedNavigation.day)) state.day = savedNavigation.day;
  if (validDate(savedNavigation.rangeStart) && savedNavigation.rangeStart <= state.day) state.rangeStart = savedNavigation.rangeStart;
  if (['cards', 'list', 'weather'].includes(savedNavigation.view)) state.view = savedNavigation.view;
  if (typeof savedNavigation.outageNavOpen === 'boolean') state.outageNavOpen = savedNavigation.outageNavOpen;
  state.viewOverride = savedNavigation.viewOverride === true;
  if (typeof savedNavigation.selected === 'string' && [...dayIncidents(), ...incidents].some((item) => item.id === savedNavigation.selected)) state.selected = savedNavigation.selected;
  if (['detail', 'outage-map', 'member', 'crew'].includes(savedNavigation.lastOutageView)) state.lastOutageView = savedNavigation.lastOutageView;
  state.chatContextExpanded = savedNavigation.chatContextExpanded === true || (width <= 700 && savedNavigation.page === 'outage-chat');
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

}
export const navigationSnapshot=state=>({ page: state.page, onboardingPractice:{step:state.onboardingIndex,draft:state.onboardingDraft,kind:state.onboardingDraftKind,fullName:state.fullName,email:state.profileEmail,role:state.role}, day: state.day, rangeStart: state.rangeStart, view: state.view, viewOverride: state.viewOverride, outageNavOpen: state.outageNavOpen, selected: state.selected, lastOutageView: state.lastOutageView, chatContextExpanded: state.chatContextExpanded, chatContextTab: state.chatContextTab, chatContextWidth: state.chatContextWidth, composerDrafts: state.composerDrafts, query: state.query, statusFilter: state.statusFilter, sort: state.sort, pageIndex: state.pageIndex, activeProjectId: state.activeProjectId });
