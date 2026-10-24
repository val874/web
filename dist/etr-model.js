// ETR provenance and usability are independent of operational stage and restoration outcome.
export const ETR_DISPLAY_TYPES = ['Estimated ETR','Crew-reported ETR','Revised ETR','ETR Pending','ETR Expired','Restored'];
export const ETR_SOURCES = ['historical','predictive','crew-reported'];
export const ETR_CONDITIONS = ['current','revised','pending','expired'];
const minute=time=>{const value=String(time).includes('T')?String(time).split('T')[1]:String(time);const [h,m]=value.slice(0,5).split(':').map(Number);return h*60+m;};
export const etrClockLabel=time=>{const n=minute(time);return `${Math.floor(n/60)%12||12}:${String(n%60).padStart(2,'0')} ${n>=720?'PM':'AM'}`;};
const at=(date,n)=>`${date}T${String(Math.floor(n/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}:00-05:00`;
export const duration=n=>{const value=Math.max(0,Math.ceil(n));return `${value>=60?Math.floor(value/60)+'h ':''}${value%60||value<60?value%60+'m':''}`.trim();};
export function normalizeEtrHistory(records,{date='2026-11-09',historicalAnchor,reopenedAt}={}){
 let previous=null;
 return records.map(record=>{
  const etrSource=record.etrSource || (record.basis==='confirmed'?'crew-reported':record.basis==='historical'?'historical':record.basis==='predicted'?'predictive':null);
  let from=null,to=null;
  if(/^\d{1,2}:\d{2}$/.test(record.value||''))from=to=minute(record.value);
  else if(etrSource==='historical' && (reopenedAt && minute(record.at)>=minute(reopenedAt)?record.estimatingRule?.anchor:historicalAnchor)){
   const anchor=reopenedAt && minute(record.at)>=minute(reopenedAt)?record.estimatingRule.anchor:historicalAnchor;
   const match=String(record.value).match(/^(\d+)(?:[–-](\d+))?\s*hr/);
   if(match){from=minute(anchor)+Number(match[1])*60;to=minute(anchor)+Number(match[2]||match[1])*60;}
  }
  const changed=previous?.estimateUntil && to!==null && previous.estimateUntil!==at(date,to);
  const revised=!!record.revised || (changed && etrSource==='crew-reported' && previous.etrSource==='crew-reported') || (!changed && previous?.revised && etrSource===previous.etrSource);
  const result={...record,etrSource,issuedAt:at(date,minute(record.at)),estimateFrom:from===null?null:at(date,from),estimateUntil:to===null?null:at(date,to),revised:!!revised,estimatingRule:etrSource==='historical'&&from!==null?'Supplied historical duration from initial report':null};
  previous=result;return result;
 });
}
export function deriveEtr({history=[],clock,restorationOutcome='Not restored',restoredAt=null,reopenedAt=null}){
 const current=history.filter(e=>!reopenedAt||minute(e.at)>=minute(reopenedAt)).at(-1);
 const restored=restorationOutcome==='Fully restored' && !!restoredAt;
 const earliest=current?.estimateFrom?minute(current.estimateFrom):null,latest=current?.estimateUntil?minute(current.estimateUntil):null;
 const now=minute(clock),remaining=latest===null?null:latest-now;
 const condition=latest===null?'pending':remaining<=0?'expired':current.revised?'revised':'current';
 const displayType=restored?'Restored':condition==='pending'?'ETR Pending':condition==='expired'?'ETR Expired':condition==='revised'?'Revised ETR':current.etrSource==='crew-reported'?'Crew-reported ETR':'Estimated ETR';
 const range=earliest!==null&&latest!==earliest;
 const label=restored?`Restored at ${etrClockLabel(restoredAt)}`:condition==='pending'?'ETR pending':condition==='expired'?`Overdue by ${Math.max(0,Math.ceil(-remaining))}m`:range?(earliest>now?`${duration(earliest-now)}–${duration(remaining)} remaining`:`Up to ${duration(remaining)} remaining`):`${duration(remaining)} remaining`;
 const sourceLabel=current?.etrSource==='crew-reported'?'Crew-reported':current?.etrSource==='historical'?'Historical estimate':current?.etrSource==='predictive'?'Predictive estimate':'';
 const detail=restored?'Actual restoration':condition==='pending'?'No reliable current estimate':`${current.revised?'Revised · ':''}${sourceLabel}`;
 return {source:current?.etrSource||null,condition,displayType,issuedAt:current?.issuedAt||null,estimatedRestorationAt:current?.estimateUntil||null,estimatedRestorationFrom:current?.estimateFrom||null,remainingMinutes:restored?null:remaining,revised:!!current?.revised,label,detail,restoredAt:restored?restoredAt:null,history};
}

// A revision changes the deadline, never the original start of this interruption.
export function deriveEtrTimeline({outageStart,clock,estimate}) {
 const date=estimate.estimatedRestorationAt?.slice(0,10)||'2026-11-09';
 const timestamp=value=>String(value).includes('T')?Date.parse(value):Date.parse(`${date}T${value}:00-05:00`);
 if(estimate.displayType==='Restored')return {visible:false,percent:100,label:estimate.label};
 if(!estimate.estimatedRestorationAt||!outageStart)return {visible:true,percent:null,label:'ETR pending; restoration timing is not established',pending:true};
 const start=timestamp(outageStart),end=timestamp(estimate.estimatedRestorationAt),now=timestamp(clock);
 if(!Number.isFinite(start+end+now)||end<=start)return {visible:true,percent:null,label:'ETR pending; restoration timing is not established',pending:true};
 const percent=Math.max(0,Math.min(100,100*(now-start)/(end-start)));
 return {visible:true,percent,pending:false,historical:estimate.source==='historical',expired:estimate.condition==='expired',label:`Elapsed time from ${etrClockLabel(outageStart)} to ${etrClockLabel(estimate.estimatedRestorationAt)} · ${estimate.label}`};
}
