import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import H from '../js/r24-club.js';
import F from '../js/r24-finance.js';
import B from '../js/r24-calendar.js';
import Z from '../js/r24-save-codec.js';
import L from '../js/r24-local-session.js';

const make=(country='ROU')=>C.createCurrent({
 country,manager:'Ana',name:'FC Test',color:'#113322',seed:7,globalCapitalVersion:1,globalEconomyVersion:1,
 inauguralWorldVersion:1,nationalBlockVersion:5,clubAppealVersion:1,tacticDepthVersion:1,balanceCD:1,
 pyramidVersion:1,recruitmentVersion:1,retentionVersion:1,tacticalContextVersion:1
});
const choose=(s,percent)=>({type:'club-partners',percent,revision:s.rev});
const change=(s,percent)=>C.commandCurrent(s,choose(s,percent));
const next=s=>C.commandCurrent(s,C.simulationStep(s).action||C.progression(s).action);
const reload=s=>C.unpack(Z.expand(Z.compress(C.pack(s))));
const report=s=>H.stadiumTerms(s,H.view(s));

test('DEV-04 · tariful de grup umple locuri libere și reduce încasarea la capacitate maximă',()=>{
 for(const country of ['ROU','CAN']){
  const s=make(country);
  const a=H.partnerGate(s,250,500,2,5);
  assert.deepEqual([a.publicSeats,a.partners,a.attendance],[250,25,275]);
  assert.ok(a.income>H.ticketRevenue(s,250,2));
  assert.equal(a.income,H.ticketRevenue(s,275,2)-Math.round(H.ticketRevenue(s,275,2)*25/550));
  for(const n of [500,2000,8000,12000,100000]){
   const full=H.partnerGate(s,n+300,n,3,5);
   assert.equal(full.partners,Math.min(100,n*.05));
   assert.equal(full.publicSeats+full.partners,n);
   assert.equal(full.attendance,n);
   assert.ok(full.income<H.ticketRevenue(s,n,3));
   assert.equal(H.partnerGate(s,n,n,3).income,H.ticketRevenue(s,n,3));
  }
 }
});

test('DEV-04 · previzualizarea e gratuită, alegerea se salvează și poate fi anulată',()=>{
 const s=make(),raw=C.pack(s),offer=report(s);
 assert.equal(offer.current.percent,0);
 assert.deepEqual(offer.options.map(x=>x.partners),[0,10,25]);
 assert.equal(C.pack(s),raw);
 const map=new Map(),session=L.forCurrentSlot({
  getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)
 },1);
 const r=session.restore(raw,true),saved=session.apply(r.raw,choose(s,2));
 assert.deepEqual(report(session.read().state).current,offer.options[1]);
 assert.equal(C.finance(saved.state).balance,C.finance(s).balance);
 assert.equal(report(reload(change(saved.state,0))).current.percent,0);
 assert.equal(C.pack(C.unpack(raw)),raw);
 const legacy=C.createCurrent({country:'ROU',manager:'Ana',name:'Classic',seed:7,color:'#113322'});
 assert.equal(report(legacy),null);
 assert.throws(()=>change(legacy,2),/clubBoundary/);
});

test('DEV-04 · comenzile invalide, în timpul meciului sau cu revizie veche sunt respinse',()=>{
 const s=make();
 for(const percent of [0,1,6,'5',-2,null])assert.throws(()=>change(s,percent),/clubBoundary/);
 assert.throws(()=>C.commandCurrent(s,{...choose(s,5),income:1000}),/clubBoundary/);
 const enabled=change(s,2);
 assert.throws(()=>C.commandCurrent(enabled,choose(s,5)),/clubBoundary/);
 const live=C.commandCurrent(enabled,{type:'kickoff',mode:'step',assistantMode:'manual'});
 assert.throws(()=>change(live,5),/clubBoundary/);
 for(const patch of [{percent:3},{percent:0},{version:2},{income:3000}]){
  const copy=structuredClone(enabled);
  Object.assign(copy.clubBasic.events.at(-1),patch);
  assert.throws(()=>C.validate(copy),/clubState/);
 }
});

