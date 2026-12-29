import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import H from '../js/r24-club.js';
import Codec from '../js/r24-save-codec.js';
import impact from '../js/mfw-campus-impact.js';

const make=(country='ROU')=>C.createCurrent({
 country,manager:'Ana',name:'FC Test',color:'#113322',seed:7,
 globalCapitalVersion:1,globalEconomyVersion:1,inauguralWorldVersion:1,nationalBlockVersion:5,
 clubAppealVersion:1,tacticDepthVersion:1,balanceCD:1,pyramidVersion:1,recruitmentVersion:1,retentionVersion:1,tacticalContextVersion:1
});
const compare=s=>impact.compare(s,C.clubBasic(s));
const reload=s=>C.unpack(Codec.expand(Codec.compress(C.pack(s))));
const next=s=>C.commandCurrent(s,C.simulationStep(s).action||C.progression(s).action);

test('DEV-03 · cele trei comparații folosesc ofertele clubului fără a schimba salvarea',()=>{
 for(const country of ['ROU','CAN']){
  const s=make(country),raw=C.pack(s),v=C.clubBasic(s),rows=compare(s);
  assert.deepEqual(rows.map(x=>x.key),['academy','training','medical']);
  for(const row of rows){
   const offer=v.investments.find(x=>x.target===row.key),quote=H.facilityPreview(s,offer);
   assert.deepEqual([row.current,row.next],[quote.current,quote.next]);
   assert.deepEqual([row.cost,row.days,row.upkeep],[offer.cost,offer.days,offer.extraUpkeep]);
   assert.equal(row.tier,1);assert.equal(row.nextTier,2);
  }
  assert.equal(rows[0].juniors,C.academy(s).players.length);
  assert.deepEqual(rows[0].intake,C.academyIntake(s));
  assert.deepEqual(rows,compare(reload(s)));
  assert.equal(raw,C.pack(s));
  assert.deepEqual(impact.compare(s,null),[]);
  assert.deepEqual(impact.compare(s,{...v,ruleOf3:false}),[]);
 }
});
test('DEV-03 · recuperarea curentă și plafonul de pregătire se bazează pe jucătorii din lot',()=>{
 const s=make(),players=C.user(s).players,d=C.squad(s).development;
 const p=players.find(p=>d[p.id].attribute&&!d[p.id].blocked);
 const eligible=compare(s)[1].eligible.length;
 s.basic.availability[p.id]={until:C.calendarClock(s).day+5};
 const [,training,medical]=compare(s);
 assert.equal(training.eligible.length,eligible-1);
 assert.equal(training.players,players.length);
 assert.deepEqual(training.raised,players.filter(p=>H.trainingLimit(s,p.age,3)>d[p.id].gainLimit).map(p=>C.playerDisplayName(p.name)));
 assert.deepEqual(medical.injuries,[{name:C.playerDisplayName(p.name),days:5}]);
 assert.ok(medical.next.long<medical.current.long);
 assert.equal(C.availability(s,p.id).injuryDays,5);
});
test('DEV-03 · comanda, progresul și recepția coincid cu proiectul plătit în carieră',()=>{
 let s=make();
 const offer=compare(s)[1],cash=C.finance(s).balance;
 s=reload(C.commandCurrent(s,{type:'club-invest',target:'training'}));
 const [other,work]=compare(s);
 assert.equal(other.state,'busy');
 assert.equal(work.state,'building');
 assert.equal(work.progress,0);
 assert.equal(work.cost,offer.cost);
 assert.equal(C.finance(s).balance,cash-offer.cost);
 assert.deepEqual(work.current,offer.current);
 for(let i=0;i<60&&!C.clubBasic(s).advanced.projects[0].ready;i++)s=next(s);
 const ready=compare(s)[1],p=C.clubBasic(s).advanced.projects[0];
 assert.equal(ready.state,'ready');
 assert.equal(ready.progress,100);
 assert.equal(ready.days,0);
 if(s.phase==='report')s=next(s);
 s=reload(C.commandCurrent(s,{type:'club-complete',project:p.id}));
 const completed=compare(s)[1];
 assert.deepEqual(completed.current,offer.next);
 assert.equal(completed.tier,2);
 assert.equal(completed.nextTier,3);
 assert.equal(completed.progress,undefined);
});
test('DEV-03 · nivelul maxim nu afișează investiții sau beneficii fictive',()=>{
 const s=make(),v=C.clubBasic(s);
 const items=v.investments.map(x=>({...x,cost:null,level:5,delta:0,days:0}));
 for(const row of impact.compare(s,{...v,investments:items})){
  assert.equal(row.next,null);
  assert.equal(row.tier,3);
  assert.equal(row.nextTier,null);
  assert.equal(row.state,'max');
  assert.equal(row.cost,null);
 }
});
