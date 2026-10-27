import assert from 'node:assert/strict';
import {renderOnboarding,createOnboardingVoice,connectOnboardingPreview,onboardingExample,onboardingEffect,connectOnboardingEffect,revealWorkspace,completeOnboarding,ONBOARDING_EXAMPLE,ONBOARDING_HEADINGS} from '../dist/onboarding-view.js';
const roles=['dispatch','field','support','leadership'].map(id=>({id,name:id}));
for(const role of roles){
 for(let step=0;step<4;step++){
  const html=renderOnboarding({productName:'Accio',roles,role:role.id,step,draft:'My edited draft <safe>',destination:'private'});
  assert.equal((html.match(/<h1\b/g)||[]).length,1);
  assert.ok(html.includes(ONBOARDING_HEADINGS[step]));
  assert.ok(!html.includes('You’re all set'));
  assert.ok(html.includes('class="auth-primary onboarding-next"'));
  if(step<3)assert.ok(html.includes('>Next '));
  if(step>1)assert.ok(html.includes('My edited draft &lt;safe&gt;'));
  if(step===3){assert.ok(html.includes('Share what you know with everyone.'));assert.ok(!html.includes('Private chat'));assert.ok(!html.includes('Outage team'));assert.ok(html.includes('Finish'));assert.equal((html.match(/<textarea\b/g)||[]).length,0);assert.ok(html.includes('10:05 AM'));assert.ok(html.includes('Original outage update'));}
 }
}
const workspace={outageDrafts:{tree:[{body:'existing'}]},memberMessages:{tree:{sent:[{text:'accepted SMS'}]}},workspaceChats:{existing:{messages:[{body:'existing chat'}]}},outageChats:{tree:[{body:'private'}]}};
for(const role of roles){
 const state={...structuredClone(workspace),role:role.id,onboardingIndex:3,onboardingDraft:'Practice only',onboardingDestination:'private'};
 const before=JSON.stringify(workspace);completeOnboarding(state);
 for(const key of Object.keys(workspace))assert.equal(JSON.stringify(state[key]),JSON.stringify(workspace[key]));
 assert.equal(JSON.stringify(workspace),before);assert.equal(state.page,'home');assert.equal(state.onboardingDraft,onboardingExample(role.id));
}
function harness({recognition=true,reduced=false}={}){
 const drafts=[],statuses=[],timers=new Map();let nextId=0,starts=0,mediaRequests=0,last;
 class Recognition{constructor(){last=this;}start(){starts++;this.onstart?.();}abort(){this.aborted=true;}}
 const environment={...(recognition?{SpeechRecognition:Recognition}:{}),navigator:{mediaDevices:{getUserMedia(){mediaRequests++;throw Error('Unexpected request');}}},matchMedia:()=>({matches:reduced}),setInterval:fn=>{timers.set(++nextId,fn);return nextId;},clearInterval:id=>timers.delete(id)};
 const controller=createOnboardingVoice({environment,onDraft:x=>drafts.push(x),onStatus:x=>statuses.push(x)});
 return {controller,drafts,statuses,timers,get starts(){return starts;},get mediaRequests(){return mediaRequests;},get last(){return last;}};
}
const denied=harness();assert.equal(denied.starts,0);denied.controller.listen();assert.equal(denied.starts,1);
denied.last.onerror({error:'not-allowed'});assert.ok(denied.statuses.at(-1).includes('denied'));assert.deepEqual(denied.drafts,[]);assert.equal(denied.mediaRequests,0);
const actual=harness();actual.controller.listen();actual.last.onresult({results:[[{transcript:'Actual crew words'}]]});assert.equal(actual.drafts.at(-1),'Actual crew words');
const delayed=actual.last.onresult;actual.controller.stop();delayed({results:[[{transcript:'Late words'}]]});assert.equal(actual.drafts.at(-1),'Actual crew words');
const absent=harness({recognition:false});absent.controller.listen();assert.ok(absent.statuses.at(-1).includes('type'));assert.equal(absent.starts,0);assert.equal(absent.mediaRequests,0);
absent.controller.example();for(let i=0;i<50;i++)for(const tick of [...absent.timers.values()])tick();assert.equal(absent.drafts.at(-1),ONBOARDING_EXAMPLE);assert.equal(absent.timers.size,0);assert.equal(absent.mediaRequests,0);
const reduced=harness({recognition:false,reduced:true});reduced.controller.example();assert.equal(reduced.drafts.at(-1),ONBOARDING_EXAMPLE);assert.equal(reduced.timers.size,0);
const editing=harness({recognition:false});editing.controller.example();editing.controller.stop();assert.equal(editing.timers.size,0);
console.log('Passed: four shared onboarding screens, escaped editable draft, practice isolation across all roles, actual transcription, permission denial, unavailable voice, cancellation and reduced motion.');

