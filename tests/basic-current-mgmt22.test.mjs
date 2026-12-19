import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runs} from '../scripts/mgmt22-replay.mjs';
import {change,checkOffsets,isolate,group,kickoff,measure,offsets,play,stalled,variants} from '../scripts/audit-mgmt22.mjs';
import C from '../js/r23-career.js';
import M from '../js/r23-match.js';

test('MGMT22 identifies complete spells without leaking the extension or top division',()=>{
 const rows=Array.from({length:17},(_,i)=>({season:i+1,tier:2,to:i===4?1:2}));
 rows[5].tier=1;
 assert.deepEqual([...stalled(rows.slice(0,10))],[]);
 assert.equal(group({rows},rows[8]),'other');
 assert.equal(group({rows},rows[5]),'top');
 assert.equal(group({rows},rows[10]),'extension');
 assert.deepEqual([...stalled(rows.slice(0,11))],[7,8,9,10,11]);
 assert.equal(stalled(rows.map(r=>({...r,tier:1,to:1}))).size,0);
});

function realGame(){
 let s=C.createCurrent({country:'ESP',name:'Sierra Norte',seed:123,manager:'QA',color:'#15803d',
  inauguralWorldVersion:1,nationalBlockVersion:5,globalCapitalVersion:1,globalEconomyVersion:1});
 for(const task of ['lineup','training','contracts','transfers','academy']){
  s=C.commandCurrent(s,{type:'management-delegate',task,...(task==='contracts'?{mode:'auto'}:
   task==='transfers'?{enabled:true,listReserves:true}:{enabled:true})});
 }
 for(let i=0;i<20;i++){
  const a=C.simulationStep(s).action;
  s=C.commandCurrent(s,a);
  if(a.type==='kickoff')return s.match;
 }
 assert.fail('missing league fixture');
}
test('MGMT22 restores both actual starting sides and reproduces the complete match journal',()=>{
 const m=realGame(),raw=JSON.stringify(m),a=kickoff(m);
 assert.deepEqual(play(a).events,m.events);
 const {trials,real,cost}=measure(m);
 const checks=isolate(m);
 assert.equal(checks.all.length,checkOffsets.length);
 assert.ok(checkOffsets.every(n=>!offsets.includes(n)));
 assert.equal(JSON.stringify(m),raw);
 assert.equal(trials.base[0].points,real.points);
 assert.equal(cost.highPoints,(trials.high[1].points+trials.high[2].points)/2);
 assert.throws(()=>kickoff({...m,assistantMode:'semi'}));
 assert.throws(()=>kickoff({...m,orders:[{}]}));
 assert.throws(()=>measure({...m,events:m.events.slice(1)}));
});

test('MGMT22 changes only the intended input and keeps injured players out of reselection',()=>{
 const a=kickoff(realGame()),orig=structuredClone(a),k=a.own;
 const high=change(a,'high');
 assert.deepEqual(high[k].xi,a[k].xi);
 assert.deepEqual(high[k].plan,{...a[k].plan,press:'high'});
 assert.deepEqual(high[a.opp],a[a.opp]);
 assert.deepEqual(a,orig);
 assert.throws(()=>change(a,'manual'));
 const id=a[k].xi.at(-1);
 a.basic[k].blocked.push(id);
 assert.ok(!change(a,'select')[k].xi.includes(id));
 assert.equal(M.shapeOf(change(a,'442')[k].plan),'4-4-2');
});

test('MGMT22 aggregates reconcile to MGMT21 per season and exclude the original draw from effects',()=>{
 const result=JSON.parse(readFileSync(new URL('../docs/mgmt22-results.json',import.meta.url)));
 assert.deepEqual(result.variants,variants);
 assert.deepEqual(result.offsets,offsets);
 assert.equal(runs.length,12);
 const expected=runs.flatMap(run=>run.rows.map(r=>[run.country+run.seed,r.season,r.tier,r.rank,
  r.played,r.points,group(run,r)]));
 assert.deepEqual(result.rows.map(r=>[r.id,r.season,r.tier,r.rank,r.games,Math.round(r.points*r.games),r.group]),expected);
 for(const [key,g] of Object.entries(result.summary)){
  const rows=result.rows.filter(r=>key==='all'||r.group===key||r.group+'-'+r.id===key);
  for(const field of ['games','changes','better'])assert.equal(g[field],rows.reduce((n,r)=>n+r[field],0));
  for(const [i,v] of variants.entries()){
   const [ppg,,,original,drawA,drawB]=g.trials[v];
   assert.ok(Math.abs((drawA+drawB)/2-ppg)<0.00101);
   assert.ok(Math.abs(rows.reduce((n,r)=>n+r.ppg[i]*r.games,0)/g.games-ppg)<0.00101);
   if(v==='base')assert.equal(original,g.real.points);
  }
  assert.equal(Boolean(g.confirmation),key.startsWith('stalled')||key==='other');
  for(const [ppg,xgd,a,b] of Object.values(g.confirmation??{})){
   assert.ok(Math.abs((a+b)/2-ppg)<0.00101&&Number.isFinite(xgd));
  }
  assert.equal(g.cost.basePoints,g.trials.base[0]);
  assert.equal(g.cost.highPoints,g.trials.high[0]);
 }
});
