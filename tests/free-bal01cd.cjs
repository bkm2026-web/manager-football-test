const assert=require('node:assert/strict');
const C=require('../js/r23-career'), M=require('../js/r23-match');
const opts={country:'ROU',manager:'QA',name:'Test Club',color:'#114433',seed:42,inauguralWorldVersion:1,nationalBlockVersion:5,globalCapitalVersion:1,globalEconomyVersion:1,clubAppealVersion:1,tacticDepthVersion:1};
const career=enabled=>C.createCurrent(enabled?{...opts,balanceCD:1}:opts);
const go=(s,type,p={})=>C.commandCurrent(s,{type,...p});
const advance=s=>C.commandCurrent(s,C.simulationStep(s).action||C.progression(s).action);
assert.throws(()=>C.createCurrent({...opts,balanceCD:2}),/balanceCD/);
assert.throws(()=>C.createCurrent({...opts,tacticDepthVersion:undefined,balanceCD:1}),/balanceCD/);
function play(enabled,formation){
 let s=career(enabled);
 for(let i=0;i<15&&!s.match;i++){
  if(s.phase==='ready'&&formation)s=go(s,'formation',{formation});
  s=advance(s);
 }
 assert.ok(s.match);
 const m=C.unpack(C.pack(s)).match;
 assert.equal(m.balanceCD,enabled?1:undefined);
 M.validateBasic(m);
 return M.spatialFrames(m);
}
for(const shape of ['4-4-2','3-5-2','5-3-2']){
 const old=play(false,shape),now=play(true,shape);
 assert.ok(now.length);
 assert.notDeepEqual(now[0].positions,old[0].positions);
}
assert.deepEqual(play(false),play(true));
function training(enabled,intensity){
 let s=go(career(enabled),'team-intensity',{intensity});
 for(let day=0;day<7;day++)s=go(s,'training-week',{day,session:'technical'});
 const id=C.user(s).players.find(p=>!s.lineup.includes(p.id)).id;
 const initial=s.squad.trainingEvolution.throughDay;
 for(let i=0;i<20&&s.squad.trainingEvolution.throughDay===initial;i++)s=advance(s);
 const p=C.user(s).players.find(p=>p.id===id);
 return {load:s.squad.players[id].training.load,energy:p.energy};
}
const old=training(false,'intense'),now=training(true,'intense'),normal=training(true,'normal');
assert.ok(now.load<old.load&&now.load>normal.load,JSON.stringify({old,now,normal}));
assert.equal(now.energy,old.energy);
assert.ok(now.energy<normal.energy);
console.log({old,now,normal});
