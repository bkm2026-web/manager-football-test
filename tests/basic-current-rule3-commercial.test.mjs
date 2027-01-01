import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import H from '../js/r24-club.js';
import F from '../js/r24-finance.js';
import Z from '../js/r24-save-codec.js';
import L from '../js/r24-local-session.js';
import S from '../js/r23-slots.js';
const make=()=>C.createCurrent({country:'AND',manager:'QA',name:'Commercial QA',seed:42,color:'#15803d'});
const go=(s,type,p={})=>C.commandCurrent(s,{type,...p});
const sign=(s,plan='attendance')=>go(s,'club-sponsor',{plan});
const receipt=s=>s.finance.entries.filter(e=>e.kind==='sponsorAttendance');
const round=s=>go(C.fixture(s)?go(s,'kickoff',{mode:'full'}):go(s,'bye'),'next');
const format=s=>JSON.parse(C.pack(s)).format;
test('Commercial: three alternatives, actual calendar comparison, locked terms and version discrimination',()=>{
 const s=make(),raw=C.pack(s),v=C.clubBasic(s),q=v.commercial,r=v.reputation;
 assert.deepEqual(v.sponsors.map(x=>x.plan),['local','attendance','performance']);
 assert.deepEqual(v.sponsors.map(x=>x.period),[250+r,200+r,125+r]);assert.deepEqual(v.sponsors.map(x=>x.win),[0,0,125]);
 assert.equal(q.reference.day,s.clubBasic.openingDay);assert.equal(q.reference.supporters,v.supporters);assert.equal(q.reference.reputation,v.reputation);assert.deepEqual(q.recentHome,[]);assert.deepEqual(q.revenue,{tickets:0,services:0,total:0});
 assert.equal(q.dues,12);assert.equal(q.home,s.teams.length-1);assert.equal(q.offers[1].example,q.offers[1].floor+q.home*H.attendanceReceipt(q.attendance));
 assert.equal(H.attendanceReceipt(10000),125);assert.equal(H.attendanceReceipt(3),0);
 const a=sign(s);assert.equal(format(a),'mf-r25.10.40-commercial1');assert.deepEqual(a.finance,s.finance);assert.equal(a.rng,s.rng);assert.deepEqual(a.teams,s.teams);assert.equal(C.clubBasic(a).supporters,v.supporters);
 assert.equal(C.clubBasic(a).sponsor.period,200+r);assert.throws(()=>sign(a,'local'),/clubSponsor/);
 assert.equal(C.pack(C.unpack(C.pack(a))),C.pack(a));assert.equal(Z.expand(Z.compress(C.pack(a))),C.pack(a));
 assert.equal(format(sign(s,'local')),format(s));assert.equal(format(sign(s,'performance')),format(s));
 assert.equal(C.pack(s),raw);assert.equal(F.outlook(a).receipts-F.outlook(s).receipts,q.dues*(200+r));
});
test('Commercial: actual gate, no away/retroactive receipt, locked rates, existing services coexist',()=>{
 // Recreate a pre-UAT11 unsigned career to verify late-signing and historical receipts, not an impossible new-career policy state.
 let s=make();s=go(s,'club-invest',{target:'services'});while(!C.clubBasic(s).services.pending.ready){s=C.command(s,C.fixture(s)?{type:'kickoff',mode:'full',assistantMode:'auto'}:{type:'bye'});s=C.command(s,{type:'next'});}s=go(s,'club-complete',{project:C.clubBasic(s).services.pending.id});
 assert.equal(C.clubBasic(s).sponsor,null);
 assert.ok(s.finance.entries.some(e=>e.kind==='gate'));const pre=s,rate=200+C.clubBasic(s).reputation;
 s=sign(s);assert.equal(receipt(s).length,0);let home=0,away=0,control=pre;
 while(s.phase==='ready'&&(!home||!away)){
  const fixture=C.fixture(s),before=receipt(s).length;
  if(fixture){const p=go(s,'kickoff',{mode:'full'}),q=go(control,'kickoff',{mode:'full'});assert.deepEqual(p.match,q.match);s=go(p,'next');control=go(q,'next');
   if(fixture.home===s.clubId){home++;assert.equal(receipt(s).length,before+1);const e=receipt(s).at(-1),gate=s.finance.entries.find(e=>e.id===receipt(s).at(-1).id.replace('club-attendance:','gate:'));assert.equal(e.amount,H.attendanceReceipt(gate.amount/2));assert.equal(e.day,gate.day);assert.ok(s.finance.entries.some(x=>x.id===e.id.replace('club-attendance:','services:')));}
   else{away++;assert.equal(receipt(s).length,before);}
  }else{s=round(s);control=round(control);}
 }
 assert.ok(home&&away);assert.equal(C.clubBasic(s).supporters,C.clubBasic(control).supporters);assert.equal(C.clubBasic(s).sponsor.period,rate);
 assert.equal(C.clubBasic(s).commercial.received.bonus,receipt(s).reduce((n,e)=>n+e.amount,0));
 const observed=C.clubBasic(s).commercial,actual=s.finance.entries.filter(e=>e.day>=observed.reference.day),sum=kind=>actual.filter(e=>e.kind===kind).reduce((n,e)=>n+e.amount,0);
 assert.equal(observed.revenue.tickets,sum('gate'));assert.equal(observed.revenue.services,sum('matchdayIncome'));assert.equal(observed.revenue.total,sum('gate')+sum('matchdayIncome')+sum('sponsorIncome')+sum('sponsorWin')+sum('sponsorAttendance'));
 assert.ok(observed.recentHome.length&&observed.recentHome.length<=6);assert.ok(observed.recentHome.every((m,i,all)=>m.attendance<=m.capacity&&(!i||all[i-1].day>=m.day)&&s.finance.entries.some(e=>e.id==='gate:'+m.id&&e.amount===m.income&&e.day===m.day)));
 assert.equal(observed.recentHome[0].attendance,C.clubBasic(s).lastAttendance.attendance);
 for(const mutate of [n=>{n.finance.entries.find(e=>e.kind==='sponsorAttendance').amount++;n.finance.balance++;},n=>{const e=n.finance.entries.find(e=>e.kind==='sponsorAttendance');n.finance.entries.splice(n.finance.entries.indexOf(e),1);n.finance.balance-=e.amount;},n=>{const e=n.finance.entries.find(e=>e.kind==='sponsorAttendance');n.finance.entries.splice(n.finance.entries.indexOf(e),0,{...e});n.finance.balance+=e.amount;}]){const n=structuredClone(s);mutate(n);assert.throws(()=>C.validate(n),/financeState/);}
 assert.equal(s.finance.balance,s.finance.entries.reduce((n,e)=>n+e.amount,s.finance.openingCash));assert.equal(C.pack(C.unpack(C.pack(s))),C.pack(s));
});
test('Commercial: expiry, no new-season bonus before new signing, portable and compact slots',()=>{
 const base=make(),raw=C.pack(base),m=new Map([[S.key(2),raw],[S.key(3),raw]]),adapter={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)},slot=L.forCurrentSlot(adapter,1);
 const before=slot.restore(raw,true),signed=slot.apply(before.raw,{type:'club-sponsor',plan:'attendance'});assert.equal(JSON.parse(signed.raw).format,Z.DEFLATE_FORMAT);assert.equal(S.portable(signed.raw),C.pack(signed.state));assert.equal(m.get(S.key(2)),raw);assert.equal(m.get(S.key(3)),raw);
 let s=signed.state;while(s.phase==='ready')s=round(s);
 while(C.worldView(s).next.length){s=go(s,'cup-open',{kind:C.worldView(s).next[0]});while(s.world.current.status!=='complete'){const phase=s.world.current.status;s=go(s,phase==='ready'?'cup-kickoff':phase==='live'?'cup-advance':'cup-next',phase==='report'?{}:{mode:'full'});}}
 const priorHome=C.clubBasic(s).commercial.recentHome;assert.ok(priorHome.length>0&&priorHome.length<=6);
 s=go(s,'season');assert.equal(C.clubBasic(s).sponsor,null);const after=C.clubBasic(s),newQ=after.commercial;assert.equal(newQ.reference.day,366);assert.equal(newQ.reference.supporters,after.supporters);assert.equal(newQ.reference.reputation,after.reputation);assert.deepEqual(newQ.recentHome,priorHome);assert.equal(newQ.revenue.total,0);assert.equal(format(s),'mf-r25.10.40-commercial1');
 const dues=s.finance.entries.filter(e=>e.kind==='sponsorIncome');assert.equal(dues.length,12);assert.ok(dues.every(e=>e.day<=365));const prev=receipt(s).length;
 while(s.phase==='ready'&&C.fixture(s)?.home!==s.clubId)s=round(s);
 assert.equal(C.fixture(s)?.home,s.clubId);s=round(s);assert.equal(receipt(s).length,prev);
 assert.equal(C.pack(C.unpack(C.pack(s))),C.pack(s));
});
