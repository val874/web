// Read-only projection: source events stay chronological and intact; the UI groups message milestones.
import { minutes } from './outage-model.js?v=onboarding-weather-reveal232';
export const EVENT_CATEGORIES = {system:'System',field:'Crew report',analysis:'Accio analysis',correction:'Operational change',operational:'Operational change',communication:'Member communication'};
export const concise = value => (String(value||'').match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g)||[]).slice(0,2).map(s=>s.trim()).join(' ');
export function attribution(event,scenario){
 const text=`${event.title} ${event.description} ${event.source?.system||''}`;
 const crew=text.match(/\bCrew \d+\b/i)?.[0];
 if(event.category==='communication')return event.communicationStatus==='Sent'?'Publication confirmation':'Member communications';
 if(event.category==='correction')return 'Operational review';
 if(event.category==='analysis')return /dispatch|member.call|meter.*review/i.test(text)?'Dispatch':'Accio analysis';
 if(event.category==='field')return crew || (scenario?.additionalCrews?.length?'Field crews':scenario?.crew?.name==='Line crew'?'Field crew':scenario?.crew?.name||'Field crew');
 if(/assigned|assignment/i.test(text))return 'Dispatch';
 if(/SCADA/i.test(text))return /AMI|meter/i.test(text)?'SCADA · AMI':'SCADA';
 if(/AMI|meter reports/i.test(text))return 'AMI';
 if(/OMS/i.test(text))return 'OMS';
 if(event.category==='operational')return crew||(/restor/i.test(event.title)?'Restoration record':/ETR|estimate/i.test(text)?scenario?.crew?.name||'Field crew':'Field operations');
 return 'Outage monitoring';
}
export function projectTimeline(item,events,communications,scenario){
 const groups=new Map(),updates=[];
 for(const event of events){
  if(event.category==='communication'&&event.communicationId){
   if(!groups.has(event.communicationId))groups.set(event.communicationId,[]);
   groups.get(event.communicationId).push(event);
  }else{
   const changes=[...(event.changes||[])];
   const estimate=item.etrHistory?.find(e=>e.at===event.time&&e.etrSource==='crew-reported');
   if(estimate&&!changes.some(([key])=>/ETR/i.test(key))){const index=item.etrHistory.indexOf(estimate);const previous=item.etrHistory[index-1];changes.push([estimate.revised?'ETR revised':previous?.value===estimate.value?'ETR confirmed':'ETR updated','',estimate.value]);}
   const actor=event.actor||{name:attribution(event,scenario),role:event.category==='analysis'?'Analysis':'',kind:event.category==='analysis'?'accio':'system'};
   updates.push({...event,actor,changes,categoryLabel:EVENT_CATEGORIES[event.category]||'Operational change',attribution:attribution(event,scenario),explanation:concise(event.message||event.description),canCorrect:event.category==='analysis'&&actor.kind==='accio'});
  }
 }
 for(const [id,milestones] of groups){
  const candidates=communications.filter(c=>c.id===id&&(!item.asOf||!c.preparedAt||minutes(c.preparedAt)<=minutes(item.asOf)));
  const record=candidates.find(c=>c.status==='Sent'&&c.confirmedAt&&(!item.asOf||minutes(c.confirmedAt)<=minutes(item.asOf)))||candidates.at(-1)||{};
  const prepared=milestones.find(e=>e.communicationStatus==='Ready'||e.communicationStatus==='Draft');
  const copied=milestones.filter(e=>e.communicationStatus==='Copied').at(-1);
  const sent=milestones.find(e=>e.communicationStatus==='Sent');
  const confirmedAt=sent?.time || (record.status==='Sent'&&record.confirmedAt&&(!item.asOf||minutes(record.confirmedAt)<=minutes(item.asOf))?record.confirmedAt:null);
  const copiedAt=copied?.time || (record.copiedAt&&(!item.asOf||minutes(record.copiedAt)<=minutes(item.asOf))?record.copiedAt:null);
  const status=confirmedAt?'Sent':copiedAt?'Copied':record.status==='Draft'?'Draft':'Ready';
  const representative=sent||copied||prepared||milestones.at(-1);
  const preparedAt=prepared?.time||record.readyAt||record.preparedAt||representative.time;
  const relatedId=record.relatedEventId||milestones.find(e=>e.relatedEventId)?.relatedEventId;
  const related=events.find(e=>e.id===relatedId);
  const body=record.text||milestones.find(e=>e.original)?.original||prepared?.description||'';
  updates.push({...representative,time:confirmedAt||copiedAt||preparedAt,
   category:'communication',categoryLabel:'Member communication',attribution:confirmedAt?'Publication confirmation':'Member communications',
   title:status==='Sent'?'Member update sent':status==='Copied'?'Member update copied':status==='Draft'?'Member update draft':'Member update ready',
   explanation:status==='Sent'?`An ${record.channel||'SMS'} update was confirmed sent to ${record.audience||0} members.`:status==='Copied'?'The message was copied. Publication has not been confirmed.':`An ${record.channel||'SMS'} update is ready for ${record.audience||0} members; publication has not been confirmed.`,
   actor:{kind:confirmedAt||copiedAt?'communication':'accio',name:confirmedAt||copiedAt?'Member update':'Accio',role:confirmedAt||copiedAt?'':'Message draft'},
   communication:{...record,id,text:body,status,preparedAt,copiedAt,confirmedAt,related},milestones,canCorrect:false,changes:[]});
 }
 return updates.sort((a,b)=>minutes(a.time)-minutes(b.time));
}
