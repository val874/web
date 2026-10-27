import assert from 'node:assert/strict';
import {createMapLibraryLoader} from '../dist/map-library.js';
const added=[],window={};const document={createElement:tag=>({tag,remove(){this.removed=true;}}),head:{append:element=>added.push(element)}};
const loader=createMapLibraryLoader({document,window});assert.equal(added.length,0);const first=loader.load(),second=loader.load();assert.equal(first,second);assert.equal(added.length,2);window.L={version:'1.9.4'};added.forEach(element=>element.onload());assert.equal(await first,window.L);assert.equal(loader.ready,true);await loader.load();assert.equal(added.length,2);
const failed=[];const retry=createMapLibraryLoader({document:{createElement:tag=>({tag,remove(){}}),head:{append:element=>failed.push(element)}},window:{}});const rejection=retry.load();failed[0].onerror();await assert.rejects(rejection);assert.equal(retry.ready,false);const attempt=retry.load();assert.equal(failed.length,4);failed[2].onerror();await assert.rejects(attempt);
console.log('Passed: map provider is lazy, deduplicates concurrent loads, and permits retry after failure.');
