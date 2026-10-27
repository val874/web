import { relevantNetworkNodes } from './map-content.js?v=prototype-member-message252';
import {escapeHtml} from './ui-utils.js?v=prototype-member-message252';
import {mapSymbol as utilitySymbol} from './map-symbols.js?v=prototype-member-message252';
export {mapSymbol as utilitySymbol} from './map-symbols.js?v=prototype-member-message252';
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
