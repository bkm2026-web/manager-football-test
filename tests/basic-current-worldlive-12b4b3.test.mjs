import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import B from '../js/r24-calendar.js';
import L from '../js/r24-local-session.js';
import Z from '../js/r24-save-codec.js';
const opts={country:'AND',manager:'QA',name:'Continental AI QA',color:'#15803d',seed:42,inauguralWorldVersion:1,nationalBlockVersion:4,globalCapitalVersion:1,globalEconomyVersion:1};
const kinds=['elite','federation','horizon','regional'];
const specs=[['EU','elite'],['EU','federation'],['EU','horizon'],...['SA','NA','AF','AS','OC'].map(r=>[r,'regional'])];
const next=s=>{const c=s.world?.current;return c&&c.status!=='complete'?c.status==='ready'?{type:'cup-kickoff',mode:'full'}:c.status==='report'?{type:'cup-next'}:{type:'cup-advance',mode:'full'}:s.phase==='ready'?{type:C.fixture(s)?'kickoff':'bye',mode:'full'}:s.phase==='report'?{type:'next'}:C.worldNavigation(s).next.length?{type:'cup-open',kind:C.worldNavigation(s).next[0]}:{type:'season'};};
function frontier(s){const c=s.world?.current;return B.clock(s).day-(c?['report','complete'].includes(c.status)?0:1:['report','complete'].includes(s.phase)?0:1);}
test('WLIVE-12B.4B3: real AI rounds persisted and visible only when due, two seasons with managed qualification',()=>{
 const map=new Map(),adapter={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 let s=C.createCurrent(opts),steps=0,managed=0,restores=0,receipts=0,peakBytes=0,partialDays=0,compactBytes=0,store=L.forCurrentSlot(adapter,1);
 // Existing strength fixture is QA-only. Qualification itself is earned normally.
 for(const p of C.user(s).players){for(const k of ['pace','pass','defend','finish','save','stamina'])p[k]=90;s.squad.players[p.id].potential=95;}C.validate(s);
 let saved=store.commit(null,s);const unique=new Set(),seenResults=new Map();
 while(C.seasonNumber(saved.state)<3&&steps++<350){
  const prev=saved.state,a=next(prev),oldDay=B.clock(prev).day;saved=store.apply(saved.raw,a);s=saved.state;
  const year=C.seasonNumber(s);assert.ok(B.clock(s).day>=oldDay);assert.equal(s.finance.throughDay,B.clock(s).day);
  for(const f of saved.facts.filter(x=>x.type==='fixture.finalized')){
   const id=JSON.stringify(f.fixture),p=JSON.parse(f.fixture.id);assert.ok(!unique.has(id));unique.add(id);
   if(/^cup:(EU|SA|NA|AF|AS|OC):/.test(p[1]))receipts++;
  }
  if(year===3)break;
  const managedKind=C.continentalBerths(s,s.country,year)?.entries.find(b=>b.id===C.USER)?.kind;
  if(year===2)assert.ok(managedKind,'QA fixture must earn a real berth');
  if(s.world?.current?.status==='report'&&kinds.includes(s.world.current.kind)&&prev.world?.current?.status!=='report')managed++;
  const through=frontier(s),pending=s.world?.pendingContinentalAI||[];
  if(pending.length){
   partialDays++;peakBytes=Math.max(peakBytes,saved.raw.length);
   for(const p of pending){assert.ok(!('teams' in p));assert.ok(p.stats.flat().every(q=>q.length===5));}
   if(prev.world?.pendingContinentalAI?.map(q=>q.rounds.length).join(',')!==pending.map(q=>q.rounds.length).join(',')){
    store=L.forCurrentSlot(adapter,1);const raw=saved.raw;saved=store.read();assert.equal(saved.raw,raw);assert.equal(C.pack(saved.state),raw);restores++;
    const bad=JSON.parse(JSON.stringify(s));bad.world.pendingContinentalAI[0].rounds.pop();assert.throws(()=>C.validate(bad));
    if(!compactBytes){const packed=Z.compress(raw);assert.equal(Z.expand(packed),raw);assert.equal(C.pack(C.unpack(Z.expand(packed))),raw);compactBytes=packed.length;}
   }
  }
  for(const [r,k] of specs){
   if(r===C.competitionRegion(s.country)&&k===managedKind)continue;
   const v=C.competitionWorldCups(s,k,year,r,s.country)[0];assert.ok(v);
   const expected=v.days.filter(d=>d<=through).length;
   assert.equal(v.rounds.length,expected);
   assert.equal(!!v.winner,expected===v.days.length);
   v.rounds.forEach((round,i)=>{for(const f of round){
    const key=[year,r,k,i,f.home,f.away].join(':');
    if(seenResults.has(key))assert.deepEqual(seenResults.get(key),f);else seenResults.set(key,f);
   }});
  }
 }
 assert.equal(C.seasonNumber(s),3);assert.equal(JSON.parse(saved.raw).format,'mf-r25.10.47-continentalai1');
 assert.ok(managed>=1);assert.ok(restores>=2);assert.ok(partialDays>=2);assert.ok(compactBytes>0);
 assert.equal(s.world.pendingContinentalAI,undefined);
 const completed=s.world.continentalRecords.filter(q=>kinds.includes(q.kind));
 const matches=completed.reduce((n,q)=>n+q.rounds.flat().length,0);
 assert.equal(completed.length,15);assert.equal(receipts,matches);assert.equal(seenResults.size,matches);
 console.log('WLIVE-12B.4B3 evidence',JSON.stringify({steps,managed,restores,partialDays,archives:completed.length,matches,receipts,peakBytes,compactBytes}));
});
