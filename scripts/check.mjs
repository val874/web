import { readFileSync } from 'node:fs';
import { Script } from 'node:vm';
import assert from 'node:assert/strict';

const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
assert.match(html, /<!doctype html>/i);
const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)];
assert.ok(scripts.length > 0, 'No inline scripts found');
for (const [i, match] of scripts.entries()) {
  new Script(match[1], { filename: `index.html:inline-${i + 1}.js` });
}
console.log(`Validated ${scripts.length} inline scripts.`);
