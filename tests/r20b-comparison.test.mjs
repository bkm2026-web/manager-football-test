import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {compareR20B,BASE} from '../scripts/compare-r20b.mjs';
const base=JSON.parse(fs.readFileSync(new URL('../docs/r20-qa/can-master-42.json',import.meta.url),'utf8'));
const SHA='a'.repeat(64);
function pair(){const a=structuredClone(base),b=structuredClone(base);b.engineSha256=SHA;return [a,b];}
test('A/B comparator accepts complete equal-scope reports and retains absent settlement fields',()=>{const [a,b]=pair();const result=compareR20B(a,b,SHA);assert.equal(result.seasonRows.length,3);assert.ok(result.seasonRows.every(s=>s.exactRows&&s.exactCoverage&&s.wageOver.delta===0&&s.settlement.baselineCoachPayroll===null));});
test('A/B comparator rejects wrong engine and incomplete report',()=>{const [a,b]=pair();assert.equal(a.engineSha256,BASE);assert.throws(()=>compareR20B(a,b,'bad'));b.status='RUNNING';assert.throws(()=>compareR20B(a,b,SHA));});
test('A/B comparator rejects scenario and universe mismatch',()=>{const [a,b]=pair();b.config.seed=99;assert.throws(()=>compareR20B(a,b,SHA));b.config.seed=a.config.seed;b.scope.keys[0]='INVALID|1';assert.throws(()=>compareR20B(a,b,SHA));});
test('A/B comparator rejects Original divergence rather than silently pooling',()=>{const [a,b]=pair();a.config.profile=b.config.profile='original';b.seasons[2].user.position++;assert.throws(()=>compareR20B(a,b,SHA),/Original parity violated/);});
