import assert from 'node:assert/strict';
import {snapshot,scenarioTemplates,lifecycles} from '../dist/outage-model.js';
import {crewMapContent} from '../dist/map-content.js';
const get=(id,time)=>snapshot(scenarioTemplates.find(s=>s.id===id),time);
for(const template of scenarioTemplates){
 const item=get(template.id,'15:00'),content=crewMapContent(item),assets=lifecycles[item.id].topology;
 assert.equal(content.edges.length,assets.reduce((n,a)=>n+a.upstream.length,0));
 for(const edge of content.edges){assert(assets.find(a=>a.id===edge.to).upstream.includes(edge.from));assert.equal(edge.recorded,false);}
 assert(content.routeNote.includes('not verified'));
 // Changing geographic separation never changes electrical connectivity.
 const moved=crewMapContent({...item,coordinates:[0,0]});
 assert.deepEqual(moved.edges.map(e=>[e.from,e.to]),content.edges.map(e=>[e.from,e.to]));
}
const partial=crewMapContent(get('partial','15:00'));
assert.equal(partial.nodes.find(n=>n.id==='L-09-N').state,'restored');
assert.equal(partial.nodes.find(n=>n.id==='T-09-S2').state,'affected');
assert(partial.nodes.find(n=>n.id==='L-09-S').detail.includes('Conductor')||partial.nodes.find(n=>n.id==='L-09-S').detail.includes('conductor'));
assert(!partial.nodes.find(n=>n.id==='R-09').detail.includes('damage'));
assert.equal(partial.work.at,'14:12');
assert.equal(crewMapContent(get('partial','12:55')).work,null);
assert(!crewMapContent(get('partial','12:55')).nodes.find(n=>n.id==='L-09-S').detail.includes('Confirmed'));
assert.equal(crewMapContent(get('queued','15:00')).work,null);
assert(!crewMapContent(get('fuses','13:20')).nodes.find(n=>n.id==='F-03-A').suspected);
assert(crewMapContent(get('fuses','15:00')).nodes.find(n=>n.id==='F-03-A').detail.includes('Unconfirmed'));
const tree=crewMapContent(get('tree','15:00'));
assert.equal(tree.defaultAssetId,'INS-1001');assert.equal(tree.nodes.find(node=>node.id==='INS-1001').impact,undefined);assert.equal(tree.nodes.find(node=>node.id==='INS-1001').contextImpact.restored,850);assert(tree.work.historical);assert(tree.nodes.find(n=>n.id==='1840-31-0008').detail.includes('repaired'));
assert.equal(tree.nodes.find(n=>n.id==='ACCESS-1001').state,'context');
console.log('Passed: deterministic topology, damage versus connected assets, accepted-time gating, crew report provenance and restored sections.');
const {networkPanel}=await import('../dist/network-view.js');
assert.equal(partial.defaultAssetId,'L-09-S');
const panel=networkPanel(get('partial','15:00'),partial,{selectedId:partial.defaultAssetId});
assert(panel.includes('100 out'));assert(panel.includes('320 restored'));assert(panel.includes('Feeder F-09'));
assert(!panel.includes('Crew 2'));assert(panel.includes('Phase B'));assert(panel.includes('Connections'));assert(!panel.includes('class="network-connections" open'));assert(!panel.includes('data-related-update='));
assert(panel.includes('data-network-asset="T-09-S2"'));assert(panel.includes('utility-symbol'));
console.log('Passed: shared network panel, default fault selection, recorded branch counts, and separation of access/crew from electrical topology.');
const {openOutageMap,closeOutageMap,selectMapEquipment,inspectMapMember,closeMapInspector}=await import('../dist/map-interactions.js');
for(const host of ['detail','outage-map','outage-chat','workspace-chat']){
 const state={page:host,chatContextExpanded:true,workspaceContextVisible:false};
 selectMapEquipment(state,'L-09-S');
 assert.equal(state.assetSelection,null);assert.equal(state.memberSelection,null);assert.equal(state.mapSelectedAsset,'L-09-S');
 assert.equal(state.page,host.includes('chat')?host:'outage-map');
 if(host.includes('chat')){assert.equal(state.chatContextTab,'map');assert.equal(state.chatContextExpanded,false);}
 if(host==='workspace-chat')assert.equal(state.workspaceArtifact,'outage');
 closeMapInspector(state);assert.equal(state.assetSelection,null);assert.equal(state.mapSelectedAsset,'L-09-S');
 inspectMapMember(state,'member-1');assert.equal(state.memberSelection,'member-1');assert.equal(state.assetSelection,null);
 closeMapInspector(state);closeOutageMap(state);assert.equal(state.page,host.includes('chat')?host:'detail');
 if(host.includes('chat'))assert.equal(state.chatContextTab,'timeline');
}
assert(networkPanel({},{nodes:[],edges:[]}).includes('Connectivity not recorded'));
const inspector=networkPanel(get('partial','15:00'),partial,{detailsHtml:'<aside>Device</aside>'});
assert(inspector.includes('<strong>Service location</strong>'));
console.log('Passed: shared device-to-tree routing, member selection, back-to-network state and missing-connectivity fallback.');
const stale={page:'workspace-chat',assetSelection:'R-09',memberSelection:'member-1'};
openOutageMap(stale);assert.equal(stale.assetSelection,null);assert.equal(stale.memberSelection,null);assert.equal(stale.page,'workspace-chat');

