import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {scenarioTemplates,snapshot,membersFor,equipmentFor} from '../dist/outage-model.js';
import {memberCard,matchingMembers} from '../dist/member-view.js';
for(const scenario of scenarioTemplates){
 const item=snapshot(scenario),records=membersFor(item),before=JSON.stringify(records);
 assert.equal(records.filter(m=>m.out).length,item.metersStillOut);
 assert.equal(records.filter(m=>m.restored).length,item.restoredCount);
 for(const m of records){assert(m.coordinates.every(Number.isFinite));assert(equipmentFor(item).some(a=>m.equipmentIds.includes(a.id)));}
 const member=records[0],html=memberCard(member,'dispatch',equipmentFor(item));
 assert(html.includes('Locate on map'));assert(!/Check meter|Not checked|No report recorded|confirmed publication|Simulated/i.test(html));
 assert.equal(matchingMembers(records,member.account).length,1);
 assert(matchingMembers(records,member.location).some(m=>m.id===member.id));
 assert(matchingMembers(records,member.name).some(m=>m.id===member.id));
 assert.equal(matchingMembers(records,'','out').length,item.metersStillOut);
 assert.equal(matchingMembers(records,'','restored').length,item.restoredCount);
 assert.equal(JSON.stringify(records),before);
}
const record={id:'existing',name:'Member',account:'Account',location:'Service address',coordinates:[35,-78],serviceStatus:'Out',out:true,uncertain:true,medical:true,meterEvidence:{text:'Existing AMI observation is inconclusive.',source:'AMI',at:'14:00'},latestReport:{text:'Still without service.',original:'We are still without service at this address.',source:'Member call',at:'14:05'},communicationException:{summary:'SMS delivery failed',detail:'Delivery failure recorded by SMS provider.'}};
assert.equal(matchingMembers([record],'','uncertain').length,1);
const html=memberCard(record,'dispatch');
assert(html.includes('Still without service.'));assert(html.includes('AMI'));assert(html.includes('SMS delivery failed'));assert(html.includes('Medical priority'));assert(!memberCard(record,'field').includes('Medical priority'));
assert.equal(record.serviceStatus,'Out');assert.equal(record.out,true);
for(const file of ['main','outage-model','member-view'])assert(!/checkFixture|meterChecks|data-check-meter/.test(readFileSync(`dist/${file}.js`,'utf8')));
console.log('Passed: compact cards, read-only connected evidence, authorized priority, service geography, filters and shared counts; meter actions removed.');

const samples=[
 {...record,id:'a',name:'Member 2',meterId:'MTR-2',medical:true,uncertain:false,latestReport:{text:'Still out',source:'Member call',at:'14:05'}},
 {...record,id:'b',name:'Member 10',meterId:'MTR-10',medical:false,uncertain:false,restored:true,out:false,serviceStatus:'Restored',latestReport:{text:'Service restored',source:'OMS',at:'14:30'},meterEvidence:null},
 {...record,id:'c',name:'Member 1',meterId:'MTR-1',medical:false,uncertain:true,latestReport:{text:'Unsure',source:'Member call',at:'13:00'},meterEvidence:null}
];
assert.deepEqual(matchingMembers(samples,'',{status:['out','restored'],source:['Member call']}).map(m=>m.id),['a']);
assert.equal(matchingMembers(samples,'',{status:['out','restored']}).length,2);
assert.equal(matchingMembers(samples,'',{medical:['priority']}).length,1);
assert.equal(matchingMembers(samples,'',{medical:['priority']},undefined,'field').length,3);
assert.equal(matchingMembers(samples,'MTR-10')[0].id,'b');
assert.deepEqual(matchingMembers(samples,'',{}, {key:'name',direction:'asc'}).map(m=>m.name),['Member 2','Member 1','Member 10']);
assert.deepEqual(matchingMembers(samples,'',{}, {key:'report',direction:'desc'}).map(m=>m.id),['a','b','c']);
const {memberCollection}=await import('../dist/member-view.js');
assert(memberCollection(samples,6,'dispatch',[],{memberQuery:'MTR-10'}).includes('members-large'));
assert(memberCollection(samples,5,'dispatch',[],{}).includes('members-small'));
const large=memberCollection(samples,6,'dispatch',[],{memberFilters:{status:['out'],source:['Member call']}});
assert(large.includes('<table>'));assert(large.includes('member-mobile-rows'));assert(!large.includes('<details'));assert(large.includes('1 matching member'));assert(large.includes('Clear all'));assert(large.includes('data-member-filter-remove'));
assert(!memberCollection(samples,6,'field',[],{}).includes('Filter Medical priority'));
console.log('Passed: multi-column AND/OR filters, meter search, numeric and report sorting, authorization, chips, and fixed layout thresholds.');

assert.deepEqual(matchingMembers(samples,'',{}, {key:'name',direction:'desc'}).map(m=>m.id),['a','b','c']);
assert.deepEqual(matchingMembers(samples,'',{}, {key:'name',direction:'asc'},'field').map(m=>m.id),['c','a','b']);
const simplified=memberCollection(samples,6,'dispatch',[],{});
assert.equal((simplified.match(/<th scope=/g)||[]).length,4);
assert(simplified.includes('member-name-priority'));assert(simplified.includes('member-inline-report'));assert(!simplified.includes('Sort by Last report'));
console.log('Passed: priority first in both sort directions for authorized roles, inline priority/report, four-column table.');

assert(!memberCollection(samples,6,'dispatch',[],{}).includes('member-match-count'));

const {memberCommunicationHistory}=await import('../dist/member-view.js');
const sentHistory=memberCommunicationHistory([{text:'Exact published message',status:'Sent',preparedAt:'14:00',confirmedAt:'14:05',audience:11,channel:'SMS'}]);
assert(sentHistory.includes('Exact published message'));assert(sentHistory.includes('Member message'));assert(!sentHistory.includes('SMS · 11 members'));assert(sentHistory.includes('2:05 PM'));assert(sentHistory.includes('data-bubble-copy="Exact published message"'));assert(!sentHistory.includes('data-update-rating'));assert(!sentHistory.includes('message-source-popover'));assert(!sentHistory.includes('message-details-trigger'));
const copiedHistory=memberCommunicationHistory([{text:'Not yet published',status:'Copied',preparedAt:'14:00',copiedAt:'14:03',audience:11}]);
assert(copiedHistory.includes('Recommended message'));assert(copiedHistory.includes('Publication not confirmed'));assert(!copiedHistory.includes('Sent to'));
const {outageProgress}=await import('../dist/outage-presentation.js');
const restoredOutage=snapshot(scenarioTemplates.find(s=>s.id==='tree'));
assert(outageProgress(restoredOutage).includes('All 850 members restored'));assert(!outageProgress(restoredOutage).includes('0 members out'));
assert(outageProgress(restoredOutage,{compact:true}).includes('All 850 restored'));
console.log('Passed: restored labels and exact grouped member communication text with confirmed versus copied status.');
