import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import B from '../js/r24-calendar.js';
import L from '../js/r24-local-session.js';
import Slots from '../js/r23-slots.js';

const opts={country:'AND',manager:'QA',name:'Restart QA',color:'#15803d',seed:42,globalCapitalVersion:1,globalEconomyVersion:1};
const flags=['nationalBlockFromSeason','nationalInterleaveFromSeason','continentalInterleaveFromSeason','continentalAIFromSeason','followOnFromSeason'];
const advance=s=>C.commandCurrent(s,C.progression(s).action);
function adapter(){const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};}
function check(s,policy){
 const a=adapter(),slot=L.forCurrentSlot(a,1),other=L.forCurrentSlot(a,2);
 const protectedRaw=other.commit(null,C.createCurrent({...opts,name:'Protected QA'})).raw;
 const saved=slot.commit(null,s),next=slot.restart(saved.raw,true).state;
 const expected=C.createCurrent({...opts,...(policy===null?{}:{inauguralWorldVersion:1,...(policy?{nationalBlockVersion:policy}:{})})});
 assert.equal(C.pack(next),C.pack(expected));
 assert.equal(C.seasonNumber(next),1);assert.equal(B.clock(next).day,1);
 assert.equal(next.globalCapitalVersion,1);assert.equal(next.globalEconomyVersion,1);
 assert.deepEqual(flags.map(k=>next[k]),flags.map((_,i)=>policy>i?1:undefined));
 assert.equal(other.raw(),protectedRaw);assert.equal(C.pack(slot.read().state),C.pack(next));
 assert.throws(()=>slot.restart(saved.raw,true),/conflict/);
}
test('WLIVE-14B: explicit restart preserves inaugural and all five calendar policies',()=>{
 for(const policy of [null,0,1,2,3,4,5]){
  const s=C.createCurrent({...opts,...(policy===null?{}:{inauguralWorldVersion:1,...(policy?{nationalBlockVersion:policy}:{})})});
  check(advance(s),policy);
 }
});
test('WLIVE-14B: restart after season-boundary upgrade retains calendar 5 from day one',()=>{
 let s=C.createCurrent({...opts,inauguralWorldVersion:1});
 for(let i=0;i<120&&C.progression(s).action.type!=='season';i++)s=advance(s);
 assert.ok(C.calendarUpgradeAvailable(s));s=C.commandCurrent(s,{type:'season',calendarUpgrade:5});
 assert.equal(s.followOnFromSeason,2);check(s,5);
});
