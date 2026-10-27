import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mapSymbol,MAP_SYMBOL_TYPES} from '../dist/map-symbols.js';
import {utilitySymbol} from '../dist/network-view.js';
import {snapshot,scenarioTemplates} from '../dist/outage-model.js';
import {crewMapContent} from '../dist/map-content.js';
for(const template of scenarioTemplates){
 const content=crewMapContent(snapshot(template,'15:00'));
 for(const node of content.nodes){
  assert.ok(MAP_SYMBOL_TYPES.includes(node.type),`Unmapped scenario equipment: ${node.type}`);
  assert.equal(utilitySymbol(node.type),mapSymbol(node.type));
 }
}
for(const type of MAP_SYMBOL_TYPES){
 const svg=mapSymbol(type);
 assert.equal((svg.match(/<svg\b/g)||[]).length,1);
 assert.ok(svg.includes('aria-hidden="true"'));assert.ok(svg.includes('focusable="false"'));
 assert.ok(!/\b(?:style|href|onload)=/.test(svg));
}
assert.notEqual(mapSymbol('Fuse'),mapSymbol('Transformer'));
assert.notEqual(mapSymbol('Substation'),mapSymbol('Recloser'));
assert.notEqual(mapSymbol('Crew'),mapSymbol('Truck'));
assert.notEqual(mapSymbol('Crew'),mapSymbol('Service location'));
const workspace=readFileSync('dist/map-workspace.js','utf8');
assert.ok(!workspace.includes('L.circleMarker'));assert.ok(!workspace.includes('▰'));assert.ok(!workspace.includes('⌂'));
assert.ok(workspace.includes('marker.setOpacity('));
assert.ok(readFileSync('dist/assets/PHOSPHOR-LICENSE.txt','utf8').includes('MIT'));
assert.ok(readFileSync('dist/assets/ELECTRONIC-SYMBOLS-LICENSE.txt','utf8').includes('Chris Pikul'));
console.log('Passed: all five scenario equipment types share map/tree icons, distinct operational roles, safe SVG, retained time-slider marker updates and license notices.');
