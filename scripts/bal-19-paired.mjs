// BAL-19 · Independent of the long career paths. Both versions use exactly
// the same fixtures, home/away draw, fresh squads and RNG at kick-off.
// No injuries or transfers carry over from one fixture to the next.
import assert from 'node:assert/strict';
import {M, newCareer, power, mean} from './bal-lib.mjs';

const plans={
  base:{},
  attack:{mentality:'attacking',line:'high',press:'high',tempo:'quick'},
  defend:{mentality:'defensive',line:'low',press:'low',tempo:'slow'},
  mentDef:{mentality:'defensive'},
  f451:{formation:'4-5-1'},
  f352:{formation:'3-5-2'}
};
const groups=['mai slab','egal','mai puternic'];
const basic={home:{blocked:[],restricted:[]},away:{blocked:[],restricted:[]}};
const engine={version:1,calibration:1,spatial:1,realism:1,venue:'league',unified:1,
  tacticDepth:1,balanceCD:1,tacticalContextVersion:1};
const n=Number(process.argv[2]??20);
assert.ok(Number.isInteger(n)&&n>0);
const samples=groups.map(()=>Object.fromEntries(Object.keys(plans).map(k=>[k,[]])));
let rng=1907;
function match(pair,home,seed,base,out){
  const [club,rival]=pair;
  const rivalXI=M.recommend(rival.players,base);
  for(const [key,changes] of Object.entries(plans)){
    const plan=M.checkPlan({...base,...changes}),xi=M.recommend(club.players,plan);
    const args=home?[club,rival,xi,rivalXI,plan,base]:[rival,club,rivalXI,xi,base,plan];
    const points=[false,true].map(updated=>{
      const settings={...engine,managedId:club.id,...(updated?{tacticalShapeVersion:1}:{})};
      const m=M.create(...args,seed,basic,2,settings);
      const [h,a]=M.score(M.advance(m,'full'));
      return h===a?1:(h>a)===home?3:0;
    });
    out[key].push(points);
  }
}
for(let seed=5;seed<5+n;seed++){
  const s=newCareer(seed),strength=s.teams.map(power),pools=groups.map(()=>[]);
  for(const [i,t] of s.teams.entries())for(const [j,r] of s.teams.entries()){
    if(i===j)continue;
    const d=strength[j]-strength[i];
    pools[d< -2?0:d>2?2:1].push([t,r]);
  }
  for(const [index,pool] of pools.entries()){
    assert.ok(pool.length>=6);
    // Stratified sampling by strength, six distinct pairings per group.
    for(let i=0;i<6;i++){
      const pair=pool[Math.floor(pool.length*(i+.5)/6)];
      for(const home of [true,false]){
        rng=(Math.imul(1664525,rng)+1013904223)>>>0;
        match(pair,home,rng,s.tactics,samples[index]);
      }
    }
  }
}
console.log('Puncte/meci, înainte → după. Meciuri per plan și context:',n*12);
for(const [index,group] of samples.entries()){
  console.log('Adversar',groups[index]);
  for(const [key,rows] of Object.entries(group)){
    const ppm=[0,1].map(k=>mean(rows.map(pair=>pair[k])).toFixed(3));
    console.log(key.padEnd(10),ppm.join(' → '));
  }
}
