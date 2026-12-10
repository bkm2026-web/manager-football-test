// Run both exact runtime versions on the same naturally advanced career.
// Compare full portable bytes and detached market projections, not just totals.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdtempSync,rmSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {execFileSync} from 'node:child_process';
import {performance} from 'node:perf_hooks';
import C from '../js/r23-career.js';
import Q from '../js/r24-squad.js';
const require=createRequire(import.meta.url),base=resolve(process.argv[2]||'../MF-Football-World-R25.10-Repo-Complet.zip'),country=process.argv[3]||'ROU',years=Number(process.argv[4]||3);
const tmp=mkdtempSync(join(tmpdir(),'mfw-audit-'));
try{
 execFileSync('unzip',['-q',base,'js/*','-d',tmp]);const O=require(join(tmp,'js/r23-career.js'));
 const opts={country,seed:42,manager:'QA',name:'FC Audit equivalence',color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1};
 let a=O.create(opts),b=C.create(opts),commands=0,projections=0,oldMs=0,newMs=0;
 function eq(){assert.equal(C.pack(b),O.pack(a));}
 function go(type,p={}){const action={type,...p};let t=performance.now();a=O.command(a,action);oldMs+=performance.now()-t;t=performance.now();b=C.command(b,action);newMs+=performance.now()-t;commands++;eq();}
 function market(){const av=O.market(a),bv=C.market(b);assert.deepEqual(bv,av);projections++;return bv;}
 eq();go('advanced-enable');go('club-sponsor',{plan:'local'});const j=C.academy(b).players[0].player.id;go('academy-promote',{id:j});const p=C.user(b).players.find(p=>p.id===j);go('player-training',{id:j,focus:'skill-'+Q.development(b,p).aptitude});go('player-intensity',{id:j,intensity:'light'});const o=market().offers.find(o=>!o.clubId);go('market-free',{mode:'expand',id:o.player.id,out:null,quote:o.quote,years:3,negotiation:{version:1,feePercent:100,wagePercent:90}});go('scout-order',{id:market().offers[0].player.id,mode:'initial'});go('club-invest',{target:'scout'});
 for(let y=1;y<=years;y++){
  if(!C.clubBasic(b).sponsor)go('club-sponsor',{plan:'local'});
  while(b.phase!=='complete'){
   if(C.clubBasic(b).advanced.projects.some(p=>p.ready)){const p=C.clubBasic(b).advanced.projects.find(p=>p.ready);go('club-complete',{project:p.id});}
   if(b.round===1||b.round===Math.floor(b.schedule.length/2))market();
   go(C.fixture(b)?'start':'bye');while(['live','half'].includes(b.phase))go('advance',{mode:'period'});go('next');
  }
  while(C.worldView(b).next.length){go('cup-open',{kind:C.worldView(b).next[0]});while(b.world.current.status!=='complete'){const phase=b.world.current.status;go(phase==='ready'?'cup-kickoff':phase==='live'?'cup-advance':'cup-next',phase==='live'?{mode:'period'}:{});}}
  go('season');eq();market();console.log(JSON.stringify({country,season:y,commands,projections,bytes:Buffer.byteLength(C.pack(b)),oldMs:Math.round(oldMs),newMs:Math.round(newMs),cash:b.finance.balance}));
 }
 // Interleaved same-state samples after warm-up; medians across batches, no persistent cache.
 const pairs=[['validate',()=>O.validate(a),()=>C.validate(b),20],['market',()=>O.market(a),()=>C.market(b),20],['command start/bye',()=>O.command(a,{type:O.fixture(a)?'start':'bye'}),()=>C.command(b,{type:C.fixture(b)?'start':'bye'}),10]];
 for(const [name,old,next,n] of pairs){for(let i=0;i<5;i++){old();next();}const samples=[[],[]];const f=[old,next];for(let j=0;j<7;j++)for(const k of j%2?[1,0]:[0,1]){const t=performance.now();for(let i=0;i<n;i++)f[k]();samples[k].push((performance.now()-t)/n);}const med=a=>a.slice().sort((x,y)=>x-y)[3];console.log(JSON.stringify({benchmark:name,iterations:n,batches:7,oldMedianMs:med(samples[0]),newMedianMs:med(samples[1]),samples}));}
 console.log(JSON.stringify({status:'PASS',country,years,commands,projections,oldMs:Math.round(oldMs),newMs:Math.round(newMs),byteIdentity:true}));
}finally{rmSync(tmp,{recursive:true,force:true});}
