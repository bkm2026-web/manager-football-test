// One natural, synthetic AND career; same legacy commands vs actual Career Session.
// This is an early measurement, not full B21 nor a physical-device benchmark.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
import C from '../js/r23-career.js';
import L from '../js/r24-local-session.js';
const m=new Map(),storage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};
const local=L.forSlot(storage,1),base=C.create({country:'AND',manager:'QA',name:'FC Long Foundation QA',color:'#15803d',seed:2026});
let prev=C.pack(base),s=base,n=0,fixtures=0,legacyMs=0,sessionMs=0,checkpoints=[];
local.commit(null,base);
function go(action){
  const t=performance.now();const expected=C.command(s,action),raw=C.pack(expected);legacyMs+=performance.now()-t;
  const t2=performance.now();const r=local.apply(prev,action);sessionMs+=performance.now()-t2;
  assert.equal(r.raw,raw);assert.equal(r.state.rev,s.rev+1);fixtures+=r.facts.filter(f=>f.type==='fixture.finalized').length;
  s=r.state;prev=r.raw;n++;
}
const end=Number(process.argv[3]||10);
for(let year=1;year<=end;year++){
  // Exercise tactical state, recruitment and season transition, not forced victories.
  go({type:'formation',formation:year%2?'4-4-2':'3-5-2'});
  const market=C.market(s),offer=market.offers.find(o=>o.cost<=market.budget);if(offer)go({type:'market-sign',id:offer.player.id,out:C.user(s).players.find(p=>p.role===offer.player.role).id});
  while(s.phase!=='complete'){
    if(s.phase==='ready')go({type:C.fixture(s)?'start':'bye'});
    else if(s.phase==='half')go({type:'finish',plan:s.match[C.userSide(s)].plan});
    else if(s.phase==='report')go({type:'next'});else throw Error(s.phase);
  }
  // Cups are optional in this scenario, and independently covered in unit tests.
  go({type:'season'});
  if([1,5,10,25,end].includes(year))checkpoints.push({completedSeasons:year,transitions:n,domesticResults:fixtures,saveBytes:Buffer.byteLength(prev),legacyMs:Math.round(legacyMs),sessionMs:Math.round(sessionMs)});
  if(year%5===0)console.log('PASS natural seasons',year,'transitions',n,'save bytes',Buffer.byteLength(prev));
}
assert.equal(C.seasonNumber(s),end+1);
writeFileSync(process.argv[2],JSON.stringify({seed:2026,country:'AND',node:process.version,scope:'Natural domestic simulation; optional international cups skipped; exact C.command + pack vs local session, synthetic memory, no wall clock affecting gameplay',checkpoints},null,2)+'\n');
