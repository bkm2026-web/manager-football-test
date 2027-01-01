import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import H from '../js/r24-club.js';
import F from '../js/r24-finance.js';
import Z from '../js/r24-save-codec.js';

const make=(country='ROU')=>C.createCurrent({
 country,manager:'Ana',name:'FC Test',color:'#113322',seed:7,globalCapitalVersion:1,globalEconomyVersion:1,
 inauguralWorldVersion:1,nationalBlockVersion:5,clubAppealVersion:1,tacticDepthVersion:1,balanceCD:1,
 pyramidVersion:1,recruitmentVersion:1,retentionVersion:1,tacticalContextVersion:1
});
const choice=(s,passes,outreach)=>({type:'club-community',revision:s.rev,passes,outreach});
const set=(s,passes,outreach)=>C.commandCurrent(s,choice(s,passes,outreach));
const report=s=>H.communityReport(s,H.view(s));
const reload=s=>C.unpack(Z.expand(Z.compress(C.pack(s))));
const next=s=>C.commandCurrent(s,C.simulationStep(s).action||C.progression(s).action);

test('DEV-05 · publicul se repartizează o singură dată, previzualizarea nu modifică salvarea',()=>{
 for(const country of ['ROU','CAN']){
  const s=make(country),raw=C.pack(s),v=H.view(s),r=report(s);
  assert.equal(r.local+r.national+r.international,v.supporters);
  assert.equal(r.options.length,9);
  assert.equal(r.options[0].income,H.stadiumTerms(s,v).current.income);
  const away=structuredClone(s);
  away.clubBasic.events.push({kind:'match',competition:'international'});
  const more=H.communityReport(away,v);
  assert.ok(more.international>r.international);
  assert.equal(C.pack(s),raw);
  assert.equal(v.community,undefined);
 }
 const old=C.createCurrent({country:'ROU',manager:'Ana',name:'Classic',seed:7,color:'#113322'});
 assert.equal(report(old),null);
 assert.throws(()=>set(old,10,'off'),/clubBoundary/);
});

test('DEV-05 · gratuități, transport, parteneri și abonamente respectă capacitatea și tarifele',()=>{
 const s=make();
 for(const n of [250,475,500,8000]){
  const gate=(outreach,passes=0,loyalty=0)=>H.partnerGate(s,n,500,2,5,{outreach,passes,loyalty});
  const base=gate('off'),bus=gate('bus'),school=gate('school'),both=gate('bus',20,100);
  assert.equal(school.income,base.income);
  assert.equal(school.school,Math.min(500-base.attendance,Math.floor(n/12)));
  assert.equal(bus.bus,Math.min(500-base.attendance,Math.floor(n/10)));
  assert.equal(both.attendance,both.publicSeats+25);
  assert.ok(both.attendance<=500);
  assert.equal(both.subscribers,Math.floor(Math.min(475,n)/5));
  assert.equal(both.returning,Math.min(500-base.attendance,Math.floor(n/20)));
  assert.ok(gate('off',20).income<base.income);
  assert.equal(gate('off',0,1).nextLoyalty,0);
  assert.equal(both.nextLoyalty,100);
 }
});

test('DEV-05 · refuză dubluri, versiuni, zile de meci, date financiare și revizii invalide',()=>{
 const s=make(),a=choice(s,10,'school'),changed=C.commandCurrent(s,a);
 for(const args of [[0,'off'],[5,'bus'],['20','off'],[20,'taxi']])assert.throws(()=>set(s,...args),/clubBoundary/);
 assert.throws(()=>C.commandCurrent(s,{...a,loyalty:100}),/clubBoundary/);
 assert.throws(()=>C.commandCurrent(changed,choice(s,20,'bus')),/clubBoundary/);
 assert.throws(()=>set(changed,10,'school'),/clubBoundary/);
 const live=C.commandCurrent(s,{type:'kickoff',mode:'step',assistantMode:'manual'});
 assert.throws(()=>set(live,20,'school'),/clubBoundary/);
 for(const patch of [{version:2},{passes:-1},{outreach:'taxi'},{income:3000}]){
  const copy=structuredClone(changed);
  Object.assign(copy.clubBasic.events.at(-1),patch);
  assert.throws(()=>C.validate(copy),/clubState/);
 }
});

test('DEV-05 · abonamentele se decontează la meci, fidelitatea se păstrează la reîncărcare',()=>{
 let s=make();
 s=C.commandCurrent(s,{type:'club-partners',percent:5,revision:s.rev});
 const cash=C.finance(s).balance,prior=F.outlook(s);
 const q=report(s).options.find(x=>x.passes===10&&x.outreach==='school');
 const diff=q.income-H.stadiumTerms(s,H.view(s)).current.income;
 s=reload(set(s,10,'school'));
 assert.equal(C.finance(s).balance,cash);
 assert.equal(F.nextSeason(s,s.tier,s.teams.length).gate,q.income*(s.teams.length-1));
 const other=s.teams.find(t=>t.id!==C.USER).id;
 const estimate=C.matchCrowd(s,C.USER,other),before=H.view(s);
 const demand=H.matchAttendance(before.supporters,before.capacity,false,estimate.boost);
 assert.equal(estimate.attendance,H.partnerGate(s,demand,before.capacity,before.ticketBase,5,before.community).attendance);
 assert.equal(F.outlook(s).receipts-prior.receipts,prior.home*diff);
 assert.equal(H.stadiumTerms(s,H.view(s)).current.income,q.income);
 for(let i=0;i<60&&!H.view(s).lastAttendance;i++)s=next(s);
 const v=H.view(s),g=v.lastAttendance;
 assert.equal(g.partners,25);
 assert.equal(g.community.loyalty,4);
 assert.ok(g.community.school>0&&g.community.subscribers>0);
 assert.equal(v.community.loyalty,4);
 assert.deepEqual(s.finance.entries.filter(e=>e.id==='gate:'+g.id).map(e=>e.amount),[g.income]);
 const off=reload(set(s,0,'off'));
 assert.deepEqual(H.view(off).lastAttendance,g);
 assert.deepEqual(off.finance.entries,s.finance.entries);
 assert.equal(report(off).current.loyalty,4);
});
