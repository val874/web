// Calendar interactions update only the popover until a date/range is committed.
export function createCalendarControls({state,setRange,shiftMonth,shiftDate,rangeCalendar,document,isMobile}) {
 function refresh(){
  const active=document.activeElement,id=active?.id,data=active?.dataset||{};
  for(const mobile of [false,true]){
   const slot=document.getElementById(mobile?'mobile-range-calendar':'home-range-calendar');
   if(slot)slot.innerHTML=mobile===isMobile()?rangeCalendar():'';
  }
  for(const trigger of document.querySelectorAll('[data-action="calendar-toggle"]'))trigger.setAttribute('aria-expanded',String(state.calendarOpen));
  if(id)document.getElementById(id)?.focus({preventScroll:true});
  else for(const key of ['calendarShift','calendarMode','calendarDate'])if(data[key]){
   [...document.querySelectorAll('.range-popover button')].find(button=>button.dataset[key]===data[key])?.focus({preventScroll:true});break;
  }
 }
 function close(){state.calendarOpen=false;state.calendarStart=null;refresh();}
 function outside(target){if(state.calendarOpen&&!target.closest('.range-picker-wrap')&&!target.closest('[data-date-offset]'))close();}
 function click(target){
  const data=target.dataset;
  if(data.action==='calendar-toggle'){
   state.calendarOpen=!state.calendarOpen;state.calendarStart=null;state.calendarMode=state.rangeStart===state.day?'day':'range';state.calendarMonth=state.rangeStart.slice(0,7);refresh();
  }else if(data.calendarShift){state.calendarMonth=shiftMonth(state.calendarMonth,Number(data.calendarShift));refresh();}
  else if(data.calendarMode){state.calendarMode=data.calendarMode;state.calendarStart=null;refresh();}
  else if(data.calendarDate){
   const date=data.calendarDate,start=state.calendarStart;
   if(state.calendarMode==='day')setRange(date,date);
   else if(!start){state.calendarStart=date;refresh();}
   else setRange(date<start?date:start,date<start?start:date);
  }else if(data.dateOffset){const offset=Number(data.dateOffset);setRange(shiftDate(state.rangeStart,offset),shiftDate(state.day,offset));}
  else return false;
  return true;
 }
 function change(input){
  if(!['calendar-month-select','calendar-year-select'].includes(input.id))return false;
  state.calendarMonth=input.id==='calendar-month-select'?`${state.calendarMonth.slice(0,4)}-${input.value}`:`${input.value}-${state.calendarMonth.slice(5)}`;
  refresh();return true;
 }
 function keydown(event){
  if(event.key!=='Escape'||!state.calendarOpen)return false;
  close();document.querySelector(isMobile()?'.mobile-date-picker .home-date-trigger':'.home-date-picker .home-date-trigger')?.focus();return true;
 }
 return {click,change,keydown,outside};
}
