import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import H from '../js/r24-club.js';
import F from '../js/r24-finance.js';
import B from '../js/r24-calendar.js';

const make=()=>C.createCurrent({country:'ROU',manager:'QA',name:'Ticket QA',seed:42,color:'#15803d',globalCapitalVersion:1,globalEconomyVersion:1});

test('ECON-04 protects entry clubs and keeps positive marginal sales over each block',()=>{
 const s=make();
 for(const rate of [2,2.5,3,3.5]){
  let last=0;
  for(let n=1;n<=100000;n++){
   const income=H.ticketRevenue(s,n,rate),full=H.globalEconomy.commercial(n*rate,s);
   if(n<=500)assert.equal(income,full);
   assert.ok(Number.isSafeInteger(income)&&income>=last&&income<=full);
   last=income;
  }
  for(let n=8000;n<100000;n+=4000){
   const gain=H.ticketRevenue(s,n+4000,rate)-H.ticketRevenue(s,n,rate);
   assert.ok(gain>0&&gain<4000*rate);
  }
 }
});

test('ECON-04 gate and cup estimates use actual seats, demand and one rounding step',()=>{
 const s=make();
 assert.deepEqual([500,1810,8000,10000,12000].map(n=>H.ticketRevenue(s,n,2.5)),[1326,4096,10030,11136,12098]);
 const p=H.stadiumProjection(8000,8000,2.5,59947,12000,s);
 assert.equal(p.leagueGain,0);assert.equal(p.cupGain,1106);
 assert.equal(H.stadiumProjection(8000,12500,2.5,59947,12000,s).leagueGain,2068);
});

// Club-level replay fixture. Both matches share the historical tariff and
// attendance. Only the second gate is covered by the new pricing boundary.
test('ECON-04 historical gates, attendance bonuses and outlook stay consistent',()=>{
 const s=make(),c=s.clubBasic;
 H.command(s,{type:'club-invest',target:'stadium'});
 const project=H.view(s).advanced.projects[0];
 s.round=10;s.finance.throughDay=B.clock(s).day;
 H.command(s,{type:'club-complete',project:project.id});
 const day=B.clock(s).day;
 for(let i=0;i<30;i++)c.events.push({kind:'match',id:'1:away:'+i,day,home:false,competition:'league',gf:1,ga:0});
 H.command(s,{type:'club-sponsor',plan:'attendance'});
 c.fanStart=c.events.length+1;
 const game={kind:'match',day,home:true,competition:'league',gf:0,ga:0};
 c.events.push({...game,id:'1:first'});
 const first=H.view(s).lastAttendance;
 c.pricingStart=c.events.length+1;
 c.events.push({...game,id:'1:second'});
 const v=H.view(s),second=v.lastAttendance;
 assert.equal(first.attendance,610);assert.equal(first.income,H.globalEconomy.commercial(610*2,s));
 assert.equal(second.income,H.ticketRevenue(s,second.attendance,2));
 assert.equal(H.finance(s).get('gate:1:first').amount,first.income);
 assert.ok(second.income<first.income);
 assert.equal(second.attendance,first.attendance);assert.equal(second.sponsorBonus,first.sponsorBonus);
 const q=F.outlook(s);
 assert.ok(q.home>0);
 const league=F.leagueTerms(s.tier,s.teams.length,0,s);
 assert.equal(q.receipts,q.home*second.income+q.dues*(league.income+v.sponsor.period));
});

test('ECON-04 new pricing begins on a real home match after expansion and survives a reload',()=>{
 let s=C.commandCurrent(make(),{type:'club-invest',target:'stadium'});
 for(let step=0;step<90&&!s.clubBasic.pricingStart;step++){
  const v=C.clubBasic(s),p=v.advanced.projects[0];
  const a=p?.ready&&v.canManage?{type:'club-complete',project:p.id}:C.simulationStep(s).action||C.progression(s).action;
  s=C.commandCurrent(s,a);
 }
 const raw=C.pack(s),n=C.unpack(raw);
 assert.equal(JSON.parse(raw).format,'mf-r25.10.52-pricing1');assert.equal(C.pack(n),raw);
 const c=n.clubBasic,first=c.events[c.pricingStart-1];
 assert.equal(first.kind,'match');assert.equal(first.home,true);
 assert.equal(C.clubBasic(n).capacity,2000);
 c.pricingStart=c.events.findIndex(e=>e.kind==='project')+1;assert.throws(()=>H.validate(n));
});
