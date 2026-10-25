import { renderMessage, messageAction } from './message-view.js?v=onboarding-weather-reveal232';
import { escapeHtml } from './ui-utils.js?v=onboarding-weather-reveal232';
import { displayTime, minutes } from './outage-model.js?v=onboarding-weather-reveal232';

export const canViewMedical=role=>['dispatch','support'].includes(role);
export function latestObservation(member){
 return [member.latestReport,member.meterEvidence].filter(r=>r?.text).sort((a,b)=>minutes(b.at||'00:00')-minutes(a.at||'00:00'))[0]||null;
}
export const memberStatus=m=>m.excluded?'excluded':m.restored?'restored':m.uncertain?'uncertain':'out';
export const reportSource=m=>latestObservation(m)?.source||(m.reported?'Member report':'None');
export function matchingMembers(records,query='',filters={},sort={key:'name',direction:'asc'},role='dispatch') {
 if(typeof filters==='string')filters=filters==='all'?{}:{status:[filters]};
 const text=query.trim().toLowerCase();
 const result=records.filter(m=>`${m.name} ${m.account} ${m.location} ${m.meterId||''}`.toLowerCase().includes(text)&&
  (!filters.status?.length||filters.status.includes(memberStatus(m)))&&
  (!filters.source?.length||filters.source.includes(reportSource(m)))&&
  (!canViewMedical(role)||!filters.medical?.length||filters.medical.includes(m.medical?'priority':'standard')));
 const collator=new Intl.Collator(undefined,{numeric:true,sensitivity:'base'});
 const value=m=>sort.key==='location'?m.location:sort.key==='status'?m.serviceStatus:sort.key==='report'?(latestObservation(m)?.at?minutes(latestObservation(m).at):-1):m.name;
 return result.sort((a,b)=>{const priority=canViewMedical(role)?Number(!!b.medical)-Number(!!a.medical):0;if(priority)return priority;const av=value(a),bv=value(b);const comparison=typeof av==='number'?av-bv:collator.compare(av||'',bv||'');return (sort.direction==='desc'?-comparison:comparison)||collator.compare(a.id,b.id);});
}
export function memberCard(m,role,assets=[]) {
 const links=assets.filter(a=>m.equipmentIds?.includes(a.id));
 const report=m.latestReport;
 const evidence=m.meterEvidence;
 const exception=m.communicationException;
 const observation=latestObservation(m)?.text;
 const details=[
  report?.original&&report.original!==observation?`<p>${escapeHtml(report.original)}</p>`:'',
  report?.source?`<p>Report source: ${escapeHtml(report.source)}${report.at?' · '+displayTime(report.at):''}</p>`:'',
  evidence&&evidence.text!==observation?`<p>${escapeHtml(evidence.text)}</p>`:'',
  evidence?.source?`<p>Existing observation: ${escapeHtml(evidence.source)}${evidence.at?' · '+displayTime(evidence.at):''}</p>`:'',
  exception?.detail?`<p>${escapeHtml(exception.detail)}</p>`:'',
  links.length?`<div class="event-equipment">${links.map(a=>`<button type="button" data-equipment-event="${escapeHtml(a.id)}">${escapeHtml(a.name)} ↗</button>`).join('')}</div>`:''
 ].join('');
 return `<article class="member-record" data-member-record><div class="member-record-heading"><div><strong>${escapeHtml(m.name)}</strong><span>${escapeHtml(m.account)}</span></div>${m.medical&&['dispatch','support'].includes(role)?'<span class="member-priority">Medical priority</span>':''}</div><div class="member-record-grid"><div><span>Service location</span><strong>${escapeHtml(m.location)}</strong></div><div><span>Service status</span><strong>${escapeHtml(m.serviceStatus)}</strong></div></div>${observation?`<p class="member-observation">${escapeHtml(observation)}</p>`:m.reported?'<p class="member-observation">Outage reported</p>':''}${exception?.summary?`<p class="member-observation">${escapeHtml(exception.summary)}</p>`:''}<div class="member-card-actions">${m.coordinates?`<button type="button" class="quiet-action" data-locate-member="${escapeHtml(m.id)}">Locate on map ↗</button>`:''}</div>${details?`<details class="event-details"><summary>Reports and connected equipment</summary>${details}</details>`:''}</article>`;
}

