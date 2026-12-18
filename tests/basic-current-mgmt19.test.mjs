import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import Q from '../js/r24-squad.js';
import H from '../js/r24-club.js';
import B from '../js/r24-calendar.js';
import Z from '../js/r24-save-codec.js';

const make=(version=5)=>C.createCurrent({country:'ROU',manager:'QA',name:'Campus QA',seed:42,color:'#15803d',
 globalCapitalVersion:1,globalEconomyVersion:1,inauguralWorldVersion:1,nationalBlockVersion:version});
const step=s=>C.commandCurrent(s,C.simulationStep(s).action||C.progression(s).action);
const reload=s=>C.unpack(Z.expand(Z.compress(C.pack(s))));
const ai=s=>s.teams.filter(t=>t.id!==s.clubId);
const snap=(s,t,day)=>Q.matchTeam(s,t,[],true,day).players.map(p=>p.preparation);
const opponent=m=>m.home.id==='r23:club'?m.away:m.home;

test('MGMT19 no retroactive profile, one settlement per fixture, automatic and resumed matches agree',()=>{
 const s=make(),a=C.simulationStep(s).action,full=C.commandCurrent(s,a);
 const live=C.commandCurrent(reload(s),{...a,mode:'period'});
 assert.equal(live.phase,'half');
 assert.equal(live.squad.aiPreparation,undefined);
 const resumed=C.commandCurrent(reload(live),{type:'advance',mode:'full'});
 assert.deepEqual(resumed.results,full.results);
 assert.deepEqual(resumed.squad.aiPreparation,full.squad.aiPreparation);
 assert.deepEqual(reload(full).squad.aiPreparation,full.squad.aiPreparation);
 const records=full.squad.aiPreparation;
 assert.ok(Object.keys(records).length>11);
 for(const p of C.user(s).players)assert.ok(!records[p.id]);
 for(const p of opponent(full.match).players){
  assert.equal(p.preparation.sharpness,70);
  const x=records[p.id];
  assert.equal(x.minutes,p.minutes);
  assert.equal(x.sharpness,p.minutes>=45?75:p.minutes?72:68);
  assert.equal(x.load,p.preparation.load+Math.round(p.minutes/6));
 }
 assert.equal(step(make(4)).squad.aiPreparation,undefined);
});

test('MGMT19 projections are read-only and affect the actual next kickoff, including AI-only games',()=>{
 // Round two's opponent had a bye. No previous minutes can be inferred.
 const second=step(step(step(make())));
 assert.ok(opponent(second.match).players.every(p=>p.preparation.sharpness===70));
 const s=step(second),raw=C.pack(s),day=B.leagueDay(s);
 const preview=new Map(ai(s).map(t=>[t.id,snap(s,t,day)]));
 for(const t of ai(s))assert.deepEqual(snap(s,t,day),preview.get(t.id));
 assert.equal(C.pack(s),raw);
 const result=step(s),opp=opponent(result.match);
 assert.deepEqual(opp.players.map(p=>p.preparation),preview.get(opp.id));
 assert.ok(opp.players.some(p=>p.preparation.sharpness>70));
 for(const t of ai(result))for(const p of t.players){
  const x=result.squad.aiPreparation[p.id];
  if(!s.schedule[s.round].some(f=>[f.home,f.away].includes(t.id))){
   assert.deepEqual(x,s.squad.aiPreparation[p.id]);continue;
  }
  assert.equal(x.day,day);
  const prior=s.teams.find(v=>v.id===t.id).players.find(v=>v.id===p.id);
  assert.equal(x.minutes,p.minutes-prior.minutes);
 }
});

test('MGMT19 cup minutes use competition counters, recovery respects injury expiry and load limits',()=>{
 const s=make(),t=structuredClone(ai(s)[0]),p=t.players[0];
 p.minutes=270;
 const side=Q.matchTeam(s,t,[],true,1),mp=side.players[0];
 mp.minutes=315;mp.preparation.load=94;mp.preparation.sharpness=99;
 s.basic.availability[p.id]={until:15,league:0,international:0};
 Q.settleAI(s,t,side,1);
 const x=s.squad.aiPreparation[p.id];
 assert.deepEqual(x,{day:1,minutes:45,until:15,sharpness:100,load:100});
 delete s.basic.availability[p.id];
 const q=d=>snap(s,t,d)[0];
 assert.equal(q(4).sharpness,97);assert.equal(q(4).load,85);
 assert.equal(q(14).sharpness,87);assert.equal(q(14).load,35);
 assert.equal(q(15).load,26);
 assert.equal(q(1).sharpness,100);
 assert.equal(q(0).load,100);
 const fresh=make();
 Q.settleAI(fresh,{...t,id:'foreign'},side,1);
 assert.equal(fresh.squad.aiPreparation,undefined);
});

test('MGMT19 bench rest, overload recovery and a domestic transfer retain the correct identity',()=>{
 const s=make(),[t,u]=ai(s),[p,q]=t.players;
 const side=Q.matchTeam(s,t,[],true,1);
 side.players[0].minutes=90;
 Q.settleAI(s,t,side,1);
 const record=s.squad.aiPreparation[p.id];
 assert.equal(record.load,15);assert.equal(record.sharpness,75);
 assert.equal(s.squad.aiPreparation[q.id].sharpness,68);
 const [starter,unused]=snap(s,t,8);
 assert.ok(starter.sharpness>unused.sharpness);
 record.load=75;
 assert.equal(snap(s,t,2)[0].load,66);
 t.players.shift();u.players.push(p);Q.syncAIPreparation(s);
 assert.equal(s.squad.aiPreparation[p.id],record);
 u.players.pop();Q.syncAIPreparation(s);
 assert.equal(s.squad.aiPreparation[p.id],undefined);
});

test('MGMT19 invalid dates, impossible load, foreign and manager records fail closed on import',()=>{
 const s=step(make()),records=s.squad.aiPreparation,id=Object.keys(records)[0];
 for(const patch of [{day:0},{day:366},{until:records[id].day+29},{minutes:91},{sharpness:-1},{load:101},{load:0.1},{extra:1}]){
  const n=structuredClone(s);
  Object.assign(n.squad.aiPreparation[id],patch);
  assert.throws(()=>C.validate(n),/squadState/);
 }
 for(const other of ['unknown',C.user(s).players[0].id]){
  const n=structuredClone(s);
  n.squad.aiPreparation[other]=records[id];
  assert.throws(()=>C.validate(n),/squadState/);
 }
});

test('MGMT19 six trophies and World Cup years fit the ledger, fabricated wins still fail validation',()=>{
 const s=make(),e={kind:'season',day:B.clock(s).day,promotion:0,trophies:6};
 s.clubBasic.events.push(e);
 assert.doesNotThrow(()=>H.finance(s));
 assert.throws(()=>H.validate(s),/clubState/);
 e.trophies=7;
 assert.doesNotThrow(()=>H.finance(s));
 e.trophies=8;
 assert.throws(()=>H.finance(s),/clubState/);
});
