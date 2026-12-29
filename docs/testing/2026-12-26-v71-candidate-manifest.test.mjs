import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
const sourcePath='shared/app/ZZZ54Score_v70_Source.html';
const source=fs.readFileSync(sourcePath);
const manifest=JSON.parse(fs.readFileSync('docs/builds/v71.12-candidate-manifest.json','utf8'));
test('manifest SHA-256 matches the exact candidate source bytes',()=>{
 assert.equal(crypto.createHash('sha256').update(source).digest('hex'),manifest.canonical_source.sha256);
});
test('manifest Git blob SHA matches the exact Git blob object',()=>{
 const header=Buffer.from('blob '+source.length+'\0');
 assert.equal(crypto.createHash('sha1').update(Buffer.concat([header,source])).digest('hex'),manifest.canonical_source.git_blob_sha);
});
test('manifest byte length and version marker count match source',()=>{
 assert.equal(source.length,manifest.canonical_source.bytes);\n assert.equal(manifest.build.artifact_path,sourcePath);\n assert.equal(manifest.build.artifact_sha256,manifest.canonical_source.sha256);
 assert.equal((source.toString('utf8').match(/v71\.12/g)||[]).length,manifest.canonical_source.version_marker_count);
});
test('product, game data, scoring baseline and save schema versions are distinct',()=>{
 assert.equal(manifest.product_version,'v71.12');
 assert.equal(manifest.game_data_version.label,'ZZZ 3.4');
 assert.match(manifest.scoring_baseline_version.label,/54-word extreme baseline/);
 assert.equal(manifest.save_schema_version.value,null);
 assert.match(manifest.save_schema_version.status,/WP-15/);
});
test('manifest records the v71.12 source verification run and commit',()=>{
 assert.equal(manifest.canonical_source.git_blob_sha,'fee87eefb11000047270217a7cbd5a516a70252a');
 assert.equal(manifest.canonical_source.sha256,'4032fb2e034f77665cf702234fd78b4e815bc996a5da13d7d414fca2c136b197');
 assert.equal(manifest.canonical_source.bytes,914263);
 assert.equal(manifest.canonical_source.source_commit,'34750e158193ef008d85d4e1e58bfbb572976f3b');
 assert.equal(manifest.canonical_source.verification_commit,'b59d1748ea8ad39f280cf8557e31e9e9254abded');
 assert.ok(manifest.canonical_source.verification_status.includes('Node VM/static isolation only'));
});
test('manifest does not claim a compiled EXE or deployed website',()=>{
 assert.equal(manifest.build.mode,'source-only HTML snapshot');
 assert.equal(manifest.build.tool,'none; no compilation or bundling');
 assert.equal(manifest.deployment.exe_built,false);
 assert.equal(manifest.deployment.google_sites_deployed,false);
});

test('all four language badges identify v71.12 as an un-audited candidate',()=>{
 const badges=source.toString('utf8').split(/\r?\n/).filter(line=>/badge_top:/.test(line));
 assert.equal(badges.length,4);
 for(const line of badges) assert.match(line,/未稽核候選|Un-audited Candidate|未監査候補/);
});
