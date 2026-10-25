import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const walk=dir=>readdirSync(dir,{withFileTypes:true}).flatMap(entry=>entry.isDirectory()?walk(resolve(dir,entry.name)):[resolve(dir,entry.name)]);
const files=walk(resolve(root,'dist'));
for(const file of files.filter(file=>/\.(js|css)$/.test(file))) {
  if(file.endsWith('.js'))execFileSync(process.execPath,['--check',file],{stdio:'inherit'});
  const source=readFileSync(file,'utf8');
  const references=file.endsWith('.js')?[...source.matchAll(/from\s+['"](\.\.?\/[^'"]+)['"]/g)]:[...source.matchAll(/url\(['"]?(\.\.?\/[^)'"\s]+)['"]?\)/g)];
  for(const [,reference] of references)if(!existsSync(resolve(dirname(file),reference.split('?')[0])))throw new Error(`Missing local dependency: ${file} → ${reference}`);
}
execFileSync(process.execPath,['--experimental-default-type=module','tests/outage-model.test.mjs'],{cwd:root,stdio:'inherit'});
execFileSync(process.execPath,['--experimental-default-type=module','tests/etr-model.test.mjs'],{cwd:root,stdio:'inherit'});
execFileSync(process.execPath,['--experimental-default-type=module','tests/timeline.test.mjs'],{cwd:root,stdio:'inherit'});
execFileSync(process.execPath,['--experimental-default-type=module','tests/members.test.mjs'],{cwd:root,stdio:'inherit'});
execFileSync(process.execPath,['--experimental-default-type=module','tests/map-content.test.mjs'],{cwd:root,stdio:'inherit'});
execFileSync(process.execPath,['--experimental-default-type=module','tests/onboarding.test.mjs'],{cwd:root,stdio:'inherit'});
execFileSync(process.execPath,['--experimental-default-type=module','tests/app-architecture.test.mjs'],{cwd:root,stdio:'inherit'});
execFileSync(process.execPath,['tests/typography.test.mjs'],{cwd:root,stdio:'inherit'});
execFileSync(process.execPath,['tests/runtime-layout.test.mjs'],{cwd:root,stdio:'inherit'});
execFileSync(process.execPath,['tests/component-boundaries.test.mjs'],{cwd:root,stdio:'inherit'});
execFileSync(process.execPath,['tests/map-library.test.mjs'],{cwd:root,stdio:'inherit'});
execFileSync('git',['diff','--check'],{cwd:root,stdio:'inherit'});
console.log('Passed: JavaScript syntax and local module/style/asset references.');
