import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
const sourcePath='shared/app/ZZZ54Score_v70_Source.html';
const source=fs.readFileSync(sourcePath);
const manifest=JSON.parse(fs.readFileSync('docs/builds/v71.11-candidate-manifest.json','utf8'));
test('manifest SHA-256 matches the exact candidate source bytes',()=>{
 assert.equal(crypto.createHash('sha256').update(source).digest('hex'),manifest.canonical_source.sha256);
});
test('manifest Git blob SHA matches the exact Git blob object',()=>{
 const header=Buffer.from('blob '+source.length+'\0');
 assert.equal(crypto.createHash('sha1').update(Buffer.concat([header,source])).digest('hex'),manifest.canonical_source.git_blob_sha);
});
test('manifest byte length and version marker count match source',()=>{
 assert.equal(source.length,manifest.canonical_source.bytes);
 assert.equal((source.toString('utf8').match(/v71\.11/g)||[]).length,manifest.canonical_source.version_marker_count);
});
test('product, game data, scoring baseline and save schema versions are distinct',()=>{
 assert.equal(manifest.product_version,'v71.11');
 assert.equal(manifest.game_data_version.label,'ZZZ 3.4');
 assert.match(manifest.scoring_baseline_version.label,/54-word extreme baseline/);
 assert.equal(manifest.save_schema_version.value,null);
 assert.match(manifest.save_schema_version.status,/WP-15/);
});
test('manifest records the v71.10 source verification run and commit',()=>{
 assert.equal(manifest.canonical_source.git_blob_sha,'5ac6004bf8bfe7cfa53c96c6306d7158497789a9');
 assert.equal(manifest.canonical_source.sha256,'3a4df5cd0f26b3a662c8a0939d1e5a9d60fae275acf9a520539c84ab2bf419f2');
 assert.equal(manifest.canonical_source.bytes,913541);
 assert.equal(manifest.canonical_source.source_commit,'e6c33cc4d8f14a213f43c259e275e978c82b6974');
 assert.equal(manifest.canonical_source.verification_commit,'6ee62000d13e3a06cc37b5e4a38a00ec1e9aa966');
 assert.match(manifest.canonical_source.verification_status,/per-key Browser save\/flush fix and two opposite-order cross-key failure cases/);
});
test('manifest does not claim a compiled EXE or deployed website',()=>{
 assert.equal(manifest.build.mode,'source-only HTML snapshot');
 assert.equal(manifest.build.tool,'none; no compilation or bundling');
 assert.equal(manifest.deployment.exe_built,false);
 assert.equal(manifest.deployment.google_sites_deployed,false);
});

test('all four language badges identify v71.10 as an un-audited candidate',()=>{
 const badges=source.toString('utf8').split(/\r?\n/).filter(line=>/badge_top:/.test(line));
 assert.equal(badges.length,4);
 for(const line of badges) assert.match(line,/未稽核候選|Un-audited Candidate|未監査候補/);
});
