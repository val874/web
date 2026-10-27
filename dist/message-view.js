import {setLayoutValues} from './runtime-layout.js?v=prototype-member-message252';
import {escapeHtml} from './ui-utils.js?v=prototype-member-message252';
export function messageActionIcon(name){
 const paths={copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',edit:'<path d="m15 4 5 5M4 20l4-1L20 7a2 2 0 0 0-4-4L4 15z"/>',good:'<path d="M7 10h-4v11h4zM7 10l5-8h2v6h5a2 2 0 0 1 2 2l-2 9a2 2 0 0 1-2 2H7"/>',bad:'<path d="M7 14H3V3h4zM7 14l5 8h2v-6h5a2 2 0 0 0 2-2l-2-9a2 2 0 0 0-2-2H7"/>'};
 return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]||''}</svg>`;
}
export const messageAction=(action,label,attributes='')=>`<button type="button" ${attributes} aria-label="${label}" title="${label}">${messageActionIcon(action)}</button>`;
export function updateMessageActions(key,text,rating){
 return messageAction('copy','Copy message',`data-bubble-copy="${escapeHtml(text)}"`)+['good','bad'].map(action=>messageAction(action,action==='good'?'Good response':'Bad response',`data-update-rating="${action}" data-update-key="${escapeHtml(key)}" aria-pressed="${rating===action}"`)).join('');
}
export function renderMessage({id,className='',attributes='',label='Message',authorHtml='',bodyHtml='',footerHtml='',time='',actionsHtml='',detailsHtml='',showDetailsAction=true}={}){
 const popupId='message-source-'+Array.from(String(id)).map(c=>c.codePointAt(0).toString(16)).join('-');
 return `<article class="shared-message ${className}" ${attributes} aria-label="${escapeHtml(label)}" tabindex="0"><div class="message-bubble">${authorHtml?`<div class="message-author">${authorHtml}</div>`:''}<div class="message-content">${bodyHtml}</div>${footerHtml}${time?`<time class="message-time">${escapeHtml(time)}</time>`:''}</div><div class="message-actions">${actionsHtml}${detailsHtml&&showDetailsAction?`<button type="button" class="message-details-trigger" popovertarget="${popupId}">Details and sources</button>`:''}</div>${detailsHtml?`<div class="message-source-popover" popover="auto" id="${popupId}" aria-label="Details and sources"><div class="message-source-heading"><strong>Details and sources</strong><button type="button" popovertarget="${popupId}" popovertargetaction="hide" aria-label="Close details and sources">×</button></div>${detailsHtml}</div>`:''}</article>`;
}
export function positionMessageSources(panel){
 const trigger=[...document.querySelectorAll('[popovertarget]')].find(el=>el.getAttribute('popovertarget')===panel.id&&!el.hasAttribute('popovertargetaction'));
 if(!trigger)return;const anchor=trigger.getBoundingClientRect(),r=panel.getBoundingClientRect();
 setLayoutValues(panel,{left:`${Math.max(12,Math.min(innerWidth-r.width-12,anchor.left))}px`});
 setLayoutValues(panel,{top:`${Math.max(12,Math.min(innerHeight-r.height-12,anchor.bottom+r.height+8>innerHeight?anchor.top-r.height-8:anchor.bottom+8))}px`});
}
