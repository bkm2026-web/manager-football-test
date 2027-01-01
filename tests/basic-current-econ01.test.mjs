import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import H from '../js/r24-club.js';

const make=()=>C.createCurrent({country:'ROU',manager:'QA',name:'Fans QA',seed:42,color:'#15803d',inauguralWorldVersion:1,nationalBlockVersion:5,globalCapitalVersion:1,globalEconomyVersion:1});
const league={kind:'match',competition:'league',gf:2,ga:1};
const close={kind:'season',promotion:0,trophies:0};
test('ECON-01 benchmarks reflect country and division, with no popularity penalty on promotion',()=>{
 const profile=(country,tier)=>H.fanProfile(country,tier,1800,70);
 assert.deepEqual(['MDA','ROU','ENG'].map(c=>profile(c,3).fanBenchmark),[1875,2500,3125]);
 assert.deepEqual([4,3,2,1].map(t=>profile('ROU',t).fanBenchmark),[1000,2500,7000,20000]);
 assert.equal(profile('ROU',2).popularity,profile('ROU',3).popularity);
 assert.equal(H.fanProfile('ENG',1,100000,100).popularity,100);
});
test('ECON-01 match, promotion, relegation, trophies and slowing growth',()=>{
 const count=(e,title=false,cups=0)=>H.fanResult(1000,50,1000,2500,e,title,cups).fans;
 assert.equal(count(league),1008);
 assert.equal(count({...league,competition:'international'}),1020);
 assert.equal(count({...league,ga:2}),1000);
 assert.equal(count({...league,ga:3}),996);
 assert.equal(count({...close,promotion:1,trophies:1},true),1450);
 assert.equal(count({...close,promotion:-1}),850);
 assert.equal(count({...close,trophies:1},false,1),1300);
 assert.equal(H.fanResult(5000,50,5000,1000,league).fans,5008);
});
test('ECON-01 extreme 100-season projections stay bounded and can surpass stadium capacity',()=>{
 for(const win of [true,false]){
  let state={fans:1000,reputation:50};
  for(let season=1;season<=100;season++){
   const opening=state.fans;
   for(let i=0;i<60;i++)state=H.fanResult(state.fans,state.reputation,opening,20000,{...league,ga:win?0:3});
   state=H.fanResult(state.fans,state.reputation,opening,20000,win?{...close,trophies:2}:{...close,promotion:-1},win,win?1:0);
   assert.ok(state.fans>=opening*.75&&state.fans<=opening*1.65);
  }
  assert.equal(state.fans,win?100000:50);
  assert.equal(state.reputation,win?100:0);
 }
});
test('ECON-01 begins on a new result only and rejects an invalid replay boundary',()=>{
 const raw=C.pack(make()),s=C.unpack(raw);
 assert.equal(JSON.parse(raw).format,'mf-r25.10.48-followon1');
 assert.equal(C.clubBasic(s).fanBenchmark,1000);
 assert.equal(C.pack(s),raw);
 const next=C.commandCurrent(s,C.progression(s).action);
 const c=next.clubBasic;
 assert.equal(c.events[c.fanStart-1].kind,'match');
 assert.equal(JSON.parse(C.pack(next)).format,'mf-r25.10.50-commercial2');
 assert.deepEqual(C.clubBasic(C.unpack(C.pack(next))),C.clubBasic(next));
 assert.equal(C.pack(s),raw);
 c.fanStart=0;
 assert.throws(()=>H.validate(next));
});