const previewFixture=(value=ONBOARDING_EXAMPLE)=>{
 const classes=new Set(),listeners=new Map(),input={value,addEventListener:(name,fn)=>listeners.set(name,fn),removeEventListener:name=>listeners.delete(name)},bubble={hidden:true};
 const scene={querySelector:selector=>selector==='textarea'?input:selector==='.onboarding-sent-preview'?bubble:null,classList:{add:name=>classes.add(name),remove:name=>classes.delete(name)}};
 return {scene,input,bubble,classes,listeners};
};
const staticPreview=previewFixture();let scheduled=0;
connectOnboardingPreview(staticPreview.scene,{environment:{matchMedia:()=>({matches:true}),setTimeout:()=>{scheduled++;},clearTimeout:()=>{}}});
assert.equal(scheduled,0);assert.equal(staticPreview.bubble.hidden,false);assert.equal(staticPreview.input.value,'');
const userDraft=previewFixture('My own unsent words');
connectOnboardingPreview(userDraft.scene,{environment:{matchMedia:()=>({matches:false}),setTimeout:()=>{scheduled++;},clearTimeout:()=>{}}});
assert.equal(scheduled,0);assert.equal(userDraft.input.value,'My own unsent words');assert.equal(userDraft.bubble.hidden,true);
console.log('Passed: reduced-motion preview is immediate; personal drafts never animate or clear.');

const wordPreview=previewFixture(),sendTimers=new Map(),revealed=[];let timerId=0;
connectOnboardingPreview(wordPreview.scene,{environment:{matchMedia:()=>({matches:false}),setTimeout:fn=>{sendTimers.set(++timerId,fn);return timerId;},clearTimeout:id=>sendTimers.delete(id)}});
while(sendTimers.size){const [id,fn]=sendTimers.entries().next().value;sendTimers.delete(id);fn();revealed.push(wordPreview.input.value);}
assert.ok(revealed.includes('We'));assert.ok(revealed.includes('We found'));assert.ok(revealed.includes(ONBOARDING_EXAMPLE));
assert.equal(wordPreview.bubble.hidden,false);assert.equal(wordPreview.input.value,'');
console.log('Passed: voice example reveals words in order before moving into the outgoing preview.');

