import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createEngineContext} from '../scripts/engine-harness.mjs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const ctx=createEngineContext(read('js/engine.js'));
const run=s=>vm.runInContext(s,ctx,{timeout:60_000});
const ui=read('js/ui.js'),start=ui.indexOf('// BEGIN LW32 DECISION SUPPORT'),end=ui.indexOf('// END LW32 DECISION SUPPORT');
assert.ok(start>=0&&end>start);
run(ui.slice(start,end));
run(`render=()=>{};noSave=true;selectedChallenge='zero';chosenOwner178='business';uidCounter=1700000000000;let lw32seed=2917;Math.random=()=>{lw32seed=(Math.imul(lw32seed,1664525)+1013904223)>>>0;return lw32seed/4294967296};newGame('FC Orizont',false,'România','expert',4);`);
const snapshot=()=>run(`JSON.stringify({budget:state.club.budget,players:state.squad,staff:state.club.staff,board:state.board,tactic:state.club.tactic,formation:state.club.formation,mandate:state.club.deleg241,season:state.season,week:state.week,market:state.market,youth:state.youth,projects:state.projects})`);
test('contextual advice keeps club and market state intact',()=>{
 const before=snapshot();
 for(const [kind,id] of [['match'],['tactic'],['finance'],['staff','secund'],['mandate'],['board'],['project','stadium'],['academy',''],['training']]){
  const rows=JSON.parse(run(`JSON.stringify(lw32Advice(${JSON.stringify(kind)},${JSON.stringify(id)}))`));
  assert.ok(rows.length,kind);
  assert.doesNotMatch(JSON.stringify(rows),/NaN|undefined|Infinity/,kind);
 }
 assert.equal(snapshot(),before);
});
test('transfer estimate includes transfer fee, rounded commission and 52 weekly wages',()=>{
 assert.equal(run('lw32TransferEstimate({price:1000,wage:100}).year'),6240);
 assert.equal(run('lw32TransferEstimate({price:0,wage:100,est:{lo:1}}).year'),5200);
 assert.equal(run('lw32TransferEstimate({price:1000,wage:100,est:{lo:1}}).known'),false);
});
test('market prices are shown in advice for the specific offer',()=>{
 const before=snapshot();
 const advice=run(`(()=>{const p=state.market.find(p=>p.est&&!p.scouted)||state.market[0];return JSON.stringify(lw32Advice('offer',String(p.id)))})()`);
 assert.match(advice,/52 săpt\./);
 assert.match(advice,/Rating estimat|Rating cunoscut/);
 assert.equal(snapshot(),before);
});
test('owner protection and scenario reputation appear in user advice',()=>{
 const advice=run("JSON.stringify(lw32Advice('board'))");
 assert.match(advice,/Nu poți fi demis/);
 assert.match(advice,/reputație 0\/100/);
});
test('manual mandate and effective strength explained, no new action is executed',()=>{
 const before=snapshot();
 const tacticalAdvice=run("JSON.stringify(lw32Advice('tactic'))");
 const delegationAdvice=run("JSON.stringify(lw32Advice('mandate'))");
 assert.match(tacticalAdvice,/Puterea estimată/);
 assert.match(delegationAdvice,/nu execută tactica/);
 assert.equal(snapshot(),before);
});
