import { normalizeEtrHistory, deriveEtr } from './etr-model.js?v=onboarding-weather-reveal232';
import { scenarios } from './scenarios/november9.js?v=onboarding-weather-reveal232';

// Accepted synthetic records shared by every view. Scope reductions are not restorations.
export const MODEL_VERSION = 3;
export const OUTAGE_STAGES = ['reported','awaiting','en_route','investigating','repairing','restored'];
export const AWAITING_REASONS = ['crew','materials','access'];
export const DEFAULT_CLOCK = '15:00';
export const SCENARIO_DATE = '2026-11-09';
export const minutes = time => { const value=String(time).includes('T')?String(time).split('T')[1]:String(time); const [h,m]=value.slice(0,5).split(':').map(Number);return h*60+m; };
export const stamp = time => `${SCENARIO_DATE}T${time}:00-05:00`;
export const displayTime = time => {const n=minutes(time);return `${Math.floor(n/60)%12||12}:${String(n%60).padStart(2,'0')} ${n>=720?'PM':'AM'}`;};
const source=(system,id,time,verification='Synthetic accepted record')=>({system,recordId:id,occurredAt:stamp(time),receivedAt:stamp(time),verification});
export const lifecycles=Object.fromEntries(scenarios.map(s=>[s.id,s]));
export const scenarioTemplates=scenarios.map(s=>({id:s.id,title:s.title,meters:s.originalMembers,workflow:'reported',etr:'Unknown',etrType:'unavailable',phases:[['Investigation',35],['Repair',50],['Checks',15]],current:0}));
export const lifecycleEvents=Object.fromEntries(scenarios.map(s=>[s.id,s.events.map(e=>({...e,outageId:s.id,occurredAt:stamp(e.time),receivedAt:stamp(e.time),source:source(e.sourceSystem,e.id,e.time),...(e.communicationStatus==='Sent'?{original:s.communication.text}:{})}))]));
export const CLOCK_CHOICES=[...new Set([...scenarios.flatMap(s=>s.events.map(e=>e.time)),DEFAULT_CLOCK])].sort();

