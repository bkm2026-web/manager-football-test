import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import B from '../js/r24-calendar.js';
import Catalog from '../js/r23-catalog.js';

const opts={country:'AND',manager:'QA',name:'Continental Interleave QA',color:'#15803d',seed:42,inauguralWorldVersion:1,nationalBlockVersion:3};
const isContinental=k=>['elite','federation','horizon','regional'].includes(k);
function next(s){const c=s.world?.current;return c&&c.status!=='complete'?c.status==='ready'?{type:'cup-kickoff',mode:'full'}:c.status==='report'?{type:'cup-next'}:{type:'cup-advance',mode:'full'}:s.phase==='ready'?{type:C.fixture(s)?'kickoff':'bye',mode:'full'}:s.phase==='report'?{type:'next'}:C.worldNavigation(s).next.length?{type:'cup-open',kind:C.worldNavigation(s).next[0]}:{type:'season'};}
test('WLIVE-12B.4B2: reserved late continental windows for all divisions',()=>{
 for(const country of Catalog.countries)for(const d of country.divisions)for(const clubs of [d.clubs.length,d.clubs.length+1])for(const year of [1,2,4]){
  const n=2*(clubs+(clubs%2)-1),s={nationalBlockFromSeason:1,nationalInterleaveFromSeason:1,continentalInterleaveFromSeason:1,journey:{season:year},schedule:{length:n}};
  const league=Array.from({length:n},(_,i)=>B.leagueDay(s,i)),national=Array.from({length:3},(_,i)=>B.cupDate(s,'national',i)),cont=Array.from({length:7},(_,i)=>B.cupDate(s,'elite',i));
  const all=[...league,...national,...cont].sort((a,b)=>a-b);
  assert.ok(all.every((d,i)=>!i||d-all[i-1]>=3));assert.ok(cont.every(d=>d<league.at(-1)&&d>league[Math.min(Math.floor(n/2)+2,n-1)]));assert.equal(league.at(-1),(year-1)*365+308);
 }
});
test('WLIVE-12B.4B2: managed calendar and checkpoint across a qualified career',()=>{
 let s=C.createCurrent(opts),steps=0,managed=0,suspensions=0,between=0,kind=null;const results=new Map();
 // Existing QA strength fixture; not a change to the live difficulty.
 for(const p of C.user(s).players){for(const k of ['pace','pass','defend','finish','save','stamina'])p[k]=90;s.squad.players[p.id].potential=95;}C.validate(s);
 while(C.seasonNumber(s)<3&&steps++<350){
  const prev=s,a=next(s),day=B.clock(s).day;
  s=C.commandCurrent(s,a);
  assert.ok(B.clock(s).day>=day);
  if(C.seasonNumber(s)===2){
   kind??=C.continentalBerths(s,s.country,2)?.entries.find(b=>b.id===C.USER)?.kind;
   assert.ok(kind,'QA club must earn an actual S2 berth');
   const c=s.world?.current,p=s.world?.pendingContinental;
   if(isContinental(c?.kind)){
    assert.equal(s.phase,'ready');assert.ok(s.round<s.schedule.length);
    assert.ok(B.clock(s).day<B.leagueDay(s,s.round));
    if(c.status==='report'&&prev.world?.current?.status!=='report')managed++;
   }
   if(p){
    assert.ok(!c);assert.ok(!('teams' in p));assert.ok(p.stats.flat().every(q=>!('pace' in q)&&!('pass' in q)));
    if(prev.world?.pendingContinental?.rounds.length!==p.rounds.length){suspensions++;const raw=C.pack(s);s=C.unpack(raw);assert.equal(C.pack(s),raw);}
    if(a.type==='kickoff'||a.type==='bye')between++;
   }
   for(const row of B.calendar(s).filter(x=>isContinental(x.kind)&&x.result)){
    if(results.has(row.id))assert.deepEqual(results.get(row.id),row.result);else results.set(row.id,row.result);
   }
  }
 }
 assert.equal(C.seasonNumber(s),3);assert.ok(managed>=1);assert.ok(suspensions>=1);assert.ok(between>=1);assert.ok(results.size>=1);
 const archived=s.world.history.find(h=>h.season===2&&h.kind===kind);assert.ok(archived);assert.equal(archived.rounds.flat().length,archived.entrants.length-1);assert.equal(JSON.parse(C.pack(s)).format,'mf-r25.10.46-continentalinterleave1');
 console.log('WLIVE-12B.4B2 evidence',JSON.stringify({steps,managed,suspensions,between,kind,archiveMatches:archived.rounds.flat().length}));
});
