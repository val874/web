import { escapeHtml } from './ui-utils.js?v=onboarding-bar-first234';
import { renderMessage } from './message-view.js?v=onboarding-bar-first234';
import { renderComposer } from './composer-view.js?v=onboarding-bar-first234';
import { outageCardContents } from './outage-presentation.js?v=onboarding-bar-first234';

export const ONBOARDING_EXAMPLE='We found a broken insulator near Rogers Road. The replacement is on Truck 357.';
export const ONBOARDING_OFFICE_EXAMPLE='Truck 357 is bringing the replacement to Rogers Road.';
export const onboardingExample=role=>role==='field'?ONBOARDING_EXAMPLE:ONBOARDING_OFFICE_EXAMPLE;
export function onboardingEffect(role,message=onboardingExample(role)){
 return {key:'replacement',before:'Waiting for a replacement',after:'Replacement is on the way',supported:message.trim()===onboardingExample(role)};
}
export const ONBOARDING_HEADINGS=['Set up your access.','See what’s going on with outages.','Say or type outage updates','Share what you know with everyone.'];
// Deliberately separate from accepted outage records and the workspace clock.
const exampleOutage={id:'onboarding-example',title:'Tree on line',workflow:'repairing',meters:850,metersStillOut:850,status:'Repair underway near Rogers Road',etr:'10:40',etrType:'confirmed',etrUpdatedAt:'09:45',asOf:'10:05',outageStartedAt:'08:50'};
function previewCard(item,{effect=false}={}){
 // Both story cards share the same hierarchy and fixed demonstration segments.
 // This onboarding illustration is independent of the workspace ETR clock.
 const bar=`<div class="journey onboarding-demo-progress" role="img" aria-label="Repairing" ${effect?'data-story-bar':''}><div class="phase-bar"><span class="phase" style="flex:35;--elapsed:100%"></span><span class="phase demo-second-phase" style="flex:50;--elapsed:0%"></span><span class="phase" style="flex:15;--elapsed:0%"></span></div></div>`;
 let html=outageCardContents(item,'h2').replace(/ tabindex="0" role="button"/g,'').replace(/ data-etr-[\w-]+="[^"]*"/g,'').replace(/ aria-expanded="false"/g,'').replace(/ title="[^"]*"/g,'').replace(/<span class="card-etr-tooltip"[^>]*>[\s\S]*?<\/span>/g,'').replace(/<div class="journey[\s\S]*$/,bar+'</div>');
 if(effect)html=html.replace('<span class="outage-state">','<span class="outage-state" data-story-status>').replace('<p class="outage-card-summary">','<p class="outage-card-summary" data-story-sentence>');
 return html;
}
export function renderOnboarding({productName,step=0,fullName='',email='',role=null,roles=[],draft,kind='example',voiceAvailable=false,voiceIcon=''}) {
 const heading=ONBOARDING_HEADINGS[step];
 const example=onboardingExample(role);draft=draft??example;
 const next=step===0?'<button type="submit" form="onboarding-access" class="auth-primary onboarding-next">Next <span aria-hidden="true">→</span></button>':`<button type="button" class="auth-primary onboarding-next" data-action="onboard-next">${step===3?'Finish':'Next'} <span aria-hidden="true">→</span></button>`;
 const footer=`<footer class="onboarding-footer">${step?'<button type="button" class="intro-back" data-action="onboard-back">← Back</button>':'<span></span>'}<ol class="onboarding-progress" aria-label="Onboarding progress">${ONBOARDING_HEADINGS.map((title,index)=>`<li ${index===step?'aria-current="step"':''}><span class="sr-only">${index+1}. ${escapeHtml(title)}</span></li>`).join('')}</ol>${next}</footer>`;
 let content;
 if(step===0){
  content=`<form id="onboarding-access" class="onboarding-access"><div class="auth-fields"><label for="access-name">Name<input id="access-name" name="fullName" autocomplete="name" maxlength="80" value="${escapeHtml(fullName)}" placeholder="Your name" required></label><label for="access-email">Work email<input id="access-email" name="email" type="email" inputmode="email" autocomplete="email" value="${escapeHtml(email)}" placeholder="you@company.com" required></label><label for="access-role">Role<select id="access-role" name="role" required aria-describedby="role-preview-note"><option value="" ${role?'':'selected'} disabled>Choose your role</option>${roles.map(item=>`<option value="${item.id}" ${role===item.id?'selected':''}>${escapeHtml(item.name)}</option>`).join('')}</select></label><small id="role-preview-note">Role previews available actions; permissions are not enforced.</small></div></form>`;
 }else if(step===1){
  content=`<div class="onboarding-card-stack"><button type="button" class="incident-card outage-summary-card onboarding-story-card onboarding-focus-card" data-action="onboard-open" aria-label="Open Tree on line and continue">${previewCard(exampleOutage)}</button><div class="onboarding-stack-rest" aria-hidden="true" inert><div class="incident-card outage-summary-card">${previewCard({...exampleOutage,title:'Wire across driveway',meters:12,metersStillOut:12,workflow:'en_route',status:'Crew traveling'})}</div><div class="incident-card outage-summary-card">${previewCard({...exampleOutage,title:'Broken pole',meters:260,metersStillOut:260})}</div></div></div>`;
 }else if(step===2){
  content=`<div class="onboarding-compose-scene" data-onboarding-preview><div class="onboarding-muted-events" aria-hidden="true"><span>Tree reported</span><span>Crew on site</span></div><div class="onboarding-sent-preview" hidden>${renderMessage({id:'onboarding-example-message',className:'onboarding-demo-bubble chat-turn-user',label:'Example outage update preview',bodyHtml:escapeHtml(example)})}</div><div class="onboarding-composer-focus">${renderComposer({id:'onboarding-composer',label:'Practice draft',draft,placeholder:'Type your update…',voiceIcon:voiceIcon+'<span class="voice-waveform onboarding-button-waveform" aria-hidden="true">'+Array.from({length:16},(_,index)=>'<i style="--n:'+index+'"></i>').join('')+'</span><small class="onboarding-wave-example" aria-hidden="true">Voice example</small>', voiceAction:voiceAvailable?'onboard-mic':'onboard-example',voiceLabel:voiceAvailable?'Use voice':'Play example',showSubmit:false})}<span id="onboarding-voice-status" class="sr-only" role="status" aria-live="polite"></span></div></div>`;
 }else{
  const message=draft.trim()||example,effect=onboardingEffect(role,message),roleName=roles.find(item=>item.id===role)?.name||(role==='field'?'Field operations':'Dispatch');
  const author=fullName.trim()||(role==='field'?'Alex Morgan':'Morgan Ellis');
  content=`<div class="onboarding-effect-scene" data-effect-key="${effect.key}" data-effect-value="${escapeHtml(effect.after)}" data-effect-supported="${effect.supported}"><section class="incident-card outage-summary-card onboarding-story-card onboarding-effect-card" aria-label="Tree on line current summary">${previewCard({...exampleOutage,status:effect.before},{effect:true})}</section><div class="onboarding-story-source">${renderMessage({id:'onboarding-source-update',className:'onboarding-attributed-update',label:'Original outage update',authorHtml:`<strong>${escapeHtml(author)}</strong><span> · ${escapeHtml(roleName)}</span>`,bodyHtml:escapeHtml(message),time:'10:05 AM'})}</div></div>`;
 }
 return `<div class="auth-shell onboarding-flow"><header class="auth-topbar"><strong>${escapeHtml(productName)}</strong></header><main class="onboarding-main"><div class="onboarding-frame onboarding-screen-${step}"><h1 tabindex="-1">${heading}</h1><div class="onboarding-content-area">${content}</div>${footer}</div></main></div>`;
}

// Practice completion changes navigation/profile state only, never workspace data.
export function completeOnboarding(state){
 state.onboardingIndex=0;state.onboardingDraft=onboardingExample(state.role);state.onboardingDraftKind='example';
state.page='home';state.sidebar=false;state.workspaceEntrance=true;
}

// Speech is used only if actual browser transcription is available. Examples never
// request permission and never masquerade as recognized words.
export function createOnboardingVoice({environment,onDraft,onStatus}){
 let recognition=null,timer=null,generation=0;
 function stop(){generation++;if(timer)environment.clearInterval(timer);timer=null;if(recognition){const current=recognition;recognition=null;current.onresult=null;current.onerror=null;current.onend=null;try{current.abort();}catch{/* Already stopped. */}}}
 function example(text=ONBOARDING_EXAMPLE){
  stop();onStatus('Example only · no microphone access');
  if(environment.matchMedia('(prefers-reduced-motion: reduce)').matches){onDraft(text);return;}
  const words=text.split(' ');let count=0;
  onDraft('');timer=environment.setInterval(()=>{onDraft(words.slice(0,++count).join(' '));if(count===words.length){environment.clearInterval(timer);timer=null;onStatus('Example draft · edit to try it');}},95);
 }
 function listen(){
  if(recognition){stop();onStatus('Stopped · edit your draft');return;}
  stop();const Recognition=environment.SpeechRecognition||environment.webkitSpeechRecognition;
  if(!Recognition){onStatus('Voice unavailable · type your update');return;}
  const token=generation,session=new Recognition();recognition=session;
  session.lang='en-US';session.continuous=true;session.interimResults=true;
  session.onresult=event=>{if(token!==generation)return;const text=Array.from(event.results).map(result=>result[0]?.transcript||'').join(' ').trim();if(text)onDraft(text,'speech');};
  session.onerror=event=>{if(token!==generation)return;stop();onStatus(event.error==='not-allowed'||event.error==='service-not-allowed'?'Microphone access denied · type your update':'Voice unavailable · type your update');};
  session.onend=()=>{if(token!==generation)return;recognition=null;onStatus('Ready to edit · or use voice again');};
  onStatus('Requesting microphone access…');
  session.onstart=()=>{if(token===generation)onStatus('Listening…');};
  try{session.start();}catch{stop();onStatus('Microphone unavailable · type your update');}
 }
 return {stop,example,listen};
}

// A presentation-only send animation. It changes this scene's DOM, never records,
// draft stores, communication status or microphone permissions.
export function connectOnboardingPreview(scene,{environment=window,example=ONBOARDING_EXAMPLE}={}){
 if(!scene)return ()=>{};
 const input=scene.querySelector('textarea'),bubble=scene.querySelector('.onboarding-sent-preview'),button=scene.querySelector('.voice-button');
 if(!input||!bubble||input.value!==example)return ()=>{};
 const resetButton=()=>{scene.classList.remove('is-voice-press');scene.classList.remove('is-voice-example');button?.removeAttribute('aria-label');};
 let cancelled=false;const timers=[];
 const cancel=()=>{cancelled=true;timers.forEach(id=>environment.clearTimeout(id));scene.classList.remove('is-sending');resetButton();input.removeEventListener('focus',cancel);};
 const size=()=>{if(input.style){input.style.height='auto';input.style.height=`${Math.max(44,Math.min(input.scrollHeight||44,96))}px`;}};
 const reveal=()=>{if(cancelled)return;bubble.hidden=false;input.value='';size();scene.classList.remove('is-sending');resetButton();scene.classList.add('has-preview-message');};
 if(environment.matchMedia('(prefers-reduced-motion: reduce)').matches){reveal();return cancel;}
 input.value='';size();scene.classList.add('is-voice-press');
 input.addEventListener('focus',cancel,{once:true});
 const words=example.split(' ');let count=0;
 const typeWord=()=>{
  if(cancelled)return;
  input.value=words.slice(0,++count).join(' ');size();
  if(count<words.length)timers.push(environment.setTimeout(typeWord,105));
  else timers.push(environment.setTimeout(()=>{if(cancelled)return;resetButton();scene.classList.add('is-sending');timers.push(environment.setTimeout(reveal,260));},450));
 };
 timers.push(environment.setTimeout(()=>{if(cancelled)return;scene.classList.remove('is-voice-press');scene.classList.add('is-voice-example');button?.setAttribute('aria-label','Voice example playing');timers.push(environment.setTimeout(typeWord,140));},360));
 return cancel;
}

// Only the scripted update has a deterministic summary effect. Other practice
// wording remains attributed evidence without inventing an interpretation.
export function connectOnboardingEffect(scene,{environment=window}={}){
 if(!scene)return ()=>{};
 const sentence=scene.querySelector('[data-story-sentence]'),status=scene.querySelector('[data-story-status]'),bar=scene.querySelector('[data-story-bar]');
 let cancelled=false;const timers=[];
 const schedule=(fn,delay)=>timers.push(environment.setTimeout(()=>{if(!cancelled)fn();},delay));
 const arrive=()=>{scene.classList.add('has-source-update');scene.dataset.effectState='arrived';};
 const updateStatus=()=>{if(status)status.textContent='Awaiting Materials';bar?.setAttribute('aria-label','Awaiting Materials');};
 const advance=()=>{scene.dataset.effectState='complete';};
 const final=()=>{arrive();if(scene.dataset.effectSupported==='true'){if(sentence)sentence.textContent=scene.dataset.effectValue;scene.classList.add('has-stage-change');updateStatus();advance();}else scene.dataset.effectState='complete';};
 if(environment.matchMedia('(prefers-reduced-motion: reduce)').matches){final();return ()=>{};}
 scene.dataset.effectState='waiting';
 schedule(()=>{
  arrive();
  if(scene.dataset.effectSupported!=='true'||!sentence){scene.dataset.effectState='complete';return;}
  schedule(()=>{
   scene.classList.add('has-stage-change');scene.dataset.effectState='bar-filling';
   // Let the existing 700ms bar animation finish before changing the text.
   schedule(()=>{
   updateStatus();scene.dataset.effectState='erasing';
   const erase=()=>{
    sentence.textContent=sentence.textContent.slice(0,-1);
    if(sentence.textContent.length)schedule(erase,32);
    else schedule(()=>{
     scene.dataset.effectState='typing';let length=0;
     const type=()=>{sentence.textContent=scene.dataset.effectValue.slice(0,++length);if(length<scene.dataset.effectValue.length)schedule(type,48);else schedule(advance,350);};
     type();
    },180);
   };erase();
   },750);
  },650);
 },350);
 return ()=>{cancelled=true;timers.forEach(id=>environment.clearTimeout(id));};
}

// Reveal actual rendered content once after Finish. Reserved layout stays fixed.
export function revealWorkspace(root,{environment=window}={}){
 if(!root||environment.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const cards=[...root.querySelectorAll('.quiet-outage')];
 cards.forEach((card,index)=>{card.style.setProperty('--reveal-delay',`${Math.min(index,5)*65}ms`);card.classList.add('workspace-reveal-item');});
 const navigationDelay=cards.length?Math.min(cards.length-1,5)*65+180:180;
 const frame=root.querySelector('.sidebar');frame?.style.setProperty('--reveal-delay',`${navigationDelay}ms`);frame?.classList.add('workspace-reveal-frame');
 const navigation=[...root.querySelectorAll('.brand-row, .nav-primary > .nav-item, .chat-section, .nav-bottom, .mobile-appbar > *')];
 navigation.forEach((item,index)=>{item.style.setProperty('--reveal-delay',`${navigationDelay+100+Math.min(index,5)*55}ms`);item.classList.add('workspace-reveal-item');});
}
