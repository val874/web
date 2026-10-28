import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {renderIcon,UI_ICON_NAMES} from '../dist/ui-icons.js';
for(const name of UI_ICON_NAMES){
 const html=renderIcon(name);
 assert.ok(html.startsWith('<svg '));assert.ok(html.includes(`data-ui-icon="${name}"`));
 assert.ok(html.includes('aria-hidden="true"'));assert.ok(html.includes('focusable="false"'));
 assert.ok(!/<img\b|\b(?:src|href|style|id)=|#[0-9a-fA-F]{6}\b/.test(html));
}
for(const name of ['panel-left-open','panel-left-close','ph-list','ph-x'])assert.ok(UI_ICON_NAMES.includes(name));
assert.notEqual(renderIcon('panel-left-open'),renderIcon('panel-left-close'));
assert.equal(renderIcon('unknown'), '');
assert.ok(renderIcon('mic','test" injected="bad').includes('&quot;'));
assert.ok(readFileSync('dist/main.js','utf8').includes('renderIcon as icon'));
console.log('Passed: all UI icons are bundled decorative SVG, theme-aware, escaped and require no image requests on navigation toggles.');
