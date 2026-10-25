import assert from 'node:assert/strict';
import {createBrowserStorage,STORAGE_KEYS} from '../dist/browser-storage.js';
import {navigationSnapshot,restoreNavigation} from '../dist/navigation-state.js';
import {prepareWorkspaceChats} from '../dist/storage-migrations.js';
import {mapRenderKey,captureInputFocus,restoreInputFocus,scrollPosition,restoreScroll} from '../dist/render-lifecycle.js';
import {createCalendarViews} from '../dist/calendar-view.js';
import {createWorkspacePages} from '../dist/workspace-pages.js';
import {createVoiceController} from '../dist/voice-controller.js';
import {renderOutageSummary} from '../dist/outage-presentation.js';
const memory=()=>{const values=new Map();return {getItem:key=>values.get(key)||null,setItem:(key,value)=>values.set(key,value),values};};
const environment={localStorage:memory(),sessionStorage:memory()},storage=createBrowserStorage(environment);
for(const key of Object.keys(STORAGE_KEYS)){
 const value=key==='projects'||key==='feedback'?[{id:'existing',name:'Retained'}]:{existing:'Retained'};
 assert.equal(storage.write(key,value),true);assert.deepEqual(storage.read(key,Array.isArray(value)?[]:{}),value);
 assert.equal((key==='navigation'?environment.sessionStorage:environment.localStorage).values.has(STORAGE_KEYS[key]),true);
}
environment.localStorage.setItem(STORAGE_KEYS.account,'null');assert.deepEqual(storage.read('account'),{});
environment.localStorage.setItem(STORAGE_KEYS.account,'invalid JSON');assert.deepEqual(storage.read('account'),{});
const blocked=createBrowserStorage({get localStorage(){throw Error('Blocked');}});assert.deepEqual(blocked.read('account'),{});assert.equal(blocked.write('account',{}),false);
const state={signedIn:true,role:'field',day:'2026-11-09',rangeStart:'2026-11-09',page:'detail',selected:'tree',projects:[],onboardingIndex:2,onboardingDraft:'My own words',onboardingDraftKind:'typed',fullName:'Alex',profileEmail:'alex@example.com',composerDrafts:{'outage-tree':'Unsent'}};
const saved=navigationSnapshot(state),restored={signedIn:true,role:'field',projects:[],day:'2026-11-09',page:'home'};
restoreNavigation(restored,saved,{width:374,incidents:[{id:'tree'}],dayIncidents:()=>[{id:'tree'}],workflowColumns:[]});
assert.equal(restored.page,'detail');assert.equal(restored.selected,'tree');assert.equal(restored.onboardingDraft,'My own words');assert.deepEqual(restored.composerDrafts,{'outage-tree':'Unsent'});
restoreNavigation(restored,{page:'unknown',day:'invalid',onboardingPractice:{step:99,kind:'typed',draft:'Persisted'}},{width:1200,incidents:[],dayIncidents:()=>[],workflowColumns:[]});assert.equal(restored.page,'detail');assert.equal(restored.day,'2026-11-09');assert.equal(restored.onboardingIndex,3);
const chats={chatDrafts:[{body:'Retain original'}],workspaceChats:{existing:{messages:[{body:'Existing'}]}}};
const first=prepareWorkspaceChats(chats,{currentDate:'2026-11-09',persist:()=>{}}),second=prepareWorkspaceChats(chats,{currentDate:'2026-11-09',persist:()=>{}});assert.equal(Object.keys(first).length,Object.keys(second).length);assert.equal(first.existing.messages[0].body,'Existing');assert.equal(first.legacy.messages[0].body,'Retain original');
const map={elementId:'asset-location-map',preview:false,item:{id:'tree',asOf:'15:00'},content:{nodes:[{id:'pole',state:'restored'}]}};
assert.equal(mapRenderKey(map),mapRenderKey({...map,unrelatedMenu:true}));assert.notEqual(mapRenderKey(map),mapRenderKey({...map,preview:true}));assert.notEqual(mapRenderKey(map),mapRenderKey({...map,content:{nodes:[{id:'pole',state:'affected'}]}}));
const field={id:'draft',selectionStart:2,selectionEnd:5,matches:()=>true,focus(){this.focused=true;},setSelectionRange(a,b){this.range=[a,b];}};
const doc={activeElement:field,getElementById:()=>field};const focus=captureInputFocus(doc);restoreInputFocus(doc,focus);assert.ok(field.focused);assert.deepEqual(field.range,[2,5]);
const scroller={scrollTop:40,scrollHeight:1000,clientHeight:100};const position=scrollPosition(scroller);scroller.scrollTop=0;restoreScroll(scroller,position);assert.equal(scroller.scrollTop,40);
const calendar=createCalendarViews({state:{calendarOpen:true,calendarMonth:'2026-11',calendarMode:'day',day:'2026-11-09',rangeStart:'2026-11-09'},dayInfo:()=>({kind:'current',count:5}),hourlyPeaks:{'2026-11-09':7},formatDate:x=>x});assert.equal(calendar.shiftMonth('2026-12',1),'2027-01');assert.ok(calendar.rangeCalendar().includes('example hourly peak 7'));
const pages=createWorkspacePages({state:{role:'field',fullName:'Alex <safe>',email:'alex@example.com',appearance:{theme:'weather'},projects:[],feedback:[]},roles:[{id:'field',name:'Field operations'}],chatEntries:()=>[],icon:()=>'',appearanceSettings:()=>'',activeProject:()=>null,connectorDefinitions:[],connectorTimes:{},connectorChecking:new Set(),composer:()=>''});assert.ok(pages.accountPage().includes('Alex &lt;safe&gt;'));assert.ok(pages.projectCollection().includes('Start with a project'));assert.ok(pages.connectorsPage().includes('Connected systems'));
const summary=renderOutageSummary({workflow:'repairing',meters:1,etr:'Unknown',asOf:'10:00'},{headline:'Crew <report>',narrative:'Original & accepted',map:'<div data-map></div>'});assert.ok(summary.includes('Crew &lt;report&gt;'));assert.ok(summary.includes('Original &amp; accepted'));assert.ok(summary.includes('data-map'));
// Stop an example without late transcript writes; no microphone requests occur.
let tick,cleared=0;const transcript={value:'',focus(){}},form={innerHTML:'original',elements:{message:{value:'Typed'}},classList:{contains:()=>false,add(){},remove(){},toggle(){}},querySelector:selector=>selector==='#voice-transcript'?transcript:null};
const voice=createVoiceController({state:{page:'home'},icon:()=>'',composerSurface:x=>x,exampleFieldUpdate:'Field words',exampleReportRequest:'Office report',environment:{document:{querySelector:selector=>selector==='#composer'?form:selector==='#voice-transcript'?transcript:null},navigator:{},requestAnimationFrame:()=>1,cancelAnimationFrame(){},setInterval:fn=>{tick=fn;return 1;},clearInterval(){cleared++;}}});voice.startVoiceComposer();tick();assert.equal(transcript.value,'Office');voice.stopVoiceCapture();tick();assert.equal(transcript.value,'Office');assert.ok(cleared);assert.equal(voice.session,null);
console.log('Passed: stable storage, blocked storage, migration idempotency, navigation/draft restoration, map identity, focus/scroll, page factories and voice cleanup.');
