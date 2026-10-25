import { relevantNetworkNodes } from './map-content.js?v=onboarding-weather-reveal232';
import {escapeHtml} from './ui-utils.js?v=onboarding-weather-reveal232';
// Familiar one-line device symbols. These indicate device type, not switching state.
export function utilitySymbol(type){
 const shape={'Service location':'<path d="m3 11 9-8 9 8M5 10v11h14V10M10 21v-7h4v7"/>',Crew:'<circle cx="12" cy="7" r="3"/><path d="M6 21v-5a6 6 0 0 1 12 0v5M9 21v-5m6 5v-5"/>','Access location':'<path d="m7 2-3 20M17 2l3 20M12 3v3m0 4v4m0 4v3"/>',Feeder:'<path d="M2 12h20M17 8l5 4-5 4"/>',Substation:'<path d="M4 21V8h16v13M2 21h20M7 8V4h4v4m3 0V4h3v4M8 12v5m8-5v5M8 14h8"/>',Recloser:'<path d="M1 12h5m12 0h5"/><rect x="6" y="5" width="12" height="14" rx="1"/><path d="M10 16V8h3a2 2 0 0 1 0 4h-3m3 0 2 4"/>',Transformer:'<path d="M1 12h3m16 0h3"/><circle cx="9" cy="12" r="5"/><circle cx="15" cy="12" r="5"/>',Fuse:'<path d="M1 12h6m10 0h6"/><rect x="7" y="7" width="10" height="10"/><path d="m9 15 6-6"/>',Switch:'<path d="M1 12h5m12 0h5"/><rect x="6" y="5" width="12" height="14"/><path d="M9 9h6m-6 6h6"/>',Pole:'<path d="M12 3v18M5 7h14M7 5v4m10-4v4"/>',Insulator:'<path d="M12 2v20M6 7h12M5 12h14M6 17h12"/>'}[type]||'<path d="M1 12h22"/><circle cx="12" cy="12" r="2"/>';
 return `<svg class="utility-symbol" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shape}</svg>`;
}
const branchImpact=node=>{
 const impact=node?.impact;if(!impact)return '';
 return impact.out?`${impact.out} out${impact.restored?` · ${impact.restored} restored`:''}`:impact.restored?`${impact.restored} restored`:'';
};
const conditionText=node=>(node.detail||'Equipment condition unknown').replace(/^(.*) · Confirmed$/,(_,value)=>'Confirmed '+value[0].toLowerCase()+value.slice(1));
export function networkPanel(item,content,{selectedId,expanded=false,detailsHtml=''}={}){
 const electrical=relevantNetworkNodes(content,selectedId),byId=new Map(electrical.map(n=>[n.id,n]));
 const active=byId.get(selectedId)||byId.get(content.defaultAssetId);
 const row=(node,seen=new Set())=>{
  if(seen.has(node.id))return '';const next=new Set(seen).add(node.id);
  const children=node.downstream.map(id=>byId.get(id)).filter(Boolean);
  const description=node.condition||node.suspected||node.investigating||node.observation||node.service||node.followUp?conditionText(node):'';
  const details=description?`${node.condition?`<span class="network-fault-condition">${escapeHtml(description)}</span>`:escapeHtml(description)}${node.phaseLabel?' · '+escapeHtml(node.phaseLabel):''}`:escapeHtml(node.phaseLabel);
  const countHere=node.members?.length||(['Lateral','Line section','Fuse'].includes(node.type)&&!children.some(child=>child.impact?.total===node.impact?.total));
  const impact=countHere?branchImpact(node):'';
  const button=`<button type="button" data-network-asset="${escapeHtml(node.id)}" aria-pressed="${active?.id===node.id}" class="network-node-row">${utilitySymbol(node.type)}<span><strong>${escapeHtml(node.type==='Feeder'?'Feeder '+node.feeder:node.label)}</strong>${details?`<small>${details}</small>`:''}</span>${impact?`<em>${escapeHtml(impact)}</em>`:''}</button>`;
  const descendants=children.length?`<ul>${children.map(n=>row(n,next)).join('')}</ul>`:'';
  return `<li class="network-node is-${node.state}">${button}${descendants}</li>`;
 };
 const roots=electrical.filter(n=>!n.upstream.some(id=>byId.has(id)));
 const feeder=active?.feeder||item.feeder;
 const context=active?[feeder,active.phaseLabel,conditionText(active)].filter(Boolean).join(' · '):'';
 const currentImpact=active?branchImpact({...active,impact:active.impact||active.contextImpact}):'';
 const current=active?`<div class="network-current"><div class="network-current-title"><strong>${escapeHtml(active.label)}</strong>${currentImpact?`<span>${escapeHtml(currentImpact)}</span>`:''}</div><small>${escapeHtml(context)}</small></div>`:'<p class="network-empty">Connectivity not recorded</p>';
 return `<section class="map-network-panel${expanded?' is-expanded':''}">${detailsHtml?`<div class="network-panel-heading"><strong>Service location</strong></div><div class="network-panel-body">${detailsHtml}</div>`:`${current}<details class="network-connections" ${expanded?'open':''}><summary>Connections <span class="network-panel-chevron" aria-hidden="true">⌄</span></summary><div class="network-panel-body">${electrical.length?`<div class="network-substation">${utilitySymbol('Substation')}<strong>${escapeHtml(item.substation?item.substation+' Substation':'Substation unknown')}</strong></div><ul class="network-tree">${roots.map(n=>row(n)).join('')}</ul>`:'<p class="network-empty">Connectivity not recorded for this outage.</p>'}</div></details>`}</section>`;
}