for(const role of roles){
 const example=onboardingExample(role.id),effect=onboardingEffect(role.id);
 assert.equal(example,role.id==='field'?ONBOARDING_EXAMPLE:'Truck 357 is bringing the replacement to Rogers Road.');
 assert.equal(effect.key,'replacement');assert.ok(effect.supported);
 const html=renderOnboarding({productName:'Accio',roles,role:role.id,step:3,fullName:'Alex Morgan'});
 assert.ok(html.includes(example));assert.ok(html.includes('Alex Morgan'));assert.ok(html.includes(effect.after));
 const value={textContent:effect.before},status={textContent:'Repairing'},bar={setAttribute:(key,value)=>{bar.label=value;}},classes=new Set(),timers=[],frames=[];
 const scene={dataset:{effectValue:effect.after,effectSupported:'true'},querySelector:selector=>({'[data-story-sentence]':value,'[data-story-status]':status,'[data-story-bar]':bar}[selector]||null),classList:{add:name=>classes.add(name)}};
 connectOnboardingEffect(scene,{environment:{matchMedia:()=>({matches:false}),setTimeout:fn=>{timers.push(fn);return timers.length;},clearTimeout:()=>{}}});
 assert.equal(value.textContent,effect.before);timers.shift()();assert.ok(classes.has('has-source-update'));assert.equal(value.textContent,effect.before);
 timers.shift()();assert.ok(classes.has('has-stage-change'));assert.equal(scene.dataset.effectState,'bar-filling');assert.equal(status.textContent,'Repairing');assert.equal(value.textContent,effect.before);
 timers.shift()();assert.equal(status.textContent,'Awaiting Materials');assert.equal(scene.dataset.effectState,'erasing');frames.push(value.textContent);
 while(timers.length){timers.shift()();frames.push(value.textContent);}
 assert.ok(frames.includes('Waiting for a replacemen'));assert.ok(frames.includes(''));assert.ok(frames.includes('R'));assert.ok(frames.includes('Replacement is on the way'));
 assert.equal(value.textContent,effect.after);assert.equal(status.textContent,'Awaiting Materials');assert.equal(bar.label,'Awaiting Materials');assert.ok(classes.has('has-stage-change'));assert.equal(scene.dataset.effectState,'complete');
 value.textContent=effect.before;status.textContent='Repairing';
 connectOnboardingEffect(scene,{environment:{matchMedia:()=>({matches:true}),setTimeout:()=>{throw Error('Reduced motion must not schedule animation');},clearTimeout:()=>{}}});assert.equal(value.textContent,effect.after);assert.equal(status.textContent,'Awaiting Materials');
 value.textContent=effect.before;
 const cancel=connectOnboardingEffect(scene,{environment:{matchMedia:()=>({matches:false}),setTimeout:fn=>{timers.push(fn);return timers.length;},clearTimeout:()=>{}}});cancel();while(timers.length)timers.shift()();assert.equal(value.textContent,effect.before);
 assert.equal(onboardingEffect(role.id,'Different unsent words').supported,false);
}
console.log('Passed: one outage story, field/office examples, original attributed evidence, and source arrival before the supported summary change.');

const firstStory=renderOnboarding({productName:'Accio',step:1});
assert.ok(!firstStory.includes('Cause:'));assert.ok(!firstStory.includes('Next step:'));
const lastStory=renderOnboarding({productName:'Accio',step:3,mapHtml:'<div id="asset-location-map"></div>'});
assert.ok(!lastStory.includes('asset-location-map'));assert.ok(lastStory.includes('Repairing'));assert.ok(!lastStory.includes('Repair underway'));assert.ok(lastStory.includes('Waiting for a replacement'));assert.ok(!lastStory.includes('Awaiting Materials'));assert.ok(!lastStory.includes('Materials on the way'));assert.ok(!lastStory.includes('Waiting for materials'));assert.ok(lastStory.includes('onboarding-demo-progress'));assert.ok(lastStory.includes('outage-card-progress'));assert.ok(lastStory.includes('data-story-sentence'));

assert.ok(!firstStory.includes('card-etr-tooltip'));assert.ok(!firstStory.includes(' title='));
for(let step=0;step<4;step++)assert.ok(!renderOnboarding({productName:'Accio',step}).includes('Workspace preview'));
const geometrySheet={href:'http://localhost/theme/runtime-layout.css',cssRules:[],insertRule(selector,index){this.cssRules.splice(index,0,{selector,style:{values:{},setProperty(name,value){this.values[name]=value;}}});return index;}};
const geometryDoc={styleSheets:[geometrySheet]};
const element=()=>({ownerDocument:geometryDoc,dataset:{},classes:[],classList:{add(name){this.owner.classes.push(name);}}});
const cards=Array.from({length:5},element),navigation=Array.from({length:4},element),frame=element();
for(const node of [...cards,...navigation,frame]){node.classList.owner=node;}
const root={querySelectorAll:selector=>selector==='.quiet-outage'?cards:navigation,querySelector:()=>frame};
revealWorkspace(root,{environment:{matchMedia:()=>({matches:false})}});
const delay=node=>parseInt(geometrySheet.cssRules.find(rule=>rule.selector.includes(node.dataset.layoutKey)).style.values['--reveal-delay']);
assert.ok(cards.every(card=>delay(card)<delay(frame)));assert.ok(navigation.every(item=>delay(item)>delay(frame)));
const previous=JSON.stringify([...cards,...navigation,frame].map(node=>[delay(node),node.classes]));
revealWorkspace(root,{environment:{matchMedia:()=>({matches:true})}});assert.equal(JSON.stringify([...cards,...navigation,frame].map(node=>[delay(node),node.classes])),previous);
console.log('Passed: actual Awaiting Materials status, annotation-free cards, Finish, staged workspace reveal and reduced-motion bypass.');

