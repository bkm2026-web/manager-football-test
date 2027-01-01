import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import H from '../js/r24-club.js';
import Z from '../js/r24-save-codec.js';
const make=()=>C.createCurrent({country:'AND',manager:'QA',name:'Rule 3 QA',seed:42,color:'#15803d'});
const go=(s,type,p={})=>C.commandCurrent(s,{type,...p});
const round=s=>go(C.fixture(s)?go(s,'kickoff',{mode:'full'}):go(s,'bye'),'next');
const item=(s,k)=>C.clubBasic(s).investments.find(x=>x.target===k);
const format=s=>JSON.parse(C.pack(s)).format;
test('Rule of 3: exactly two visible facility upgrades; quotes preserve cumulative costs',()=>{
 const s=make(),raw=C.pack(s);
 assert.equal(H.ruleOf3Edition(s),false);
 assert.equal(C.pack(C.unpack(raw)),raw);
 for(const [k,cost,upkeep] of [['stadium',12000,70],['academy',9000,40],['training',7500,40],['medical',6600,40]]){
  const v=item(s,k);assert.deepEqual([v.visibleLevel,v.visibleMax,v.nextVisibleLevel,v.cost,v.days,v.extraUpkeep],[1,3,2,cost,63,upkeep]);
  const ordered=go(s,'club-invest',{target:k}),p=C.clubBasic(ordered).advanced.projects[0];
  assert.equal(p.level,3);assert.equal(p.ruleOf3,1);assert.equal(ordered.finance.balance,s.finance.balance-cost);
  assert.equal(ordered.clubBasic.levels[k],1);assert.equal(format(ordered),'mf-r25.10.39-rule3');
  assert.equal(C.pack(C.unpack(C.pack(ordered))),C.pack(ordered));
  const compressed=Z.compress(C.pack(ordered));assert.equal(JSON.parse(compressed).format,Z.DEFLATE_FORMAT);assert.equal(Z.expand(compressed),C.pack(ordered));
  assert.throws(()=>go(ordered,'club-complete',{project:p.id}),/clubProjectDue/);
  const tampered=JSON.parse(JSON.stringify(ordered));tampered.clubBasic.events.at(-1).level=2;assert.throws(()=>C.validate(tampered),/clubState/);
 }
 assert.equal(C.pack(s),raw);assert.equal(C.clubBasic(s).nextCapacity,2000);
});
test('Rule of 3: explicit completion, actual upkeep, no refund, next level and restore',()=>{
 const base=make(),ordered=go(base,'club-invest',{target:'stadium'}),p=C.clubBasic(ordered).advanced.projects[0];
 let s=ordered;while(!C.clubBasic(s).advanced.projects[0].ready)s=round(s);
 const complete=go(s,'club-complete',{project:p.id}),day=C.calendarClock(s).day;
 assert.equal(complete.clubBasic.levels.stadium,3);assert.equal(C.clubBasic(complete).capacity,2000);assert.equal(complete.finance.balance,s.finance.balance);
 assert.equal(H.upkeepSchedule(complete)(day),H.upkeepSchedule(s)(day));
 assert.equal(H.upkeepSchedule(complete)(day+1)-H.upkeepSchedule(s)(day+1),70);
 assert.deepEqual([item(complete,'stadium').visibleLevel,item(complete,'stadium').nextVisibleLevel,item(complete,'stadium').cost],[2,3,48000]);
 assert.equal(C.clubBasic(complete).nextCapacity,8000);
 const reduced=go(complete,'club-downsize',{target:'stadium'});
 assert.equal(reduced.clubBasic.levels.stadium,1);assert.equal(reduced.finance.balance,complete.finance.balance);
 assert.equal(H.upkeepSchedule(complete)(day+1)-H.upkeepSchedule(reduced)(day+1),70);
 assert.equal(format(reduced),'mf-r25.10.39-rule3');assert.equal(C.pack(C.unpack(C.pack(reduced))),C.pack(reduced));
 assert.equal(reduced.finance.balance,reduced.finance.entries.reduce((n,e)=>n+e.amount,reduced.finance.openingCash));
});
test('Rule of 3: grandfathered physical levels retain exact benefits and display only three tiers',()=>{
 assert.deepEqual([1,2,3,4,5].map(n=>H.visibleLevel('stadium',n)),[1,2,2,2,3]);
 assert.deepEqual([0,1,2,3].map(n=>H.visibleLevel('coach',n)),[0,1,2,3]);
 const s=make(),service=go(s,'club-invest',{target:'services'});
 assert.equal(format(service),'mf-r25.10.38-campus1');assert.equal(C.clubBasic(service).services.cost,900);
});