assert.deepEqual(partial.nodes.find(n=>n.id==='F-09').impact,{total:420,out:100,restored:320});
assert.equal(partial.nodes.find(n=>n.id==='T-09-S2').members.length,0);
assert.equal(partial.nodes.find(n=>n.id==='L-09-S').members.length,100);
assert.equal(crewMapContent(get('fuses','15:00')).nodes.find(n=>n.id==='F-03').impact.total,11);
assert(!panel.includes('100 members'));assert(!panel.includes('320 members'));assert(!panel.includes('network-member-branch'));assert(!panel.includes('<dt>Upstream</dt>'));assert(!panel.includes('<dt>Downstream</dt>'));assert(panel.includes('Recloser R-09'));assert(panel.includes('Transformer T-09-S2'));assert(panel.includes('320 restored'));assert(!panel.includes('Source ↓ Load'));assert(!panel.includes('network-info'));assert(!panel.includes('network-provenance'));assert(!panel.includes('Illustrative topology'));assert(panel.includes('F-09 · Phase B'));assert(!panel.includes('About illustrative topology'));
assert(partial.nodes.find(node=>node.id==='L-09-S').relatedEventId);assert(!panel.includes('Equipment details'));

const {relevantNetworkNodes,networkSelectionPath,mapFocusPoints}=await import('../dist/map-content.js');
const unrelated={id:'UNRELATED',label:'Unrelated device',type:'Transformer',state:'context',upstream:['F-09'],downstream:[],point:[0,0]};
const scoped=relevantNetworkNodes({...partial,nodes:[...partial.nodes,unrelated]},'L-09-S');
assert(!scoped.some(node=>node.id==='UNRELATED'));
assert.deepEqual(scoped.map(node=>node.id),['F-09','R-09','L-09-N','L-09-S','T-09-S2']);
assert.deepEqual([...networkSelectionPath(partial,'L-09-S')],['L-09-S','R-09','F-09']);
const initialPoints=mapFocusPoints(partial,'L-09-S',{initial:true});
assert(initialPoints.includes(partial.nodes.find(node=>node.id==='ACCESS-1004').point));
assert(initialPoints.includes(partial.nodes.find(node=>node.id==='L-09-N').point));
assert(!mapFocusPoints(partial,'L-09-S').includes(partial.nodes.find(node=>node.id==='F-09').point));
assert(!panel.includes('data-network-branch="L-09-S"'));assert(!panel.includes('data-network-branch="R-09"'));assert(panel.includes('network-fault-condition'));assert(panel.includes('Confirmed overhead conductor damage</span> · Phase B'));assert(!panel.includes('M12 3 22 21H2Z'));
assert(panel.includes('data-network-asset="L-09-N"'));
console.log('Passed: relevant branch pruning, restored sibling context, default expansion, and geometry-based selection focus.');

for (const template of scenarioTemplates) {
 const item=get(template.id,'15:00'),content=crewMapContent(item),visible=relevantNetworkNodes(content);
 assert(visible.some(node=>node.id===content.defaultAssetId));
 for(const node of content.nodes.filter(node=>node.suspected))assert(visible.some(candidate=>candidate.id===node.id));
 assert(networkPanel(item,content).includes(`data-network-asset="${content.defaultAssetId}"`));
}
console.log('Passed: default equipment and supported competing candidates remain visible across all five outage hierarchies.');

