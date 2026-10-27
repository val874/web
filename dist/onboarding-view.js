import {setLayoutValues} from './runtime-layout.js?v=prototype-member-message252';
import { escapeHtml } from './ui-utils.js?v=prototype-member-message252';
import { renderMessage } from './message-view.js?v=prototype-member-message252';
import { renderComposer } from './composer-view.js?v=prototype-member-message252';
import { outageCardContents, outageState } from './outage-presentation.js?v=prototype-member-message252';

import {ONBOARDING_EXAMPLE,onboardingExample,onboardingEffect,ONBOARDING_HEADINGS,exampleOutage} from './onboarding-model.js?v=prototype-member-message252';
export {ONBOARDING_EXAMPLE,ONBOARDING_OFFICE_EXAMPLE,onboardingExample,onboardingEffect,ONBOARDING_HEADINGS,completeOnboarding,onboardingProfile} from './onboarding-model.js?v=prototype-member-message252';

function previewCard(item,{effect=false}={}){
 // Both story cards share the same hierarchy and fixed demonstration segments.
 // This onboarding illustration is independent of the workspace ETR clock.
 const bar=`<div class="journey onboarding-demo-progress" role="img" aria-label="Repairing" ${effect?'data-story-bar':''}><div class="phase-bar"><span class="phase phase-35 demo-first-phase"></span><span class="phase phase-50 demo-second-phase"></span><span class="phase phase-15"></span></div></div>`;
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
  content=`<form id="onboarding-access" class="onboarding-access"><div class="auth-fields"><label for="access-name">Name<input id="access-name" name="fullName" autocomplete="name" maxlength="80" value="${escapeHtml(fullName)}" placeholder="Your name" required></label><label for="access-email">Work email<input id="access-email" name="email" type="email" inputmode="email" autocomplete="email" value="${escapeHtml(email)}" placeholder="you@company.com" required></label><label for="access-role">Role<select id="access-role" name="role" required><option value="" ${role?'':'selected'} disabled>Choose your role</option>${roles.map(item=>`<option value="${item.id}" ${role===item.id?'selected':''}>${escapeHtml(item.name)}</option>`).join('')}</select></label></div></form>`;
 }else if(step===1){
  content=`<div class="onboarding-card-stack"><button type="button" class="incident-card outage-summary-card onboarding-story-card onboarding-focus-card" data-action="onboard-open" aria-label="Open Tree on the line and continue">${previewCard(exampleOutage)}</button><div class="onboarding-stack-rest" aria-hidden="true" inert><div class="incident-card outage-summary-card">${previewCard({...exampleOutage,title:'Wire across driveway',meters:12,metersStillOut:12,workflow:'en_route',status:'Crew traveling'})}</div><div class="incident-card outage-summary-card">${previewCard({...exampleOutage,title:'Broken pole',meters:260,metersStillOut:260})}</div></div></div>`;
 }else if(step===2){
  content=`<div class="onboarding-compose-scene" data-onboarding-preview><div class="onboarding-message-stage"><div class="onboarding-muted-events" aria-hidden="true"><span>Tree reported</span><span>Crew on site</span></div><div class="onboarding-sent-preview" hidden>${renderMessage({id:'onboarding-example-message',className:'onboarding-demo-bubble chat-turn-user',label:'Example outage update preview',bodyHtml:escapeHtml(example)})}</div></div><div class="onboarding-composer-focus">${renderComposer({id:'onboarding-composer',label:'Practice draft',draft,placeholder:'Type your update…',voiceIcon:voiceIcon+'<svg class="onboarding-pause-icon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',activityHtml:'<span class="voice-waveform onboarding-button-waveform" aria-hidden="true">'+Array.from({length:16},()=>'<i></i>').join('')+'</span>', voiceAction:voiceAvailable?'onboard-mic':'onboard-example',voiceLabel:voiceAvailable?'Use voice':'Play example',showSubmit:true,submitIcon:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'})}<span id="onboarding-voice-status" class="sr-only" role="status" aria-live="polite">Voice animation is an example; no microphone access.</span></div></div>`;
 }else{
  const message=draft.trim()||example,effect=onboardingEffect(role,message),roleName=roles.find(item=>item.id===role)?.name||(role==='field'?'Field operations':'Dispatch');
  const author=fullName.trim()||(role==='field'?'Alex Morgan':'Morgan Ellis');
  content=`<div class="onboarding-effect-scene" data-effect-key="${effect.key}" data-effect-value="${escapeHtml(effect.after)}" data-effect-supported="${effect.supported}"><section class="incident-card outage-summary-card onboarding-story-card onboarding-effect-card" aria-label="Tree on the line current summary">${previewCard({...exampleOutage,status:effect.before},{effect:true})}</section><div class="onboarding-story-source">${renderMessage({id:'onboarding-source-update',className:'onboarding-attributed-update',label:'Original outage update',authorHtml:`<strong>${escapeHtml(author)}</strong><span> · ${escapeHtml(roleName)}</span>`,bodyHtml:escapeHtml(message),time:'10:05 AM'})}</div></div>`;
 }
 return `<div class="auth-shell onboarding-flow"><header class="auth-topbar"><strong>${escapeHtml(productName)}</strong></header><main class="onboarding-main"><div class="onboarding-frame onboarding-screen-${step}"><h1 tabindex="-1">${heading}</h1><div class="onboarding-content-area">${content}</div>${footer}</div></main></div>`;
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
 const input=scene.querySelector('textarea'),bubble=scene.querySelector('.onboarding-sent-preview'),button=scene.querySelector('.voice-button'),send=scene.querySelector('.send-button');
 if(!input||!bubble||input.value!==example)return ()=>{};
 const idleLabel=button?.getAttribute?.('aria-label')||'Use voice';
 let cancelled=false,paused=false,timer=null,pending=null;
 const resetButton=()=>{scene.classList.remove('is-voice-press');scene.classList.remove('is-voice-example');scene.classList.remove('is-voice-paused');button?.setAttribute('aria-label',idleLabel);button?.removeAttribute('aria-pressed');};
 const schedule=(fn,delay)=>{pending={fn,delay};timer=environment.setTimeout(()=>{timer=null;pending=null;if(!cancelled)fn();},delay);};
 const detach=()=>{input.removeEventListener('focus',cancel);button?.removeEventListener('click',togglePause);send?.removeEventListener('click',sendPreview);};
 const cancel=()=>{cancelled=true;if(timer)environment.clearTimeout(timer);pending=null;scene.classList.remove('is-sending');resetButton();detach();};
 const size=()=>{setLayoutValues(input,{height:'auto'});setLayoutValues(input,{height:`${Math.max(44,Math.min(input.scrollHeight||44,96))}px`});};
 const reveal=()=>{if(cancelled)return;bubble.hidden=false;input.value='';size();scene.classList.remove('is-sending');resetButton();scene.classList.add('has-preview-message');detach();};
 const sendPreview=event=>{event.preventDefault();event.stopPropagation();if(timer)environment.clearTimeout(timer);pending=null;reveal();};
 const togglePause=event=>{
  event.preventDefault();event.stopPropagation();paused=!paused;
  if(paused){if(timer)environment.clearTimeout(timer);scene.classList.add('is-voice-paused');}
  else {scene.classList.remove('is-voice-paused');if(pending)schedule(pending.fn,pending.delay);}
  button?.setAttribute('aria-label',paused?'Resume voice example':'Pause voice example');button?.setAttribute('aria-pressed',String(paused));
 };
 if(environment.matchMedia('(prefers-reduced-motion: reduce)').matches){reveal();return cancel;}
 input.value='';size();scene.classList.add('is-voice-press');
 input.addEventListener('focus',cancel,{once:true});button?.addEventListener('click',togglePause);send?.addEventListener('click',sendPreview);
 const words=example.split(' ');let count=0;
 const typeWord=()=>{
  if(cancelled)return;
  input.value=words.slice(0,++count).join(' ');size();
  if(count<words.length)schedule(typeWord,105);
  else schedule(()=>{resetButton();scene.classList.add('is-sending');schedule(reveal,260);},650);
 };
 schedule(()=>{scene.classList.remove('is-voice-press');scene.classList.add('is-voice-example');button?.setAttribute('aria-label','Pause voice example');schedule(typeWord,140);},360);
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
 const updateStatus=()=>{const label=outageState({workflow:'awaiting',awaitingReason:'materials'});if(status)status.textContent=label;bar?.setAttribute('aria-label',label);};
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
 cards.forEach((card,index)=>{setLayoutValues(card,{'--reveal-delay':`${Math.min(index,5)*65}ms`});card.classList.add('workspace-reveal-item');});
 const navigationDelay=cards.length?Math.min(cards.length-1,5)*65+180:180;
 const frame=root.querySelector('.sidebar');setLayoutValues(frame,{'--reveal-delay':`${navigationDelay}ms`});frame?.classList.add('workspace-reveal-frame');
 const navigation=[...root.querySelectorAll('.brand-row, .nav-primary > .nav-item, .chat-section, .nav-bottom, .mobile-appbar > *')];
 navigation.forEach((item,index)=>{setLayoutValues(item,{'--reveal-delay':`${navigationDelay+100+Math.min(index,5)*55}ms`});item.classList.add('workspace-reveal-item');});
}

// A short brand introduction, independent of practice data and workspace loading.
export function showOnboardingIntro(root,{environment=window}={}){
 if(!root||environment.matchMedia('(prefers-reduced-motion: reduce)').matches)return ()=>{};
 const document=root.ownerDocument,overlay=document.createElement('div');
 overlay.className='onboarding-logo-intro';
 overlay.setAttribute('role','status');overlay.setAttribute('aria-label','Loading Accio');
 overlay.innerHTML='<img src="./assets/accio-logo-black.svg" width="212" height="27" alt="Accio Labs">';
 const wasInert=root.inert;root.inert=true;document.body.append(overlay);
 let fadeTimer,removeTimer;
 const cleanup=()=>{environment.clearTimeout(fadeTimer);environment.clearTimeout(removeTimer);overlay.remove();root.inert=wasInert;environment.removeEventListener('pagehide',cleanup);};
 fadeTimer=environment.setTimeout(()=>{overlay.classList.add('is-leaving');removeTimer=environment.setTimeout(cleanup,220);},1100);
 environment.addEventListener('pagehide',cleanup,{once:true});
 return cleanup;
}