const statusLabels={out:'Still out',restored:'Restored',uncertain:'Uncertain',excluded:'Outside confirmed scope'};
const filterLabels={status:'Service status',source:'Report source',medical:'Medical priority'};
const filterValueLabel=(key,value)=>key==='status'?statusLabels[value]:key==='medical'?(value==='priority'?'Medical priority':'No medical priority'):value==='None'?'No report':value;
const filterIcon='<svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2 3h12M4 8h8M6 13h4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
export function memberCollection(records,originalCount,role,assets,state){
 const filters=state.memberFilters||{},sort=state.memberSort||{key:'name',direction:'asc'};
 const matching=matchingMembers(records,state.memberQuery||'',filters,sort,role);
 const page=Math.min(state.memberPage||0,Math.max(0,Math.ceil(matching.length/25)-1));
 const visible=matching.slice(page*25,page*25+25),large=originalCount>=6;
 const keys=['status','source',...(canViewMedical(role)?['medical']:[])];
 const options={status:Object.entries(statusLabels),source:[...new Set(records.map(reportSource))].sort().map(v=>[v,filterValueLabel('source',v)]),medical:[['priority','Medical priority'],['standard','No medical priority']]};
 const filterButton=key=>`<button type="button" class="member-filter-trigger ${filters[key]?.length?'is-active':''}" data-member-filter-open="${key}" aria-label="Filter ${filterLabels[key]}" aria-expanded="${state.memberFilterOpen===key}" aria-controls="member-filter-popover">${filterIcon}<span class="mobile-filter-label">${filterLabels[key]}</span></button>`;
 const sortButton=(key,label)=>`<button type="button" data-member-sort="${key}" aria-label="Sort by ${label}">${label}${sort.key===key?` <span aria-hidden="true">${sort.direction==='asc'?'↑':'↓'}</span>`:''}</button>`;
 const th=(key,label,filter)=>`<th scope="col" ${key?`aria-sort="${sort.key===key?(sort.direction==='asc'?'ascending':'descending'):'none'}"`:''}><div>${key?sortButton(key,label):label}${filter?filterButton(filter):''}</div></th>`;
 const chips=keys.flatMap(key=>(filters[key]||[]).map(value=>`<button type="button" data-member-filter-remove="${key}" data-filter-value="${escapeHtml(value)}" aria-label="Remove ${filterLabels[key]} filter: ${escapeHtml(filterValueLabel(key,value))}">${escapeHtml(filterValueLabel(key,value))} <span aria-hidden="true">×</span></button>`));
 const active=chips.length||state.memberQuery;
 const popup=keys.includes(state.memberFilterOpen)?`<div class="member-filter-popover" id="member-filter-popover" role="group" aria-label="${filterLabels[state.memberFilterOpen]} filters"><div><strong>${filterLabels[state.memberFilterOpen]}</strong><button type="button" data-member-filter-close aria-label="Close filters">×</button></div>${options[state.memberFilterOpen].map(([value,label])=>`<label><input type="checkbox" data-member-filter="${state.memberFilterOpen}" value="${escapeHtml(value)}" ${filters[state.memberFilterOpen]?.includes(value)?'checked':''}>${escapeHtml(label)}</label>`).join('')}</div>`:'';
 const action=m=>m.coordinates?`<button type="button" class="quiet-action" data-locate-member="${escapeHtml(m.id)}" aria-label="Locate ${escapeHtml(m.name)} on map">Locate on map ↗</button>`:'';
 const priority=m=>canViewMedical(role)&&m.medical?'<span class="member-priority" aria-label="Medical priority">Medical priority</span>':'';
 const report=m=>{const r=latestObservation(m);return `${r?`<span>${escapeHtml(r.text)}</span><small>${escapeHtml(r.source||'')}${r.at?' · '+displayTime(r.at):''}</small>`:m.reported?'Outage reported':'<span class="member-empty-value">—</span>'}${m.communicationException?.summary?`<small class="member-exception">${escapeHtml(m.communicationException.summary)}</small>`:''}`;};
 const rows=visible.map(m=>`<tr><td><div class="member-name-priority"><strong>${escapeHtml(m.name)}</strong>${priority(m)}</div><small>${escapeHtml(m.account)}</small></td><td>${escapeHtml(m.location)}${latestObservation(m)||m.reported||m.communicationException?`<div class="member-inline-report">${report(m)}</div>`:''}</td><td>${escapeHtml(m.serviceStatus)}</td><td>${action(m)}</td></tr>`).join('');
 const mobileRows=visible.map(m=>`<article class="member-compact-row"><div><strong>${escapeHtml(m.name)}</strong>${priority(m)}<span class="member-row-status">${escapeHtml(m.serviceStatus)}</span></div><small>${escapeHtml(m.account)}</small><p>${escapeHtml(m.location)}</p><div class="member-row-report">${latestObservation(m)||m.reported||m.communicationException?report(m):''}</div>${action(m)}</article>`).join('');
 return `<div class="members-collection ${large?'members-large':'members-small'}"><div class="member-list-heading"><h2>Members</h2><label><span class="sr-only">Search members</span><input type="search" data-enriched-member-search placeholder="Search members, accounts, addresses, meters" value="${escapeHtml(state.memberQuery||'')}" /></label></div><div class="member-mobile-controls"><label>Sort<select data-member-sort-select aria-label="Sort members">${[['name','Member'],['location','Service location'],['status','Service status']].map(([value,label])=>`<option value="${value}" ${sort.key===value?'selected':''}>${label}</option>`).join('')}</select></label><button type="button" data-member-sort-direction aria-label="${sort.direction==='asc'?'Sort descending':'Sort ascending'}">${sort.direction==='asc'?'↑':'↓'}</button><div>${keys.map(filterButton).join('')}</div></div><div class="member-filter-controls">${chips.length?`<div class="member-filter-chips" aria-label="Active member filters">${chips.join('')}</div>`:''}${active?'<button type="button" data-member-clear>Clear all</button>':''}${popup}</div>${active?`<p class="member-match-count" role="status">${matching.length.toLocaleString()} matching member${matching.length===1?'':'s'}</p>`:''}${large?`<div class="member-desktop-table"><table><caption class="sr-only">Outage members</caption><thead><tr>${th('name','Member',canViewMedical(role)?'medical':null)}${th('location','Service location','source')}${th('status','Service status','status')}${th(null,'Action')}</tr></thead><tbody>${rows||`<tr><td colspan="4">No matching members.</td></tr>`}</tbody></table></div><div class="member-mobile-rows">${mobileRows||'<p>No matching members.</p>'}</div>`:`<div class="member-records">${visible.map(m=>memberCard(m,role,assets)).join('')||'<p>No matching members.</p>'}</div>`}<div class="member-paging"><button type="button" data-member-page="${page-1}" ${page===0?'disabled':''}>Previous</button><span>${matching.length?page*25+1:0}–${Math.min(matching.length,(page+1)*25)} of ${matching.length.toLocaleString()}</span><button type="button" data-member-page="${page+1}" ${(page+1)*25>=matching.length?'disabled':''}>Next</button></div></div>`;
}

export function memberCommunicationHistory(communications,outageId=''){
 if(!communications.length)return '';
 return `<div class="member-communications"><div class="member-sms-list">${communications.map(c=>{
 const sent=c.status==='Sent'&&c.confirmedAt;
 const copy=messageAction('copy','Copy message',`class="member-communication-copy" data-bubble-copy="${escapeHtml(c.text)}"`);
 return renderMessage({id:`member-${outageId}-${c.id}`,className:'member-communication-message',authorHtml:`<span>${escapeHtml(c.channel||'SMS')} · ${(c.audience||0).toLocaleString()} members</span>${copy}`,bodyHtml:`<p>${escapeHtml(c.text)}</p>`,time:displayTime(c.confirmedAt||c.copiedAt||c.preparedAt),footerHtml:sent?'':'<small class="publication-pending">Publication not confirmed</small>'});
 }).join('')}</div></div>`;
}
