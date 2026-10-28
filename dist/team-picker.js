import {escapeHtml} from './ui-utils.js?v=prototype-team-search254';
import {matchingAccounts,teamHasAccount} from './team-directory.js?v=prototype-team-search254';
const initials=name=>name.split(/\s+/).slice(0,2).map(part=>part[0]).join('').toUpperCase();
export function accountPickerResults(accounts,team,query=''){
 const matches=matchingAccounts(accounts,query);
 return matches.length?matches.map(account=>{
  const assigned=teamHasAccount(team,account);
  return `<label class="team-account-option${assigned?' is-assigned':''}"><input type="radio" name="account" value="${escapeHtml(account.id)}" ${assigned?'disabled':''}><span class="team-avatar" aria-hidden="true">${escapeHtml(initials(account.name))}</span><span class="team-account-identity"><strong>${escapeHtml(account.name)}</strong><span>${escapeHtml(account.email)}</span><small>${escapeHtml(account.role)}${account.crewName?' · '+escapeHtml(account.crewName):''}</small></span>${assigned?'<small class="team-account-assigned">On this outage</small>':''}</label>`;
 }).join(''):'<p class="team-picker-empty">No matching accounts.</p>';
}
export function createTeamPicker({document,accounts,getTeam,onAdd,onAdded}){
 let dialog=null,trigger=null;
 function close({restoreFocus=true}={}){
  if(!dialog)return;const current=dialog;dialog=null;
  if(current.open)current.close();current.remove();
  if(restoreFocus&&trigger?.isConnected)trigger.focus();trigger=null;
 }
 function open(item){
  close();trigger=document.activeElement;
  const team=getTeam(item),current=document.createElement('dialog');dialog=current;
  current.className='team-picker';current.setAttribute('aria-labelledby','team-picker-title');
  current.innerHTML=`<form class="team-picker-form"><header><h2 id="team-picker-title">Add person</h2><button type="button" data-picker-close aria-label="Close account search">×</button></header><label class="team-picker-search" for="team-account-search"><span class="sr-only">Search workspace accounts</span><input id="team-account-search" type="search" placeholder="Search by name or email…" autocomplete="off" autofocus></label><div class="team-picker-results" role="radiogroup" aria-label="Workspace accounts">${accountPickerResults(accounts,team)}</div><p class="team-picker-error" role="alert" hidden></p><footer><button type="button" data-picker-close>Cancel</button><button type="submit" class="team-picker-add" disabled>Add person</button></footer></form>`;
  const form=current.querySelector('form'),results=current.querySelector('.team-picker-results'),search=current.querySelector('input[type="search"]'),submit=current.querySelector('button[type="submit"]');
  search.addEventListener('input',()=>{results.innerHTML=accountPickerResults(accounts,getTeam(item),search.value);submit.disabled=true;current.querySelector('.team-picker-error').hidden=true;});
  const selectedId=()=>form.querySelector('input[name="account"]:checked')?.value;
  results.addEventListener('change',()=>{submit.disabled=!selectedId();});
  current.querySelectorAll('[data-picker-close]').forEach(button=>button.addEventListener('click',()=>close()));
  current.addEventListener('cancel',event=>{event.preventDefault();close();});
  current.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();close();}});
  current.addEventListener('click',event=>{if(event.target===current){const bounds=current.getBoundingClientRect();if(event.clientX<bounds.left||event.clientX>bounds.right||event.clientY<bounds.top||event.clientY>bounds.bottom)close();}});
  form.addEventListener('submit',event=>{
   event.preventDefault();const accountId=selectedId();
   if(!accounts.some(account=>account.id===accountId&&!teamHasAccount(getTeam(item),account)))return;
   if(onAdd(item,accountId)===false){const error=current.querySelector('.team-picker-error');error.textContent='Unable to save this person. Please try again.';error.hidden=false;return;}
   close();onAdded();
  });
  document.querySelector('#app').append(current);current.showModal();search.focus();
 }
 return {open,close};
}
