import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {compareRoster,reference,roundedXgd} from '../scripts/audit-mgmt25.mjs';
import {fixedRivals,group,report} from '../scripts/report-mgmt25.mjs';
import M from '../js/r23-match.js';
const read=f=>readFileSync(new URL('../docs/'+f,import.meta.url),'utf8');

test('MGMT25 measures development only for retained players',()=>{
 const p=(id,n)=>({id,role:'FWD',pace:n,pass:n,defend:n,finish:n,save:n,stamina:n});
 const old=p(1,62),kept=p(1,64),addition=p(3,81);
 const result=compareRoster([old,p(2,30)],[kept,addition]);
 assert.deepEqual(result,{retained:1,added:1,growth:M.quality(kept)-M.quality(old),incoming:M.quality(addition)});
});

test('MGMT25 keeps rivals present throughout, excluding a returning club',()=>{
 const rows=[[1,2,3],[3,1,4],[1,2,3]].map(ids=>({rivals:ids.map(id=>({id}))}));
 assert.deepEqual(fixedRivals(rows).map(r=>r.map(t=>t.id)),[[1,3],[3,1],[1,3]]);
});

test('MGMT25 gives seasons equal XI weight and games equal points weight',()=>{
 const row=(xi,games,points)=>({tier:1,rank:1,clubs:1+games/2,games,points,xgd:0,own:{xi},ai:{xi:50},best:51,buys:0,inactive:1});
 const r=group([row(60,20,20),row(70,30,60)]);
 assert.equal(r.own.xi,65);
 assert.equal(r.ppg,1.6);
 assert.equal(r.titles,2);
 assert.equal(r.aiSeasons,25);
});

test('MGMT25 covers every career, reproduces MGMT24, and separates stable D1 clubs',()=>{
 const d=JSON.parse(read('mgmt25-results.json'));
 const all=reference.flatMap(c=>c.rows);
 assert.equal(d.clubs.length,27);
 assert.equal(d.total.seasons,675);
 assert.equal(d.total.games,19192);
 assert.equal(d.cups,2860);
 assert.equal(d.total.aiSeasons,all.reduce((a,r)=>a+r.clubs-1,0));
 assert.equal(d.total.titles,177);
 assert.equal(d.clubs.filter(c=>c.stable).length,12);
 assert.deepEqual(d.panel.map(r=>r.seasons),[60,60,60]);
 assert.deepEqual([d.panel[0].titles,d.panel[2].titles],[37,58]);
 for(const c of reference){
  const x=d.clubs.find(t=>t.country===c.country&&t.seed===c.seed);
  assert.equal(x.name,c.name);
  assert.equal(x.stable,c.rows.slice(10).every(r=>r.tier===1));
  for(const w of x.windows){
   const rows=c.rows.slice(w.start-1,w.start+4);
   assert.equal(w.tiers,rows.map(r=>r.tier).join(''));
   assert.equal(w.titles,rows.filter(r=>r.tier===1&&r.rank===1).length);
   assert.ok(w.best>=w.ai);
  }
 }
 for(const p of [...d.divisions,...d.summary,...d.panel]){
  assert.ok(p.ai.xi<=p.best&&p.own.xi>0&&p.ai.xi>0);
  assert.ok(p.inactive>=0&&p.inactive<=1);
 }
 assert.equal(d.divisions.reduce((a,r)=>a+r.games,0),d.total.games);
 assert.equal(d.strength.reduce((a,r)=>a+(r?.seasons??0),0),d.divisions[0].seasons);
 assert.equal(d.strength.reduce((a,r)=>a+(r?.titles??0),0),177);
 assert.equal(d.years.reduce((a,r)=>a+r.titles,0),177);
 assert.equal(read('mgmt25-ai.md'),report(d));
});

test('MGMT25 matches JSON signed zero for GER 509 S22 and preserves actual negatives',()=>{
 assert.equal(roundedXgd(-1e-14),0);
 assert.equal(roundedXgd(-0.006),-0.01);
 assert.equal(roundedXgd(0.006),0.01);
});
