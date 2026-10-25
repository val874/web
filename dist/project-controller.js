// Project actions keep the existing browser-local storage and record formats.
export function createProjectControls({state,activeProject,projectChartCatalog,saveProjects,render,toast,environment}){
 const {document,FileReader}=environment;
 const save=()=>{saveProjects();render();};
 function click(target){
  const data=target.dataset,project=activeProject();
  if(data.openProject){if(state.projects.some(item=>item.id===data.openProject)){state.activeProjectId=data.openProject;state.page='project';state.mobileNav=false;render();}}
  else if(data.addChart){if(project&&projectChartCatalog.some(chart=>chart.id===data.addChart)&&!(project.charts||[]).includes(data.addChart)){(project.charts||=[]).push(data.addChart);save();}}
  else if(data.removeChart||data.removeFile){if(project){const key=data.removeChart?'charts':'files';project[key]=(project[key]||[]).filter(item=>data.removeChart?item!==data.removeChart:item.id!==data.removeFile);save();}}
  else if(data.action==='create-project'){state.createProjectOpen=true;render();document.querySelector('#project-name')?.focus();}
  else if(data.action==='cancel-project'){state.createProjectOpen=false;render();}
  else if(data.action==='project-chat'){if(project){state.page='new-chat';render();document.querySelector('#message-input')?.focus();}}
  else if(['project-upload-chart','project-upload-file'].includes(data.action)){
   const input=document.querySelector('#project-file-input');
   if(input){input.dataset.kind=data.action==='project-upload-chart'?'chart':'file';input.accept=input.dataset.kind==='chart'?'.svg,.png,.jpg,.jpeg,.webp,.csv,image/*,text/csv':'.pdf,.txt,.md,.csv,.svg,.png,.jpg,.jpeg,.webp,application/pdf,text/plain,text/markdown,text/csv,image/*';input.click();}
  }else return false;
  return true;
 }
 function submit(event){
  if(event.target.id!=='project-create-form')return false;
  event.preventDefault();const name=event.target.elements.name.value.trim().replace(/\s+/g,' ').slice(0,80);
  if(name){
   const project={id:`project-${Date.now()}-${Math.random().toString(36).slice(2,7)}`,name,charts:[],files:[],reports:[],createdAt:Date.now()};
   state.projects.unshift(project);state.activeProjectId=project.id;
   if(!saveProjects()){state.projects.shift();state.activeProjectId=null;toast('Unable to save this project in this browser.');}
   else{state.createProjectOpen=false;state.page='project';render();}
  }return true;
 }
 function change(input){
  if(input.id!=='project-file-input')return false;
  const file=input.files?.[0],project=activeProject(),kind=input.dataset.kind==='chart'?'chart':'file';
  if(!file||!project)return true;
  if(file.size>750_000){toast('Choose a file under 750 KB for this browser-local prototype.');return true;}
  if((project.files||[]).length>=12){toast('This prototype holds up to 12 files per project.');return true;}
  const reader=new FileReader();
  reader.onload=()=>{
   if((project.files||[]).length>=12){toast('This prototype holds up to 12 files per project.');return;}
   const item={id:`file-${Date.now()}-${Math.random().toString(36).slice(2,7)}`,name:file.name.slice(0,120),type:file.type||'application/octet-stream',size:file.size,data:String(reader.result),kind};
   (project.files||=[]).push(item);
   if(!saveProjects()){project.files.pop();toast('Browser storage is full. Remove a file and try again.');return;}
   if(state.page==='project'&&activeProject()===project)render();
  };
  reader.onerror=()=>toast('This file could not be read.');reader.readAsDataURL(file);return true;
 }
 return {click,submit,change};
}
