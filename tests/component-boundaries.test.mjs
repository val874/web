import assert from 'node:assert/strict';
import {readdirSync,readFileSync} from 'node:fs';
for(const file of readdirSync('dist').filter(name=>name.endsWith('.js'))){
 const source=readFileSync('dist/'+file,'utf8');
 assert.ok(!/\bstyle\s*=\s*["']/.test(source),file+' must not emit inline CSS');
 assert.ok(!/<style\b/.test(source),file+' must not inject style tags');
 if(file!=='runtime-layout.js')assert.ok(!/\.style\./.test(source),file+' must use the owned layout controller');
 if(file!=='main.js')assert.ok(!/from ['"]\.\/main\.js/.test(source),file+' must not depend on the app entry point');
 if(file!=='browser-storage.js')assert.ok(!/\b(?:localStorage|sessionStorage)\.(?:getItem|setItem)/.test(source),file+' must use the storage adapter');
}
console.log('Passed: component modules have no custom inline CSS, direct style mutation, entry-point imports or direct storage writes.');

for(const file of ['dist/index.html',...readdirSync('dist/assets').filter(name=>name.endsWith('.svg')).map(name=>'dist/assets/'+name)])assert.ok(!/\bstyle\s*=\s*["']/.test(readFileSync(file,'utf8')),file+' must not contain custom inline CSS');
// No circular module imports: features can be tested without booting the app.
const graph=new Map();
function scan(directory){for(const name of readdirSync(directory,{withFileTypes:true})){const path=directory+'/'+name.name;if(name.isDirectory())scan(path);else if(name.name.endsWith('.js')){const source=readFileSync(path,'utf8');graph.set(path,[...source.matchAll(/(?:from|export\s*\*)\s*['"](\.[^'"]+\.js)(?:\?[^'"]*)?['"]/g)].map(match=>new URL(match[1],new URL(path,'file://'+process.cwd()+'/')).pathname.replace(process.cwd()+'/','')));}}}
scan('dist');const visited=new Set(),visiting=new Set();
function visit(path){if(visited.has(path))return;assert.ok(!visiting.has(path),'Circular import involving '+path);visiting.add(path);for(const dependency of graph.get(path)||[])visit(dependency);visiting.delete(path);visited.add(path);}
for(const path of graph.keys())visit(path);
console.log('Passed: component dependency graph has no cycles.');