for(const story of [firstStory,lastStory]){assert.ok(!story.includes('class="current"'));assert.ok(story.includes('phase-35 demo-first-phase'));assert.ok(story.includes('phase-50 demo-second-phase'));assert.ok(story.includes('onboarding-story-card'));assert.ok(story.includes('35m remaining'));}

const {onboardingProfile,showOnboardingIntro}=await import('../dist/onboarding-view.js');
assert.deepEqual(onboardingProfile(),{fullName:'Alex Morgan',profileEmail:'alex.morgan@example.com',role:'dispatch'});
assert.deepEqual(onboardingProfile({name:'Sam Lee',email:'sam@utility.com',role:'field'}),{fullName:'Sam Lee',profileEmail:'sam@utility.com',role:'field'});
assert.ok(!renderOnboarding({productName:'Accio',step:0}).includes('role-preview-note'));
let introCreated=false;
showOnboardingIntro({ownerDocument:{createElement(){introCreated=true;}}},{environment:{matchMedia:()=>({matches:true})}});
assert.equal(introCreated,false);
console.log('Passed: editable sample profile, preserved existing account values, removed role note and reduced-motion intro bypass.');

const introTimers=new Map(),introClasses=new Set();let introTimerId=0,introRemoved=false;
const introOverlay={setAttribute(){},classList:{add:name=>introClasses.add(name)},remove(){introRemoved=true;}};
const introRoot={inert:false,ownerDocument:{createElement:()=>introOverlay,body:{append(){}}}};
const introEnvironment={matchMedia:()=>({matches:false}),setTimeout:fn=>{introTimers.set(++introTimerId,fn);return introTimerId;},clearTimeout:id=>introTimers.delete(id),addEventListener(){},removeEventListener(){}};
showOnboardingIntro(introRoot,{environment:introEnvironment});assert.equal(introRoot.inert,true);
while(introTimers.size){const [id,fn]=introTimers.entries().next().value;introTimers.delete(id);fn();}
assert.ok(introClasses.has('is-leaving'));assert.equal(introRoot.inert,false);assert.equal(introRemoved,true);
console.log('Passed: logo intro fades away and restores onboarding interaction.');

const controlled=previewFixture(),voiceHandlers=new Map(),sendHandlers=new Map(),controlTimers=new Map();let controlId=0;
const control=handlers=>({addEventListener:(type,fn)=>handlers.set(type,fn),removeEventListener:type=>handlers.delete(type),setAttribute(){},removeAttribute(){}});
const pauseControl=control(voiceHandlers),sendControl=control(sendHandlers),originalQuery=controlled.scene.querySelector;
controlled.scene.querySelector=selector=>selector==='.voice-button'?pauseControl:selector==='.send-button'?sendControl:originalQuery(selector);
connectOnboardingPreview(controlled.scene,{environment:{matchMedia:()=>({matches:false}),setTimeout:fn=>{controlTimers.set(++controlId,fn);return controlId;},clearTimeout:id=>controlTimers.delete(id)}});
const tickControl=()=>{const [id,fn]=controlTimers.entries().next().value;controlTimers.delete(id);fn();};
tickControl();tickControl();const partial=controlled.input.value,event={preventDefault(){},stopPropagation(){}};
voiceHandlers.get('click')(event);assert.equal(controlTimers.size,0);assert.equal(controlled.input.value,partial);assert.ok(controlled.classes.has('is-voice-paused'));
voiceHandlers.get('click')(event);assert.equal(controlTimers.size,1);tickControl();assert.notEqual(controlled.input.value,partial);
sendHandlers.get('click')(event);assert.equal(controlled.bubble.hidden,false);assert.equal(controlTimers.size,0);assert.equal(voiceHandlers.size,0);assert.equal(sendHandlers.size,0);
const voiceScreen=renderOnboarding({productName:'Accio',step:2});assert.ok(voiceScreen.includes('onboarding-pause-icon'));assert.ok(voiceScreen.includes('class="send-button"'));assert.ok(!voiceScreen.includes('onboarding-wave-example'));
console.log('Passed: onboarding waveform pause/resume, send preview and listener/timer cleanup.');