export function snapshot(template,clock=DEFAULT_CLOCK) {
 const s=lifecycles[template.id];
 if(!s)return {...template,asOf:clock,detected:true,metersStillOut:template.metersStillOut??template.meters,restoredCount:template.restoredCount||0,canonicalSummary:template.canonicalSummary};
 let current={restoredCount:0,scopeRemoved:0};let summaryAt=s.detectedAt;let reopenedAt=null;
 for(const patch of s.snapshots)if(minutes(patch.at)<=minutes(clock)){if(patch.reopened===true&&current.restoredAt){reopenedAt=patch.at;current={...current,previousRestoredAt:current.restoredAt,restoredAt:null,restoredCount:0,etr:'Unknown',etrType:'unavailable',previousEtr:null};}current={...current,...patch};if(patch.summary)summaryAt=patch.at;}
 const detected=minutes(clock)>=minutes(s.detectedAt);
 if(current.stage&&!OUTAGE_STAGES.includes(current.stage))throw new Error(`Unsupported outage stage: ${current.stage}`);
 const restored=current.stage==='restored',out=s.originalMembers-current.scopeRemoved-current.restoredCount;
 const records=(lifecycleEvents[s.id]||[]).filter(e=>minutes(e.time)<=minutes(clock));
 const etrHistory=s.snapshots.filter(p=>p.etr&&minutes(p.at)<=minutes(clock)).map(p=>({at:p.at,value:p.etr,basis:p.etrType,etrSource:p.etrSource,revised:p.etrCondition==='revised',estimatingRule:p.estimatingRule,source:source(p.etrType==='confirmed'?'Crew field report':p.etrType==='historical'?'Historical planning reference':'Operational assessment',`${s.officialId}-ETR-${p.at}`,p.at)}));
 const restorationOutcome=restored?'Fully restored':current.restoredCount?'Partially restored':'Not restored';
 const estimateHistory=normalizeEtrHistory(etrHistory,{date:SCENARIO_DATE,historicalAnchor:s.detectedAt,reopenedAt});
 const restorationEstimate=deriveEtr({history:estimateHistory,clock,restorationOutcome,restoredAt:current.restoredAt,reopenedAt});
 const deadline=restorationEstimate.estimatedRestorationAt?minutes(restorationEstimate.estimatedRestorationAt):null;
 const expired=!restored&&restorationEstimate.condition==='expired';
 const last=records.at(-1);
 return {...template,...current,title:s.nameHistory?.filter(entry=>minutes(entry.at)<=minutes(clock)).at(-1)?.name || s.title,officialId:s.officialId,asOf:clock,outageStartedAt:stamp(s.detectedAt),summaryAt,detected,workflow:current.stage||'reported',restored,reopened:!!reopenedAt&&!restored,
  status:current.headline||last?.title||'Outage not yet detected',mobileStatus:current.headline||last?.title||'Outage not yet detected',
  canonicalSummary:current.summary||last?.description||'No accepted observations at this time.',
  meters:s.originalMembers,metersStillOut:out,restoredCount:current.restoredCount,scopeRemoved:current.scopeRemoved,initiallyPredicted:s.id==='fuses',
  confirmedScope:s.originalMembers-current.scopeRemoved,restoration:restorationOutcome,restorationOutcome,restorationEstimate,etrSource:restorationEstimate.source,etrCondition:restorationEstimate.condition,reopenedAt,awaitingReason:current.stage==='awaiting'&&AWAITING_REASONS.includes(current.awaitingReason)?current.awaitingReason:null,awaitingDetail:current.stage==='awaiting'?current.awaitingDetail||null:null,
  feeder:s.feeder,substation:s.substation,location:s.location,coordinates:s.coordinates,activity:current.activity||last?.title,
  etr:current.etr||'Unknown',etrType:current.etrType||'unavailable',etrHistory:estimateHistory,etrUpdatedAt:etrHistory.at(-1)?.at,etrExpired:expired,
  officialStatus:restored?(current.followUp?'Restored; permanent repair follow-up open':'Restored'):'Active',
  phases:[['Investigation',35,false,!deadline],['Repair',50,false,!deadline],['Checks',15,false,!deadline]],
  current:restored?100:deadline?Math.max(0,Math.min(100,100*(minutes(clock)-minutes(s.detectedAt))/(deadline-minutes(s.detectedAt)))):15,
  progressLabel:restored?`All ${s.originalMembers} members restored`:restorationEstimate.source==='historical'&&deadline?`Elapsed time within historical ${current.etr} range`:deadline?`Elapsed time against ${displayTime(restorationEstimate.estimatedRestorationAt)} estimate`:'Restoration time pending; no precise countdown',
  source:source('Synthetic accepted snapshot',s.officialId,clock)};
}
export function eventsFor(item,clock=item.asOf||DEFAULT_CLOCK){return (lifecycleEvents[item.id]||[]).filter(e=>minutes(e.time)<=minutes(clock));}
export function communicationsFor(item,clock=item.asOf||DEFAULT_CLOCK){
 const c=lifecycles[item.id]?.communication;if(!c||minutes(clock)<minutes(c.readyAt))return [];
 const sent=!!c.sentAt&&minutes(clock)>=minutes(c.sentAt);
 return [{...c,status:sent?'Sent':'Ready',preparedAt:c.readyAt,confirmedAt:sent?c.sentAt:null,confirmation:sent?source('Simulated external publication confirmation',`PUB-${item.officialId}`,c.sentAt):null}];
}
export function equipmentFor(item){
 const s=lifecycles[item.id];if(!s)return [];
 return s.topology.map(a=>{const confirmed=a.confirmedAt&&minutes(item.asOf)>=minutes(a.confirmedAt);const restored=item.restored||a.restoredAt&&minutes(item.asOf)>=minutes(a.restoredAt);
 const suspected=!!a.suspected&&(!a.suspectedAt||minutes(item.asOf)>=minutes(a.suspectedAt));
 return {...a,suspected,feeder:s.feeder,substation:s.substation,
  verification:confirmed?'Crew-confirmed damage':suspected?'Suspected · fault not confirmed':'Connected equipment · no damage established',
  condition:confirmed?`${a.damage}${restored?item.followUp?' · temporary repair; permanent work outstanding':' · repaired':''}`:null,
  serviceState:restored?'Restoration recorded':suspected?'Investigation area · not a confirmed fault':'Within affected network',
  followUp:item.followUpAsset===a.id?item.followUp:null,
  evidence:eventsFor(item).filter(e=>e.equipmentIds.includes(a.id)).map(e=>`${displayTime(e.time)} · ${e.description}`).join(' '),source:source('Synthetic equipment record',`${s.officialId}-${a.id}`,a.confirmedAt||s.detectedAt)};});
}
export function membersFor(item){
 const s=lifecycles[item.id];if(!s)return [];
 return Array.from({length:item.meters},(_,i)=>{
  const excluded=item.scopeRemoved>0&&i>=item.confirmedScope,restored=i<item.restoredCount,out=!excluded&&!restored;
  const communication=communicationsFor(item).find(c=>c.status==='Sent'&&(s.id==='partial'?out:s.id==='fuses'?!excluded:true));
  const group=s.id==='partial'?(i<320?'Northern lateral L-09-N':'Southern lateral L-09-S'):s.id==='fuses'?'Phase '+['A','B','C'][i%3]+' branch':s.location;
  const connected=s.id==='partial'?(i<320?'L-09-N':'L-09-S'):s.id==='fuses'?['F-03-A','F-03-B','F-03-C'][i%3]:s.id==='tree'?'L-05-19':s.id==='permanent'?'T-1108':'L-07-04';
  const asset=s.topology.find(a=>a.id===connected);
  // Fictional service geography belongs to the sample records, never to fault/crew positioning.
  const angle=i*2.3999632297,radius=.00035+Math.sqrt(i+1)*.00007;
  const coordinates=[s.coordinates[0]+(asset?.offset[0]||0)+Math.sin(angle)*radius,s.coordinates[1]+(asset?.offset[1]||0)+Math.cos(angle)*radius];
  const connectedRecord=s.memberRecords?.[i]||{};
  return {id:`${s.officialId}-M-${i+1}`,account:`DEMO-${s.officialId}-${String(i+1).padStart(4,'0')}`,name:`Member ${String(i+1).padStart(3,'0')}`,location:`${i+1} Example service location · ${group}`,medical:false,reported:false,excluded,restored,out,group,
   serviceStatus:excluded?'Outside confirmed outage scope · not restored':restored?'Restored':'Still out',communication,
   coordinates,equipmentIds:asset?[asset.id]:[],...connectedRecord};
 });
}
export function teamSnapshot(item){
 const s=lifecycles[item.id];if(!s)return null;
 const assigned=minutes(item.asOf)>=minutes(s.assignedAt);
 return {crews:assigned?[{...s.crew,activity:item.activity||s.crew.activity,stage:item.workflow},...(s.additionalCrews||[])]:[],dispatch:{name:s.dispatcher,update:'Associated with outage'},additionalPeople:s.additionalPeople};
}
