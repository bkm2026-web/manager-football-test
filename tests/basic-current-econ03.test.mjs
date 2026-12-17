import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import H from '../js/r24-club.js';
import B from '../js/r24-calendar.js';

const make=(country='ROU')=>C.createCurrent({country,manager:'QA',name:'Stadium QA',seed:42,color:'#15803d',globalCapitalVersion:1,globalEconomyVersion:1});
const order={type:'club-invest',target:'stadium'},reduce={type:'club-downsize',target:'stadium'};
const stadium=s=>H.view(s).investments.find(x=>x.target==='stadium');
// Club-only fixtures move the calendar between work orders. The full career
// integration test below uses ordinary progression and the real ledger.
function build(s){
 const before=H.view(s);H.command(s,order);
 const p=H.view(s).advanced.projects[0],finish={type:'club-complete',project:p.id};
 assert.throws(()=>H.command(s,finish));assert.throws(()=>H.command(s,order));
 assert.equal(H.view(s).capacity,before.capacity);
 s.journey.season++;
 H.command(s,finish);
 assert.equal(H.view(s).capacity,before.nextCapacity);
}
function advanced(){
 const s=make();s.finance.balance=5000000;
 build(s);build(s);assert.equal(H.view(s).capacity,8000);return s;
}
test('ECON-03 seats are independent of the three tiers, with bounded projects and reversible upkeep',()=>{
 const s=advanced(),v=H.view(s),x=stadium(s);
 assert.equal(v.nextCapacity,12000);assert.equal(v.stadiumProjection.leagueGain,0);
 assert.ok(v.stadiumProjection.annualNet<0);assert.equal(v.stadiumProjection.paybackSeasons,null);
 assert.equal(x.days,90);
 const upkeep=H.upkeepSchedule(s);build(s);
 const d=B.clock(s).day;
 assert.equal(H.upkeepSchedule(s)(d),upkeep(d));
 assert.equal(H.upkeepSchedule(s)(d+1)-upkeep(d+1),x.extraUpkeep);
 assert.equal(stadium(s).visibleLevel,3);
 H.command(s,reduce);assert.equal(H.view(s).capacity,8000);assert.equal(H.upkeepSchedule(s)(d+1),upkeep(d+1));
 for(let n=12000;n<=100000;n+=4000){build(s);assert.equal(H.view(s).capacity,n);}
 assert.equal(stadium(s).cost,null);assert.equal(H.view(s).nextCapacity,null);
 assert.throws(()=>H.command(s,order));H.command(s,reduce);assert.equal(H.view(s).capacity,96000);
});
test('ECON-03 invalid quantities, price, deadline or balance cannot create seats',()=>{
 const s=advanced();s.finance.balance=0;assert.throws(()=>H.command(s,order));
 s.finance.balance=5000000;H.command(s,order);
 const p=H.view(s).advanced.projects[0];
 assert.equal(H.pendingUpkeep(H.view(s),p.dueDay,s),0);
 assert.equal(H.pendingUpkeep(H.view(s),p.dueDay+1,s),stadium(s).extraUpkeep);
 for(const key of ['seats','cost','dueDay','level']){
  const altered=structuredClone(s);altered.clubBasic.events.at(-1)[key]++;
  assert.throws(()=>H.view(altered));
 }
});
test('ECON-03 demand caps incremental gate receipts, including sellouts and cup-only gains',()=>{
 const s=make(),revenue=n=>H.globalEconomy.commercial(n*3.5,s);
 for(const demand of [1810,7500,8000,10000,12000,50000]){
  const p=H.stadiumProjection(8000,demand,3.5,60000,12000,s);
  const gain=n=>revenue(Math.min(n,12000))-revenue(Math.min(n,8000));
  assert.equal(p.leagueGain,gain(demand));assert.equal(p.cupGain,gain(Math.floor(demand*1.25)));
 }
});
test('ECON-03 price uses division and country, with an exact save roundtrip and real gate entries',()=>{
 for(const country of ['ROU','AND']){
  let s=make(country);const original=C.pack(s),v=C.clubBasic(s);
  assert.equal(v.ticketBase,2+.5*Math.max(0,4-s.tier));
  assert.equal(C.pack(s),original);
  for(let i=0;i<20&&!C.clubBasic(s).lastAttendance;i++)s=C.commandCurrent(s,C.progression(s).action);
  const last=C.clubBasic(s).lastAttendance,raw=C.pack(s);
  assert.equal(C.pack(C.unpack(raw)),raw);
  assert.equal(last.income,H.globalEconomy.commercial(last.attendance*v.ticketBase,s));
  assert.equal(s.finance.entries.find(e=>e.id==='gate:'+last.id).amount,last.income);
  if(s.tier<4)assert.equal(JSON.parse(raw).format,'mf-r25.10.51-stadium1');
 }
});
