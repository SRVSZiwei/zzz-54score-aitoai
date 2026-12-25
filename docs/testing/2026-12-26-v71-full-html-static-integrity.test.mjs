import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html=fs.readFileSync('shared/app/ZZZ54Score_v70_Source.html','utf8');
const scripts=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)]
 .filter(m=>! /\bsrc\s*=/.test(m[1]))
 .map(m=>m[2]);

test('canonical product remains a complete standalone HTML document',()=>{
 assert.match(html,/^\s*<!doctype html>/i);
 assert.match(html,/<html\b/i);
 assert.match(html,/<head\b/i);
 assert.match(html,/<body\b/i);
 assert.match(html,/<\/html>\s*$/i);
});
test('all script tags are closed and at least two inline scripts exist',()=>{
 assert.equal((html.match(/<script\b/gi)||[]).length,(html.match(/<\/script\s*>/gi)||[]).length);
 assert.ok(scripts.length>=2);
 assert.ok(scripts.every(s=>s.trim().length>0));
});
test('every inline JavaScript block passes Node syntax compilation',()=>{
 scripts.forEach((source,index)=>assert.doesNotThrow(()=>new Function(source),`inline script #${index+1}`));
});
test('style tags are balanced and core product modules remain present',()=>{
 assert.equal((html.match(/<style\b/gi)||[]).length,(html.match(/<\/style\s*>/gi)||[]).length);
 for(const token of ['const ORDER_KEYS = [','const AGENTS = {','const AGENT_ROLL_BREAKDOWNS = {','function getCritThresholdStatusNote','id="metric-bars"','id="agent-roll-line"']) assert.ok(html.includes(token),`missing product module: ${token}`);
});
