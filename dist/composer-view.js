import { escapeHtml } from './ui-utils.js?v=onboarding-weather-reveal232';

// One surface and form renderer for chat, outage updates, prepared messages and panels.
export const composerSurface=(content,className='')=>`<div class="composer-box ${className}">${content}</div>`;
export function renderComposer({id='composer',placeholder='',label='Message',draft='',memberUpdate='',voiceIcon='',voice=true,jump=false,voiceAction='voice',voiceLabel='Use voice',submitLabel=null,showSubmit=true}={}){
 const inputId=id==='composer'?'message-input':`${id}-input`;
 const input=memberUpdate||`<textarea data-composer-input id="${inputId}" name="message" rows="1" wrap="soft" aria-label="${escapeHtml(label)}" placeholder="${escapeHtml(placeholder)}">${escapeHtml(draft)}</textarea>`;
 const actions=`<div class="composer-actions">${voice?`<button type="button" class="voice-button" data-action="${escapeHtml(voiceAction)}">${voiceIcon}<span class="voice-button-label">${escapeHtml(voiceLabel)}</span></button>`:''}${showSubmit?`<button type="submit" class="send-button">${escapeHtml(submitLabel || (memberUpdate?'Copy message':'Send'))} ↑</button>`:''}</div>`;
 const arrow=jump?'<button type="button" class="updates-scroll-bottom" data-updates-bottom hidden aria-label="Scroll to latest updates" title="Scroll to latest updates"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true"><path d="M12 4v16M5 13l7 7 7-7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>':'';
 return `<form class="composer ${memberUpdate?'member-update-composer':''}" id="${id}">${arrow}${composerSurface(input+actions)}</form>`;
}
export function sizeComposers(){
 for(const input of document.querySelectorAll('.composer [data-composer-input],.composer #member-inline-text')){
  input.style.height='auto';
  const form=input.closest('.composer');
  const limit=Number(getComputedStyle(form).getPropertyValue(input.id==='member-inline-text'?'--composer-draft-max':'--composer-input-max'))||24;
  input.style.height=`${Math.min(input.scrollHeight,limit)}px`;
  input.style.overflowY=input.scrollHeight>limit?'auto':'hidden';
  const card=input.closest('.composer-box');
  card?.closest('.detail-main')?.style.setProperty('--member-composer-height',`${card.offsetHeight}px`);
  card?.closest('.main-content,.conversation-panel')?.style.setProperty('--composer-height',`${card.offsetHeight}px`);
 }
}
