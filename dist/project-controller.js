import {assignChatProject,projectIdForChat} from './project-model.js?v=prototype-member-message252';
// A project is a browser-local conversation folder.
export function createProjectControls({state,activeProject,saveProjects,saveChats,render,toast,environment}){
 const {document}=environment;
 function move(key,id){
  const previous=projectIdForChat(state,key);
  if(!assignChatProject(state,key,id))return;
  if(!saveChats()){assignChatProject(state,key,previous);toast('Unable to move this conversation in this browser.');return;}
  render();
 }
 function click(target){
  const data=target.dataset,project=activeProject();
  if(data.openProject){if(state.projects.some(item=>item.id===data.openProject)){state.activeProjectId=data.openProject;state.page='project';state.mobileNav=false;render();}}
  else if(data.projectRemoveChat){if(project&&projectIdForChat(state,data.projectRemoveChat)===project.id)move(data.projectRemoveChat,null);}
  else if(data.action==='create-project'){state.createProjectOpen=true;render();document.querySelector('#project-name')?.focus();}
  else if(data.action==='cancel-project'){state.createProjectOpen=false;render();}
  else if(data.action==='project-chat'){if(project){state.page='new-chat';render();document.querySelector('#message-input')?.focus();}}
  else return false;
  return true;
 }
 function submit(event){
  if(event.target.id==='project-add-conversation'){
   event.preventDefault();const project=activeProject();if(project)move(event.target.elements.chatKey.value,project.id);return true;
  }
  if(event.target.id!=='project-create-form')return false;
  event.preventDefault();const name=event.target.elements.name.value.trim().replace(/\s+/g,' ').slice(0,80);
  if(name){
   const project={id:`project-${Date.now()}-${Math.random().toString(36).slice(2,7)}`,name,createdAt:Date.now()};
   state.projects.unshift(project);state.activeProjectId=project.id;
   if(!saveProjects()){state.projects.shift();state.activeProjectId=null;toast('Unable to save this project in this browser.');}
   else{state.createProjectOpen=false;state.page='project';render();}
  }return true;
 }
 return {click,submit};
}
