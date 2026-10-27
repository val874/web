import {setLayoutValues} from './runtime-layout.js?v=prototype-member-message252';
import { escapeHtml } from './ui-utils.js?v=prototype-member-message252';

// One surface and form renderer for chat, outage updates, prepared messages and panels.
export const composerSurface=(content,className='')=>`<div class="composer-box ${className}">${content}</div>`;
export function renderComposer({id='composer',placeholder='',label='Message',draft='',memberUpdate='',voiceIcon='',voice=true,jump=false,voiceAction='voice',voiceLabel='Use voice',submitLabel=null,showSubmit=true,activityHtml='',submitIcon=''}={}){
 const inputId=id==='composer'?'message-input':`${id}-input`;
 const input=memberUpdate||`<textarea data-composer-input id="${inputId}" name="message" rows="1" wrap="soft" aria-label="${escapeHtml(label)}" placeholder="${escapeHtml(placeholder)}">${escapeHtml(draft)}</textarea>`;
 const actions=`<div class="composer-actions">${activityHtml}${voice?`<button type="button" class="voice-button" aria-label="${escapeHtml(voiceLabel)}" data-action="${escapeHtml(voiceAction)}">${voiceIcon}<span class="voice-button-label">${escapeHtml(voiceLabel)}</span></button>`:''}${showSubmit?`<button type="submit" class="send-button">${submitIcon?submitIcon+'<span class="sr-only">'+escapeHtml(submitLabel||'Send')+'</span>':escapeHtml(submitLabel || (memberUpdate?'Copy message':'Send'))+' ↑'}</button>`:''}</div>`;
 const arrow=jump?'<button type="button" class="updates-scroll-bottom" data-updates-bottom hidden aria-label="Scroll to latest updates" title="Scroll to latest updates"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true"><path d="M12 4v16M5 13l7 7 7-7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>':'';
 return `<form class="composer ${memberUpdate?'member-update-composer':''}" id="${id}">${arrow}${composerSurface(input+actions)}</form>`;
}
export function sizeComposers(){
 for(const input of document.querySelectorAll('.composer [data-composer-input],.composer #member-inline-text')){
  setLayoutValues(input,{height:'auto'});
  const form=input.closest('.composer');
  const limit=Number(getComputedStyle(form).getPropertyValue(input.id==='member-inline-text'?'--composer-draft-max':'--composer-input-max'))||24;
  setLayoutValues(input,{height:`${Math.min(input.scrollHeight,limit)}px`});
  setLayoutValues(input,{'overflow-y':input.scrollHeight>limit?'auto':'hidden'});
  const card=input.closest('.composer-box');
  setLayoutValues(card?.closest('.detail-main'),{'--member-composer-height':`${card?.offsetHeight||0}px`});
  setLayoutValues(card?.closest('.main-content,.conversation-panel'),{'--composer-height':`${card?.offsetHeight||0}px`});
 }
}
