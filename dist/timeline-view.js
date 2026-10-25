import { renderMessage, updateMessageActions } from './message-view.js?v=onboarding-weather-reveal232';
import { lifecycles, communicationsFor, equipmentFor, stamp, displayTime } from './outage-model.js?v=onboarding-weather-reveal232';
import { serviceMessages } from './mock-data.js?v=onboarding-weather-reveal232';
import { escapeHtml } from './ui-utils.js?v=onboarding-weather-reveal232';
import { projectTimeline } from './timeline-model.js?v=onboarding-weather-reveal232';

export function createTimelineRenderer({state, selected, modelEvents, memberMessageState, briefFor, getClock}) {
 function assetText(text,assets){
  const ids=assets.map(a=>a.id).sort((a,b)=>b.length-a.length);
  if(!ids.length)return escapeHtml(text);
  const escaped=ids.map(id=>id.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
  return String(text||'').split(new RegExp(`(?<![A-Za-z0-9])(${escaped.join('|')})(?![A-Za-z0-9])`,'g')).map(part=>ids.includes(part)?`<button type="button" class="inline-asset-link" data-equipment-event="${escapeHtml(part)}">${escapeHtml(part)}</button>`:escapeHtml(part)).join('');
 }
 function fieldChanges(changes,assets,full=false){
  const visible=full?changes:changes.filter(([name,,to])=>name!=='Summary'&&String(to).length<180);
  const changeText=value=>assetText(/^\d{1,2}:\d{2}$/.test(String(value))?displayTime(value):value,assets);
  return visible.length?`<div class="event-consequences">${visible.map(([name,from,to])=>`<span>${escapeHtml(name)}: ${from?changeText(from)+' → ':''}${changeText(to)}</span>`).join('')}</div>`:'';
 }
 function milestoneMarkup(c){
  return `<div class="event-communication-meta"><span class="event-status">${c.status}</span><span>${escapeHtml(c.channel||'SMS')} · ${(c.audience||0).toLocaleString()} members</span><span>Prepared ${displayTime(c.preparedAt)}</span>${c.copiedAt?`<span>Copied ${displayTime(c.copiedAt)}</span>`:''}${c.confirmedAt?`<span>Sent ${displayTime(c.confirmedAt)}</span>`:''}</div>`;
 }
 function correctionForm(item,event){
  if(!event.canCorrect)return '';
  return `<button type="button" class="quiet-action" data-correct-summary="${escapeHtml(event.id)}">Correct interpretation</button>${state.correctingEvent===event.id?`<form class="summary-correction-form" data-correction-event="${escapeHtml(event.id)}"><label>Current headline<input name="headline" value="${escapeHtml(item.status)}" required /></label><label>Accepted operational summary<textarea name="summary" rows="5" required>${escapeHtml(briefFor(item))}</textarea></label><p>Original observations and source evidence are preserved.</p><button type="submit">Accept interpretation</button></form>`:''}`;
 }
 function detailsMarkup(item,event,assets){
  // Keep audit identifiers in data, and disclose only information additional to the bubble.
  const evidence=(event.evidence||[]).filter(text=>!/^OUT-|synthetic|simulated|prototype/i.test(text)).map(text=>text.replace(/^[A-Z][A-Z0-9-]+:\s*/,''));
  const linked=assets.filter(a=>event.equipmentIds?.includes(a.id)&&!event.explanation.includes(a.id));
  const original=!event.communication&&event.original&&event.original.trim()!==event.explanation.trim()?event.original:null;
  const extraChanges=(event.changes||[]).filter(([name,,to])=>name==='Summary'||String(to).length>=180);
  const source=event.reportingChannel;
  const communication=event.communication;
  const contents=[
   `<p class="event-source">Source: ${escapeHtml(event.actor?.name||event.attribution)}${source?' · '+escapeHtml(source):''}</p>`,
   communication?milestoneMarkup(communication):'',
   original?`<p class="original-observation">Original report: ${assetText(original,assets)}</p>`:'',
   fieldChanges(extraChanges,assets,true),
   linked.length?`<div class="event-equipment">${linked.map(a=>`<button type="button" data-equipment-event="${escapeHtml(a.id)}">${escapeHtml(a.name)} ↗</button>`).join('')}</div>`:'',
   evidence.length?`<h4>Supporting evidence</h4><ul>${evidence.map(text=>`<li>${assetText(text,assets)}</li>`).join('')}</ul>`:'',
   correctionForm(item,event)
  ].join('');
  return contents;
 }
 function eventMarkup(item,event,assets){
  const c=event.communication,actor=event.actor,key=`${item.id}:${c?.id||event.id}`;
  const author=c?`${escapeHtml(c.channel||'SMS')} · ${(c.audience||0).toLocaleString()} members`:`<strong>${escapeHtml(actor.name)}</strong>${actor.role?`<span class="update-role"> · ${escapeHtml(actor.role)}</span>`:''}`;
  return renderMessage({id:`update-${item.id}-${event.id}`,className:`message ${c?'member-message':''}`,attributes:`data-event-id="${escapeHtml(event.id)}"`,label:'Outage update',authorHtml:author,bodyHtml:`<p>${assetText(c?c.text:event.explanation,assets)}</p>${fieldChanges(event.changes||[],assets)}`,footerHtml:c&&c.status!=='Sent'?'<small class="publication-pending">Publication not confirmed</small>':'',time:displayTime(event.time),actionsHtml:updateMessageActions(key,c?c.text:event.explanation,state.updateRatings?.[key]),showDetailsAction:false,detailsHtml:detailsMarkup(item,event,assets)});
 }
 function messagesMarkup(item=selected()){
  let events=modelEvents(item);
  if(!events.length&&!lifecycles[item.id])events=[...(item.caseType==='service'?serviceMessages:[]),...(state.outageDrafts[item.id]||[])].map((note,i)=>({id:`note-${i}`,time:note.time,category:'operational',title:note.source||'Operational note',description:note.body,changes:[],equipmentIds:[]}));
  const local=memberMessageState(item).sent||[];
  const communications=[...communicationsFor(item),...local];
  const projected=projectTimeline(item,events,communications,lifecycles[item.id]);
  const assets=equipmentFor(item);
  const legacy=state.outageDrafts[item.id]||[];
  return `<div class="message-list">${projected.map(event=>eventMarkup(item,event,assets)).join('')||'<p class="member-empty">No updates recorded.</p>'}${lifecycles[item.id]&&legacy.length?`<details class="event-details legacy-notes"><summary>Earlier notes</summary>${legacy.map(note=>`<blockquote>${escapeHtml(note.body)}</blockquote>`).join('')}</details>`:''}</div>`;
 }
 return {messagesMarkup};
}
