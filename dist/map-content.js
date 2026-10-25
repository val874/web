import {equipmentFor,membersFor,eventsFor,lifecycles,minutes,displayTime} from './outage-model.js?v=onboarding-weather-reveal232';

// Electrical relationships come exclusively from recorded topology, never map distance.
export function crewMapContent(item){
 const assets=equipmentFor(item),byId=new Map(assets.map(a=>[a.id,a]));
 const scenario=lifecycles[item.id],events=eventsFor(item),members=membersFor(item);
 const point=a=>validMapPoint(a.coordinates)?a.coordinates:validMapPoint(item.coordinates)&&validMapPoint(a.offset)?[item.coordinates[0]+a.offset[0],item.coordinates[1]+a.offset[1]]:null;
 const downstreamState=(a,seen=new Set())=>{
  if(seen.has(a.id))return 'context';seen.add(a.id);
  if(a.type==='Access location')return 'context';
  if(a.serviceState==='Restoration recorded')return 'restored';
  if(a.suspected)return 'suspected';
  if(a.condition)return 'affected';
  const parent=a.upstream.map(id=>byId.get(id)).find(Boolean);
  if(parent&&['Transformer','Line section'].includes(a.type))return downstreamState(parent,seen);
  return ['Line section','Lateral'].includes(a.type)?'affected':'context';
 };
 const hasConfirmedProblem=assets.some(asset=>asset.condition);
 const awaitingCrew=item.workflow==='awaiting'&&item.awaitingReason==='crew'&&!hasConfirmedProblem;
 const nodes=assets.filter(a=>a.type!=='Service group').map(a=>{
  const child=a.type==='Pole'?assets.find(c=>a.downstream.includes(c.id)&&c.type==='Insulator'&&c.condition):null;
  const problem=a.condition||child?.condition;
  const investigating=!hasConfirmedProblem&&!!a.investigation&&minutes(a.investigation.at)<=minutes(item.asOf)&&events.some(event=>event.id===a.investigation.eventId);
  const state=investigating?'suspected':downstreamState(a);
  const name=a.type==='Feeder'?`Feeder ${a.feeder}`:a.type==='Recloser'?`Recloser ${a.id}`:a.type==='Switch'?`Switch ${a.id}`:a.type==='Transformer'?`Transformer ${a.id}`:a.name;
  const evidence=events.filter(e=>e.equipmentIds?.includes(a.id)).at(-1);
  const observed=a.observedAt&&minutes(a.observedAt)<=minutes(item.asOf)?a.observation:null;
  const detail=problem?`${problem} · ${state==='restored'?'Restored':'Confirmed'}`:observed?`${observed} · ${displayTime(a.observedAt)}`:investigating?'Candidate section · Fault unconfirmed':a.type==='Feeder'&&awaitingCrew?'Fault location not identified':a.suspected?(a.type==='Fuse'?'Fuse operation suspected · Unconfirmed':'Reported area · Fault unconfirmed'):state==='restored'?'Service restored':a.type==='Access location'?'Recorded access point':a.type==='Recloser'?'Upstream protective device':a.type==='Switch'?'Upstream connected device':a.type==='Transformer'?`Downstream transformer · ${state==='affected'?'Affected':state==='suspected'?'Under investigation':'Connected'}`:state==='affected'?'Affected section':'Connected network';
  return {...a,investigating,point:point(a),state,label:name,detail,phaseLabel:a.phase?`Phase ${a.phase}`:'',relatedEventId:evidence?.id,attribution:evidence?`${evidence.actor?.name||evidence.source.system} · ${displayTime(evidence.time)}`:'Topology record',priority:problem?0:a.type==='Access location'?1:['Lateral','Line section'].includes(a.type)?2:a.type==='Transformer'?3:4,
   // A child insulator's problem is shown with its pole to avoid stacked labels.
   showLabel:!(a.type==='Insulator'&&a.upstream.some(id=>byId.get(id)?.type==='Pole'))};
 });
 const edges=assets.flatMap(a=>a.upstream.flatMap(id=>{
  const parent=byId.get(id);if(!parent)return [];
  const geometry=a.connectionGeometries?.[id];
  return [{from:id,to:a.id,points:geometry?.coordinates||[point(parent),point(a)].filter(Boolean),recorded:geometry?.source==='GIS',state:downstreamState(a)}];
 }));
 const work=(scenario?.workLocations||[]).filter(w=>minutes(w.at)<=minutes(item.asOf)&&events.some(e=>e.id===w.eventId)).at(-1);
 const workAsset=work&&byId.get(work.assetId);
 const linkedMembers=members.filter(m=>!m.excluded);
 const descendants=(id,seen=new Set())=>{if(seen.has(id))return seen;seen.add(id);for(const child of byId.get(id)?.downstream||[])descendants(child,seen);return seen;};
 for(const node of nodes){
  const connected=descendants(node.id),group=linkedMembers.filter(m=>m.equipmentIds?.some(id=>connected.has(id)));
  if(group.length)node.impact={total:group.length,out:group.filter(m=>m.out).length,restored:group.filter(m=>m.restored).length};
  node.members=linkedMembers.filter(m=>m.equipmentIds?.includes(node.id));
 }
 for(const node of nodes.filter(node=>node.type==='Insulator')){const pole=node.upstream.map(id=>nodes.find(parent=>parent.id===id&&parent.type==='Pole')).find(Boolean);if(pole?.impact)node.contextImpact=pole.impact;}
 const defaultAssetId=(awaitingCrew?nodes.find(n=>n.type==='Feeder')?.id:null)||nodes.find(n=>n.condition)?.id||nodes.find(n=>n.priority===0&&n.type!=='Insulator')?.id||nodes.find(n=>n.suspected)?.id||nodes.find(n=>['Lateral','Line section'].includes(n.type))?.id||nodes[0]?.id;
 return {nodes:withServiceLocations(nodes,linkedMembers,item.meters),edges,defaultAssetId,work:workAsset?{...work,point:point(workAsset),label:`${scenario.crew.name} · ${item.restored?'Last reported work':'Reported work area'}`,detail:`${work.location} · ${displayTime(work.at)}`,historical:!!item.restored}:null,
  routeNote:edges.some(e=>!e.recorded)?'Connectivity is recorded in the hierarchy; map conductor routes are not verified.':null,
  road:!assets.some(a=>a.type==='Access location')?item.location:null};
}

