import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {profile,summarize,validate} from '../scripts/report-mgmt24.mjs';
const read=file=>readFileSync(new URL('../docs/'+file,import.meta.url),'utf8');
const sample=(...tiers)=>profile({rows:tiers.slice(0,-1).map((tier,i)=>({tier,to:tiers[i+1],season:i+1,rank:2}))});
test('MGMT24 counts final promotion without inventing a season in D1',()=>{
 const x=sample(3,3,2,2,1);
 assert.equal(x.first,2);
 assert.equal(x.d1,4);
 assert.equal(x.played,0);
 assert.equal(x.observed,1);
 assert.equal(x.bounce,0);
});
test('MGMT24 separates returns, immediate relegations and sustained D1 runs',()=>{
 const x=sample(2,1,2,1,1,1,2,1);
 assert.equal(x.observed,2);
 assert.equal(x.bounce,1);
 assert.equal(x.topRun,3);
 assert.equal(x.played,4);
 assert.equal(x.longest,1);
});
test('MGMT24 counts consecutive seasons in a single lower division',()=>{
 const x=sample(4,4,3,3,3,4,4);
 assert.deepEqual([x.division,x.end,x.longest],[3,5,3]);
 assert.equal(sample(4,4,4).first,undefined);
});
test('MGMT24 full matrix, continuity, six-season MGMT23 replay and reproducible summary',()=>{
 const data=JSON.parse(read('mgmt24-results.json'));
 assert.equal(data.length,27);
 assert.equal(data.flatMap(c=>c.rows).length,675);
 validate(data,JSON.parse(read('mgmt23-results.json')));
 assert.equal(read('mgmt24-progress.md'),summarize(data));
});

test('MGMT24 counts only consecutive top-flight championships',()=>{
 const rows=[2,1,1,1,1,1].map((tier,i)=>({tier,season:i+1,to:1,rank:i===3?2:1}));
 const x=profile({rows});
 assert.equal(x.titles,4);
 assert.equal(x.record,2);
});
