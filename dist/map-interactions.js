// Device selection updates the current panel; connections expand only on request.
export function openOutageMap(state,{preserveInspector=false}={}){
 if(!preserveInspector){state.assetSelection=null;state.memberSelection=null;}
 if(['outage-chat','workspace-chat'].includes(state.page)){
  state.chatContextTab='map';state.chatContextExpanded=false;state.workspaceContextVisible=true;
  if(state.page==='workspace-chat')state.workspaceArtifact='outage';
 }else state.page='outage-map';
}
export function closeOutageMap(state){
 if(state.assetSelection||state.memberSelection)closeMapInspector(state);
 if(['outage-chat','workspace-chat'].includes(state.page))state.chatContextTab='timeline';
 else state.page='detail';
}
export function selectMapEquipment(state,id){
 state.memberSelection=null;state.assetSelection=null;state.mapSelectedAsset=id;state.mapAssetInspected=true;openOutageMap(state,{preserveInspector:true});
}
export function inspectMapMember(state,id){
 state.assetSelection=null;state.memberSelection=id;state.mapNetworkExpanded=true;openOutageMap(state,{preserveInspector:true});
}
export function closeMapInspector(state){state.assetSelection=null;state.memberSelection=null;state.mapNetworkExpanded=false;}