const {geographicEdges}=await import('../dist/map-content.js');
assert.equal(geographicEdges(partial).length,0);
const gis={from:'R-09',to:'L-09-S',recorded:true,points:[[1,2],[3,4]]};
assert.deepEqual(geographicEdges({edges:[...partial.edges,gis]}),[gis]);
console.log('Passed: compact selected-asset panel and GIS-only geographical connections.');

// The same component handles investigation, waiting and partial restoration without claiming a failure early.
const investigating=crewMapContent(get('partial','12:55'));
const investigationPanel=networkPanel(get('partial','12:55'),investigating,{expanded:true});
for(const id of ['L-09-N','L-09-S']){
 assert(investigating.nodes.find(node=>node.id===id).investigating);
 assert(investigationPanel.includes(`data-network-asset="${id}"`));
}
assert(!investigationPanel.includes('Confirmed overhead conductor damage'));
const waiting=crewMapContent(get('queued','15:00'));
assert.equal(waiting.defaultAssetId,'F-07');
assert(waiting.nodes.find(node=>node.id==='F-07').detail.includes('not identified'));
assert(!networkPanel(get('queued','15:00'),waiting).includes('Confirmed '));
// Removing explicit service-to-equipment links removes the branch count; geography does not substitute for them.
const prior=lifecycles.partial.memberRecords;
try{
 lifecycles.partial.memberRecords={...prior};
 for(let i=320;i<420;i++)lifecycles.partial.memberRecords[i]={...prior?.[i],equipmentIds:[]};
 const unlinked=crewMapContent(get('partial','15:00'));
 assert.equal(unlinked.nodes.find(node=>node.id==='L-09-S').impact,undefined);
 assert.equal(unlinked.nodes.find(node=>node.id==='T-09-S2').impact,undefined);
 assert.equal(unlinked.nodes.find(node=>node.id==='L-09-N').impact.restored,320);
}finally{lifecycles.partial.memberRecords=prior;}
console.log('Passed: two unconfirmed candidates, awaiting-crew feeder context, partial branch restoration and evidence-bound impact counts.');

const {withServiceLocations}=await import('../dist/map-content.js');
const basicNodes=[{id:'TX',label:'Transformer TX',type:'Transformer',upstream:[],downstream:[],point:[1,2],members:[]}];
const serviceRecords=[{id:'S1',location:'1 Recorded Lane',coordinates:[1.01,2.01],equipmentIds:['TX'],out:true},{id:'S2',location:null,coordinates:null,equipmentIds:['TX'],out:true},{id:'S3',location:'Unlinked address',coordinates:[1,2],equipmentIds:[],out:true}];
const small=withServiceLocations(basicNodes,serviceRecords,3);
assert.deepEqual(small.find(node=>node.id==='TX').downstream,['S1','S2']);
assert.deepEqual(small.find(node=>node.id==='S1').point,[1.01,2.01]);
assert.equal(small.find(node=>node.id==='S2').point,null);
assert.equal(small.find(node=>node.id==='S2').label,'Service location unknown');
assert(!small.some(node=>node.id==='S3'));
assert.equal(basicNodes[0].downstream.length,0);
assert.equal(withServiceLocations(basicNodes,serviceRecords,64),basicNodes);
const smallPanel=networkPanel({substation:'Recorded',feeder:'F'}, {nodes:small,edges:[],defaultAssetId:'TX'}, {expanded:true});
assert(smallPanel.includes('1 Recorded Lane'));assert(smallPanel.includes('Service location unknown'));assert(!smallPanel.includes('data-network-branch'));
for(const template of scenarioTemplates){
 const item=get(template.id,'15:00'),content=crewMapContent(item),html=networkPanel(item,content,{expanded:true});
 assert.equal((html.match(/<details/g)||[]).length,1);
 assert(!content.nodes.some(node=>node.service));
 if(item.id==='tree'){assert(html.includes('INS-1001'));assert(html.includes('850 restored'));}
 if(item.id==='queued')assert(content.nodes.find(node=>node.id===content.defaultAssetId).detail.includes('not identified'));
 if(item.id==='fuses')for(const id of ['F-03-A','F-03-B','F-03-C']){assert(html.includes(`data-network-asset="${id}"`));assert(content.nodes.find(node=>node.id===id).suspected);}
 if(item.id==='partial'){assert(html.includes('320 restored'));assert(html.includes('100 out'));}
 if(item.id==='permanent'){assert(html.includes('118 restored'));assert(html.includes('permanent work outstanding'));}
}
console.log('Passed: all five outage trees, one disclosure only, service rows for small recorded groups and unknown geography retained.');
