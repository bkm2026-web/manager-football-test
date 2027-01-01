// Run in a separate process before loading the career engine.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {run} from './audit-mgmt27.mjs';
const load=createRequire(import.meta.url),file=load.resolve('../js/r23-match.js'),M=load(file);
assert.ok(!load.cache[load.resolve('../js/r23-career.js')]);
const counts={home:0,away:0};
load.cache[file].exports={...M,create(...args){
 const game=M.create(...args),policy=args[9];
 if(policy?.venue!=='league'||policy.assistantMode!=='auto')return game;
 const home=policy.managedId===args[0].id;
 assert.equal(policy.managedId,args[home?0:1].id);
 const runMatch=m=>{
  const result=M.advance(m,'full');
  assert.equal(M.minute(result),90);
  return {events:result.events,stats:M.stats(result),rng:result.rng};
 };
 const expected=runMatch(game);
 for(const id of [args[home?1:0].id,'__ai__']){
  const engine={...policy,managedId:id};
  if(id==='__ai__')delete engine.assistantMode;
  // AI defaults have already been applied. Preserve both effective plans.
  const replay=M.create(...args.slice(0,4),game.home.plan,game.away.plan,...args.slice(6,9),engine);
  assert.deepEqual(runMatch(replay),expected);
 }
 counts[home?'home':'away']++;
 return game;
}};
try{
 const {rows:[r]}=run('.','trial','ROU123',1);
 assert.equal(counts.home,r.games/2);
 assert.equal(counts.away,r.games/2);
 console.log(JSON.stringify({key:'ROU123',season:1,...counts,replays:r.games*2}));
}finally{load.cache[file].exports=M;}
