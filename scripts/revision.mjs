import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const revision=process.argv[2];
if(!revision || !/^[a-zA-Z0-9_-]+$/.test(revision))throw new Error('Usage: node scripts/revision.mjs <release-label>');
const dist=resolve(dirname(fileURLToPath(import.meta.url)),'../dist');
const walk=dir=>readdirSync(dir,{withFileTypes:true}).flatMap(entry=>entry.isDirectory()?walk(resolve(dir,entry.name)):[resolve(dir,entry.name)]);
const files=walk(dist).filter(name=>name.endsWith('.js'));
files.push(resolve(dist,'index.html'),resolve(dist,'theme.css'));
for(const file of files){
  const before=readFileSync(file,'utf8');
  const after=before.replace(/(from\s+['"])(\.\.?\/[^'"?]+\.js)(?:\?v=[a-zA-Z0-9_-]+)?(['"])/g,`$1$2?v=${revision}$3`).replace(/(\.(?:js|css)\?v=)[a-zA-Z0-9_-]+/g,`$1${revision}`);
  if(after!==before)writeFileSync(file,after);
}
console.log(`Updated module and stylesheet cache revision: ${revision}`);
