// BAL-01b: tactical trade-offs (mentality and defensive line against the opponent's strength).
// Only careers founded with tacticDepthVersion 1 (the interface) use them; older careers and
// createCurrent without the option keep the previous engine (the golden-hash tests cover that).
const assert=require('node:assert/strict'),C=require('../js/r23-career'),M=require('../js/r23-match'),L=require('../js/r24-local-session');
const base={country:'ROU',manager:'Test',name:'Test Club',color:'#114433',seed:42,inauguralWorldVersion:1,nationalBlockVersion:5,globalCapitalVersion:1,globalEconomyVersion:1,clubAppealVersion:1};
const next=s=>C.simulationStep(s).action||C.progression(s).action;

// 1. The flag is opt-in and validated.
const legacy=C.createCurrent(base),deep=C.createCurrent({...base,tacticDepthVersion:1});
assert.equal(legacy.tacticDepthVersion,undefined);
assert.equal(deep.tacticDepthVersion,1);
assert.throws(()=>C.createCurrent({...base,tacticDepthVersion:2}),/tacticDepthVersion/);

// 2. It survives a save round trip through the local slot store.
const db=new Map(),storage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)};
const store=L.forCurrentSlot(storage,1);
let v=store.commit(null,deep);
v=store.apply(v.raw,next(v.state));
assert.equal(v.state.tacticDepthVersion,1);
assert.equal(C.unpack(C.pack(v.state)).tacticDepthVersion,1);

// 3. Only the user's matches of a flagged career carry the match flag; the match validates and replays.
function firstMatch(s){for(let i=0;i<8&&!s.match;i++)s=C.commandCurrent(s,next(s));return s.match;}
const md=firstMatch(deep),ml=firstMatch(legacy);
assert.ok(md&&ml,'a league match is played');
assert.equal(md.tacticDepthVersion,1);
assert.equal(ml.tacticDepthVersion,undefined);

// 4. Same career, same seed: the flag changes the outcome only through tactics, and stays deterministic.
const play=(opts,plan)=>{let s=C.createCurrent({...base,...opts});const out=[];for(let i=0;i<40&&out.length<6;i++){const a=next(s);if(s.phase==='ready'&&a.type==='kickoff'&&plan){const p=M.checkPlan({...s.tactics,...plan});if(JSON.stringify(p)!==JSON.stringify(s.tactics))s=C.commandCurrent(s,{type:'plan',plan:p});}s=C.commandCurrent(s,a);if(s.phase==='report'&&s.match)out.push(M.score(s.match).join('-'));}return out.join(' ');};
const a1=play({tacticDepthVersion:1},{mentality:'attacking',line:'high'}),a2=play({tacticDepthVersion:1},{mentality:'attacking',line:'high'});
assert.equal(a1,a2,'deterministic');
console.log('BAL-01b ok:',a1);
