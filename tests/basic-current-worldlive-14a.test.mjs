import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import B from '../js/r24-calendar.js';
import K from '../js/r24-core.js';
import L from '../js/r24-local-session.js';

const opts={country:'AND',manager:'QA',name:'Migration QA',color:'#15803d',seed:42,inauguralWorldVersion:1,globalCapitalVersion:1,globalEconomyVersion:1};
const flags=['nationalBlockFromSeason','nationalInterleaveFromSeason','continentalInterleaveFromSeason','continentalAIFromSeason','followOnFromSeason'];
const upgrade={type:'season',calendarUpgrade:5};
function boundary(year){
 let s=C.createCurrent(opts);
 for(let i=0;i<600;i++){
  const p=C.progression(s);
  if(C.seasonNumber(s)===year&&p.action.type==='season')return s;
  s=C.commandCurrent(s,p.action);
 }
 throw Error('season boundary not reached');
}
function archives(a,b,year){
 assert.deepEqual(a.journey.history.slice(0,year),b.journey.history.slice(0,year));
 assert.deepEqual(a.competitionBasic.seasons.slice(0,year),b.competitionBasic.seasons.slice(0,year));
 assert.deepEqual(a.foreignCupArchive.seasons.slice(0,year),b.foreignCupArchive.seasons.slice(0,year));
 for(const k of ['history','continentalRecords','globalRecords'])assert.deepEqual((a.world?.[k]||[]).filter(h=>h.season<=year),(b.world?.[k]||[]).filter(h=>h.season<=year));
 for(let y=1;y<=year;y++){
  assert.deepEqual(C.competitionTimeline(a,y),C.competitionTimeline(b,y));
  assert.deepEqual(C.competitionWorldLeagueDates(a,'ROU',y,1),C.competitionWorldLeagueDates(b,'ROU',y,1));
 }
}
test('WLIVE-14A: legal migration is atomic, keeps historical archives, and synchronizes the next complete season',()=>{
 const s=boundary(1),raw=C.pack(s),old=C.commandCurrent(s,{type:'season'});
 assert.ok(C.calendarUpgradeAvailable(s));assert.throws(()=>C.command(s,upgrade),/calendarUpgrade/);
 const values=new Map();let reject=false;
 const adapter={getItem:k=>values.get(k)??null,setItem:(k,v)=>{if(reject)throw Error('quota');values.set(k,v)},removeItem:k=>values.delete(k)};
 const slot=L.forCurrentSlot(adapter,1),other=L.forCurrentSlot(adapter,2);
 slot.commit(null,s);other.commit(null,C.createCurrent({...opts,name:'Other QA'}));const protectedRaw=other.raw();
 reject=true;assert.throws(()=>slot.apply(raw,upgrade),/quota/);assert.equal(slot.raw(),raw);
 reject=false;const result=slot.apply(raw,upgrade),next=result.state;
 assert.equal(next.rev,s.rev+1);assert.equal(C.seasonNumber(next),2);assert.equal(slot.raw(),C.pack(next));assert.equal(other.raw(),protectedRaw);
 assert.deepEqual(flags.map(k=>next[k]),[2,2,2,2,2]);assert.equal(C.pack(s),raw);
 assert.deepEqual(result.facts.filter(f=>f.type==='competition.calendar.synchronized'),[{type:'competition.calendar.synchronized',season:2}]);
 archives(next,old,1);
 assert.equal(C.pack(C.unpack(C.pack(next))),C.pack(next));
 assert.throws(()=>C.commandCurrent(next,upgrade),/calendarUpgrade/);
 const w='qa:upgraded-season',ctx=K.legacyAuthority(w).context(K.FOUNDER);
 let v=next,steps=0,worldRounds=0,receipts=0;
 while(C.seasonNumber(v)===2&&steps++<150){
  const a=C.progression(v).action,oldDay=B.clock(v).day;
  const r=K.executeCurrent(v,K.intent(w,v.rev,'step:'+steps,a),ctx);v=r.nextState;
  assert.ok(B.clock(v).day>=oldDay);assert.equal(v.finance.throughDay,B.clock(v).day);
  if(a.type==='world-next'){worldRounds++;receipts+=r.facts.filter(f=>f.type==='fixture.finalized').length;}
 }
 assert.equal(C.seasonNumber(v),3);assert.ok(worldRounds>0&&receipts>0);archives(v,old,1);
 assert.equal(C.pack(C.unpack(C.pack(v))),C.pack(v));
 console.log('WLIVE-14A migrated season',JSON.stringify({steps,worldRounds,receipts}));
});
test('WLIVE-14A: later boundary, original replay path, and strict activation guard',()=>{
 const fresh=C.createCurrent(opts);assert.equal(C.calendarUpgradeAvailable(fresh),false);
 assert.throws(()=>C.commandCurrent(fresh,upgrade),/calendarUpgrade/);
 assert.throws(()=>C.commandCurrent(fresh,{type:'kickoff',calendarUpgrade:5,mode:'full'}),/calendarUpgrade/);
 const s=boundary(2),plain=C.commandCurrent(s,{type:'season'}),next=C.commandCurrent(s,upgrade);
 assert.equal(plain.followOnFromSeason,undefined);assert.equal(C.seasonNumber(next),3);
 assert.deepEqual(flags.map(k=>next[k]),[3,3,3,3,3]);archives(next,plain,2);
 const native=C.createCurrent({...opts,nationalBlockVersion:5});assert.equal(C.calendarUpgradeAvailable(native),false);
 assert.equal(native.followOnFromSeason,1);
 assert.equal(C.calendarUpgradeAvailable(C.createCurrent({...opts,inauguralWorldVersion:undefined})),false);
 const tampered=JSON.parse(JSON.stringify(next));tampered.followOnFromSeason=2;assert.throws(()=>C.validate(tampered));
});
