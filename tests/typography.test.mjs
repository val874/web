import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
const tokens=readFileSync('dist/theme/typography.css','utf8');
const spacing=new Set([...readFileSync('dist/theme/spacing.css','utf8').matchAll(/--(space-[\w-]+):/g)].map(match=>match[1]));
const sizes=new Set([...tokens.matchAll(/--(text-[\w-]+):/g)].map(match=>match[1]));
for(const file of [...readdirSync('dist/theme').filter(x=>x.endsWith('.css')).map(x=>'dist/theme/'+x),'dist/styles.css']){
 if(file.endsWith('/typography.css'))continue;
 const css=readFileSync(file,'utf8');assert.ok(!/font-size\s*:\s*\d/.test(css),file+' must use the shared type scale');
 assert.ok(!/font-family\s*:\s*(Inter|Arial)/.test(css),file+' must use the shared font family');
 for(const [,value] of css.matchAll(/(?:^|[;{])\s*font\s*:\s*([^;}]+)/g))assert.ok(!/\d(?:px|rem|em)\b|\b(?:system-ui|sans-serif|serif|Inter|Arial)\b/.test(value),file+' font shorthand must use shared typography tokens');
 for(const [,name] of css.matchAll(/var\(--(space-[\w-]+)\)/g))assert.ok(spacing.has(name),file+' references undefined '+name);
 for(const [,name] of css.matchAll(/var\(--(text-[\w-]+)\)/g))assert.ok(sizes.has(name),file+' references undefined '+name);
}
console.log('Passed: all app styles use the shared typeface and size scale.');
