import assert from 'node:assert/strict';
import {scenarioTemplates,snapshot,eventsFor,communicationsFor,equipmentFor,membersFor,teamSnapshot,lifecycles,OUTAGE_STAGES,AWAITING_REASONS,DEFAULT_CLOCK,CLOCK_CHOICES} from '../dist/outage-model.js';
const current=id=>snapshot(scenarioTemplates.find(s=>s.id===id));
assert.equal(DEFAULT_CLOCK,'15:00');assert.equal(OUTAGE_STAGES.length,6);assert.deepEqual(AWAITING_REASONS,['crew','materials','access']);assert.equal(scenarioTemplates.length,5);
const tree=current('tree');assert.equal(tree.workflow,'restored');assert.equal(tree.restoredCount,850);assert.equal(tree.metersStillOut,0);assert.equal(tree.restoredAt,'10:37');
assert.equal(tree.etrHistory.find(e=>e.at==='09:30').value,'10:40');
assert.equal(eventsFor(tree).find(e=>e.time==='09:30').original,"Insulator's broken on pole 1840-31-0008. Need the replacement off Truck 357.");
const queued=current('queued');assert.equal(queued.workflow,'awaiting');assert.equal(queued.etrType,'historical');assert.equal(queued.metersStillOut,64);assert.equal(communicationsFor(queued)[0].status,'Ready');assert.equal(communicationsFor(queued)[0].confirmedAt,null);assert.match(teamSnapshot(queued).crews[0].activity,/queued/);assert(!equipmentFor(queued).some(a=>a.condition));
const fuses=current('fuses');assert.equal(fuses.meters,300);assert.equal(fuses.metersStillOut,11);assert.equal(fuses.restoredCount,0);assert.equal(fuses.scopeRemoved,289);assert.equal(membersFor(fuses).filter(m=>m.out).length,11);assert.equal(membersFor(fuses).filter(m=>m.excluded).length,289);assert.equal(membersFor(fuses).filter(m=>m.communication).length,11);assert.equal(equipmentFor(fuses).filter(a=>a.suspected).length,3);
const partial=current('partial');assert.equal(partial.workflow,'repairing');assert.equal(partial.restoredCount,320);assert.equal(partial.metersStillOut,100);assert.equal(partial.etr,'16:15');assert.equal(membersFor(partial).filter(m=>m.out).length,100);assert.equal(membersFor(partial).filter(m=>m.communication).length,100);assert.equal(teamSnapshot(partial).crews.length,2);
const permanent=current('permanent');assert.equal(permanent.workflow,'restored');assert.equal(permanent.metersStillOut,0);assert.match(permanent.followUp,/Open/);assert(equipmentFor(permanent).find(a=>a.id==='P-1108').followUp);
for(const template of scenarioTemplates)for(const time of CLOCK_CHOICES){const item=snapshot(template,time);assert(OUTAGE_STAGES.includes(item.workflow));const assets=equipmentFor(item),ids=new Set(assets.map(a=>a.id));const events=eventsFor(item);
 assert.equal(item.metersStillOut+item.restoredCount+item.scopeRemoved,item.meters);
 assert.equal(new Set(events.map(e=>e.id)).size,events.length);
 for(const a of assets)for(const id of [...a.upstream,...a.downstream])assert(ids.has(id),id);
 for(const e of events){assert(e.source.recordId);for(const id of e.equipmentIds)assert(ids.has(id),id);}
 for(let i=1;i<events.length;i++)assert(events[i-1].time<=events[i].time);
}
console.log('Passed: five scenarios, scope vs restoration, queued crews, communications, topology, ETR history, and follow-up work.');
