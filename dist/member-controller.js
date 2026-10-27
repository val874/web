import {canViewMedical} from './member-view.js?v=prototype-member-message252';

// The router owns state/listeners. Member controls share one page-reset path.
export function createMemberControls({state,render,document}) {
 const focus=selector=>document.querySelector(selector)?.focus();
 const update=patch=>{Object.assign(state,patch);state.memberPage=0;render();};
 function click(target){
  const data=target.dataset;
  if(data.memberFilterOpen){state.memberFilterOpen=state.memberFilterOpen===data.memberFilterOpen?null:data.memberFilterOpen;render();focus('#member-filter-popover input');}
  else if(target.hasAttribute('data-member-filter-close')){state.memberFilterOpen=null;render();}
  else if(target.hasAttribute('data-member-clear'))update({memberFilters:{},memberQuery:'',memberFilterOpen:null});
  else if(data.memberFilterRemove){const key=data.memberFilterRemove;update({memberFilters:{...state.memberFilters,[key]:(state.memberFilters?.[key]||[]).filter(value=>value!==data.filterValue)}});}
  else if(data.memberSort||target.hasAttribute('data-member-sort-direction')){
   const current=state.memberSort||{key:'name',direction:'asc'},key=data.memberSort||current.key;
   update({memberSort:{key,direction:current.key===key&&current.direction==='asc'?'desc':'asc'}});
  }else if(data.memberPage!==undefined){state.memberPage=Math.max(0,Number(data.memberPage));render();}
  else return false;
  return true;
 }
 function change(input){
  if(input.matches('[data-member-filter]')){
   const key=input.dataset.memberFilter,value=input.value;
   if(key==='medical'&&!canViewMedical(state.role))return true;
   const values=new Set(state.memberFilters?.[key]||[]);
   input.checked?values.add(value):values.delete(value);
   update({memberFilters:{...state.memberFilters,[key]:[...values]}});
   [...document.querySelectorAll('[data-member-filter]')].find(element=>element.dataset.memberFilter===key&&element.value===value)?.focus();
  }else if(input.matches('[data-member-sort-select]'))update({memberSort:{key:input.value,direction:state.memberSort?.direction||'asc'}});
  else return false;
  return true;
 }
 function input(target){
  if(!target.matches('[data-enriched-member-search]'))return false;
  const start=target.selectionStart,end=target.selectionEnd;
  update({memberQuery:target.value});const input=document.querySelector('[data-enriched-member-search]');input?.focus();if(typeof start==='number')input?.setSelectionRange(start,end);return true;
 }
 function keydown(event){
  if(event.key!=='Escape'||!state.memberFilterOpen)return false;
  state.memberFilterOpen=null;render();return true;
 }
 return {click,change,input,keydown};
}