test('DEV-04 · scenariul urmărește calendarul, serviciile, extinderea și întreținerea reală',()=>{
 const s=change(make(),5),v=H.view(s),r=report(s),f=F.outlook(s);
 assert.equal(r.home,19);
 assert.equal(r.dues,Math.floor(B.SEASON_DAYS/30));
 assert.equal(r.current.net,r.current.gross*r.home);
 assert.equal(r.current.attendance,v.commercial.attendance);
 assert.equal(r.current.income*f.home+f.dues*F.leagueTerms(s.tier,s.teams.length,0,s).income,f.receipts);
 assert.equal(r.expanded.net-r.current.net,v.stadiumProjection.annualNet);
 assert.equal(r.serviceChange.receipts,v.services.perHome);
 assert.equal(r.serviceChange.maintenance,v.services.upkeep);
 assert.equal(r.serviceChange.net-r.current.net,v.services.perHome*r.home-r.dues*v.services.upkeep);
 assert.equal(r.expanded.seats,v.nextCapacity);
});

test('DEV-04 · încasări reale, fără dublare, după recepția serviciilor și schimbarea procentului',()=>{
 let s=make();
 s=C.commandCurrent(s,{type:'club-sponsor',plan:'attendance'});
 s=C.commandCurrent(s,{type:'club-invest',target:'services'});
 s=change(s,5);
 for(let i=0;i<60&&!H.view(s).advanced.projects[0].ready;i++)s=next(s);
 const p=H.view(s).advanced.projects[0];
 s=C.commandCurrent(s,{type:'club-complete',project:p.id});
 assert.equal(report(s).current.maintenance,H.view(s).services.upkeep);
 for(let i=0;i<40&&!H.view(s).lastAttendance?.servicesIncome;i++)s=next(s);
 const last=H.view(s).lastAttendance,entries=s.finance.entries.filter(e=>e.id.endsWith(':'+last.id));
 assert.equal(last.partners,25);
 assert.equal(last.servicesIncome,H.serviceReceipt(last.attendance,s));
 assert.ok(last.sponsorBonus>0);
 for(const [kind,value] of [['gate',last.income],['sponsorAttendance',last.sponsorBonus],['matchdayIncome',last.servicesIncome]]){
  assert.deepEqual(entries.filter(x=>x.kind===kind).map(x=>x.amount),[value]);
 }
 const changed=reload(change(s,0));
 assert.deepEqual(H.view(changed).lastAttendance,last);
 assert.deepEqual(changed.finance.entries,s.finance.entries);
 const tampered=structuredClone(changed);
 tampered.clubBasic.events.find(e=>e.kind==='partners').percent=2;
 assert.throws(()=>C.validate(tampered));
});

test('DEV-04 · extinderea achitată schimbă oferta numai după recepție',()=>{
 let s=change(make(),5);
 const before=report(s),cost=H.view(s).investments.find(x=>x.target==='stadium').cost;
 const cash=C.finance(s).balance;
 s=C.commandCurrent(s,{type:'club-invest',target:'stadium'});
 assert.equal(C.finance(s).balance,cash-cost);
 assert.equal(report(s).current.seats,before.current.seats);
 for(let i=0;i<60&&!H.view(s).advanced.projects[0].ready;i++)s=next(s);
 const p=H.view(s).advanced.projects[0];
 s=reload(C.commandCurrent(s,{type:'club-complete',project:p.id}));
 const r=report(s);
 assert.equal(r.current.seats,before.expanded.seats);
 assert.equal(r.current.partners,before.expanded.partners);
 assert.equal(r.current.maintenance,before.expanded.maintenance);
 assert.equal(H.upkeepSchedule(s)(H.view(s).advanced.day+1),r.current.maintenance);
});
