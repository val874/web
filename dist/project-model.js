// Projects group conversations; membership never changes their content/context.
export const projectIdForChat=(state,key)=>key.startsWith('workspace-')?state.workspaceChats[key.slice(10)]?.projectId||null:state.chatMeta?.[key]?.projectId||null;
export function assignChatProject(state,key,projectId){
 if(projectId&&!state.projects.some(project=>project.id===projectId))return false;
 if(key.startsWith('workspace-')){
  const chat=state.workspaceChats[key.slice(10)];if(!chat)return false;chat.projectId=projectId;
 }else if(key.startsWith('outage-')&&state.outageChats?.[key.slice(7)]?.length){
  ((state.chatMeta||={})[key]||={}).projectId=projectId;
 }else return false;
 return true;
}
