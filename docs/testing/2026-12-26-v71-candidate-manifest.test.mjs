import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
const sourcePath='shared/app/ZZZ54Score_v70_Source.html';
const source=fs.readFileSync(sourcePath);
const manifest=JSON.parse(fs.readFileSync('docs/builds/v71.10-candidate-manifest.json','utf8'));
test('manifest SHA-256 matches the exact candidate source bytes',()=>{
 assert.equal(crypto.createHash('sha256').update(source).digest('hex'),manifest.canonical_source.sha256);
});
test('manifest Git blob SHA matches the exact Git blob object',()=>{
 const header=Buffer.from('blob '+source.length+'\0');
 assert.equal(crypto.createHash('sha1').update(Buffer.concat([header,source])).digest('hex'),manifest.canonical_source.git_blob_sha);
});
test('manifest byte length and version marker count match source',()=>{
 assert.equal(source.length,manifest.canonical_source.bytes);
 assert.equal((source.toString('utf8').match(/v71\.10/g)||[]).length,manifest.canonical_source.version_marker_count);
});
test('product, game data, scoring baseline and save schema versions are distinct',()=>{
 assert.equal(manifest.product_version,'v71.10');
 assert.equal(manifest.game_data_version.label,'ZZZ 3.4');
 assert.match(manifest.scoring_baseline_version.label,/54-word extreme baseline/);
 assert.equal(manifest.save_schema_version.value,null);
 assert.match(manifest.save_schema_version.status,/WP-15/);
});
test('manifest records the v71.10 source verification run and commit',()=>{
 assert.equal(manifest.canonical_source.git_blob_sha,'a2e33c2a4188f7165bd44faa959eeaad0a2347c5');
 assert.equal(manifest.canonical_source.sha256,'f0f7ccf7c965daa8ff8d08aef09fb419015e4a749338042093e49f36c3275c36');
 assert.equal(manifest.canonical_source.bytes,908168);
 assert.equal(manifest.canonical_source.source_commit,'5e024c02f5f2baef9d41b195493d18f1e79cdc0f');
 assert.equal(manifest.canonical_source.verification_commit,'28f8fa110733dba6033b9533acf1818e40c775aa');
 assert.match(manifest.canonical_source.verification_status,/Run 51835393684 SUCCESS/);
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