// Prune only the presentation, retaining recorded topology and supported sibling context.
export function relevantNetworkNodes(content, selectedId = content.defaultAssetId) {
 const electrical = content.nodes.filter(node => node.type !== 'Access location');
 const byId = new Map(electrical.map(node => [node.id, node])), included = new Set();
 const ancestors = (id, seen = new Set()) => {
  if (seen.has(id) || !byId.has(id)) return; seen.add(id); included.add(id);
  for (const parent of byId.get(id).upstream) ancestors(parent, seen);
 };
 const descendants = (id, seen = new Set()) => {
  if (seen.has(id) || !byId.has(id)) return; seen.add(id); included.add(id);
  for (const child of byId.get(id).downstream) descendants(child, seen);
 };
 ancestors(content.defaultAssetId); descendants(content.defaultAssetId);
 const installed=byId.get(selectedId)||byId.get(content.defaultAssetId);
 if(installed?.type==='Insulator')for(const parent of installed.upstream)descendants(parent);
 ancestors(selectedId); descendants(selectedId);
 for (const node of electrical) {
  if (node.suspected || node.investigating || node.condition || (node.state === 'restored' && node.impact?.restored)) ancestors(node.id);
 }
 return electrical.filter(node => included.has(node.id));
}

export function networkSelectionPath(content, selectedId) {
 const byId = new Map(content.nodes.map(node => [node.id, node])), path = new Set();
 const visit = id => { if (path.has(id) || !byId.has(id)) return; path.add(id); byId.get(id).upstream.forEach(visit); };
 visit(content.defaultAssetId); visit(selectedId);
 return path;
}

export function mapFocusPoints(content, selectedId, {initial = false} = {}) {
 const active = content.nodes.find(node => node.id === selectedId) || content.nodes.find(node => node.id === content.defaultAssetId);
 if (!active) return [];
 const ids = new Set([active.id, ...active.upstream, ...active.downstream]);
 if (initial) {
  for (const node of content.nodes) {
   if (node.type === 'Access location' || node.suspected || node.investigating || node.condition || (node.state === 'restored' && node.upstream.some(id => active.upstream.includes(id)))) ids.add(node.id);
  }
 }
 const points = content.nodes.filter(node => ids.has(node.id)).map(node => node.point).filter(validMapPoint);
 for (const edge of content.edges) if (edge.recorded && ids.has(edge.from) && ids.has(edge.to)) points.push(...edge.points.filter(validMapPoint));
 if (initial && validMapPoint(content.work?.point)) points.push(content.work.point);
 return points;
}

// Only recorded GIS geometry belongs on the geographical map.
export const geographicEdges = content => content.edges.filter(edge => edge.recorded && edge.points?.length > 1 && edge.points.every(validMapPoint));

export const validMapPoint=point=>Array.isArray(point)&&point.length===2&&point.every(Number.isFinite);

// Service rows use explicit equipment links. Missing geography remains missing.
export function withServiceLocations(nodes,members,originalCount){
 if(!(originalCount>=1&&originalCount<=5))return nodes;
 const byId=new Map(nodes.map(node=>[node.id,node]));
 const services=members.filter(member=>!member.excluded).flatMap(member=>{
  const upstream=[...new Set(member.equipmentIds||[])].filter(id=>byId.has(id)&&byId.get(id).type!=='Access location');
  if(!upstream.length)return [];
  return [{id:member.id,type:'Service location',service:true,label:member.location||'Service location unknown',detail:member.restored?'Restored':member.out?'Still out':'Service status uncertain',state:member.restored?'restored':member.out?'affected':'context',upstream,downstream:[],point:validMapPoint(member.coordinates)?member.coordinates:null,phaseLabel:'',showLabel:true,priority:1,members:[],impact:{total:1,out:member.out?1:0,restored:member.restored?1:0}}];
 });
 return [...nodes.map(node=>({...node,downstream:[...node.downstream,...services.filter(service=>service.upstream.includes(node.id)).map(service=>service.id)]})),...services];
}
