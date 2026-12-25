import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const html=readFileSync(new URL('../../shared/app/ZZZ54Score_v70_Source.html',import.meta.url),'utf8');
test('search preset counts exclude all preview-only agents',()=>{
 assert.match(html,/const cnt = ORDER_KEYS\.filter\(k => !PREVIEW_AGENTS\[k\] && item\.test\(k, AGENTS\[k\]\)\)\.length;/);
});
test('preview-only agents remain hidden from normal result searches',()=>{
 assert.match(html,/if \(PREVIEW_AGENTS\[key\] && !isPreviewQuery\) return false;/);
});
test('role filter counts exclude preview-only agents',()=>{
 assert.match(html,/if \(PREVIEW_AGENTS\[k\]\) return false;/);
});
test('tier rankings exclude preview-only agents',()=>{
 assert.match(html,/ORDER_KEYS\.filter\(k => !PREVIEW_AGENTS\[k\] && AGENTS\[k\]\.tier === tierName/);
});
test('both inline JavaScript blocks compile',()=>{
 const blocks=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]).filter(s=>s.trim());
 assert.equal(blocks.length,2);
 for(const block of blocks) assert.doesNotThrow(()=>new Function(block));
});
