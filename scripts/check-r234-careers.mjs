// Usage: node scripts/check-r234-careers.mjs EXTRACTED_R233_ROOT OUTPUT.json
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {createRequire} from 'node:module';
import C from '../js/r23-career.js';
import M from '../js/r23-match.js';
import Catalog from '../js/r23-catalog.js';
const require=createRequire(import.meta.url),old=require(resolve(process.argv[2],'js/r23-career.js'));
const report={node:process.version,scope:'Exact R23.3 parity without signings; synthetic three-season R23.4 recruitment policy, not financial realism or retention',cases:[],opening:{cases:0,offers:0,minAffordable:8}};
for(const seed of [42,2026,2917])for(const c of Catalog.countries){const s=C.create({country:c.code,seed,manager:'QA',name:'FC QA R234',color:'#15803d'}),v=C.market(s),n=v.offers.filter(o=>o.cost<=v.budget).length;assert.ok(n>0);report.opening.cases++;report.opening.offers+=v.offers.length;report.opening.minAffordable=Math.min(report.opening.minAffordable,n);}
const cmd=(s,type,rest={})=>C.command(s,{type,...rest});
for(const [country,seed] of [['AND',2026],['ROU',42],['CAN',2917]]){
 const args={country,seed,manager:'QA Manager',name:'FC Parity QA',color:'#15803d'};let a=old.create(args),b=C.create(args),compared=0,parityMatches=0;
 function parity(){const raw=old.pack(a);assert.equal(C.pack(b),raw);assert.equal(C.pack(C.unpack(raw)),raw);C.market(b);assert.equal(C.pack(b),raw);compared++;}
 function advance(action){a=old.command(a,action);b=C.command(b,action);parity();}
 parity();
 for(let season=1;season<=2;season++){
  while(a.phase!=='complete'){
   if(old.fixture(a)){advance({type:'start'});advance({type:'finish',plan:a.tactics});parityMatches++;}else advance({type:'bye'});
   advance({type:'next'});
  }
  if(season===1)advance({type:'season'});
 }
 let s=C.create(args),rows=[],restores=0,signs=0,midSigns=0,userMatches=0,fixtures=0;
 for(let season=1;season<=3;season++){
  let opening=0,mid=0;const receipts=[];
  while(s.phase!=='complete'){
   assert.equal(s.phase,'ready');const v=C.market(s);const w=v.window;
   if(v.open&&((w===0&&!opening)||(w===1&&!mid))){
    const o=v.offers.filter(o=>o.cost<=v.budget).sort((a,b)=>a.cost-b.cost||a.player.id.localeCompare(b.player.id))[0];
    if(o){const p=C.user(s).players.filter(p=>p.role===o.player.role).sort((a,b)=>M.quality(a)-M.quality(b))[0];const before=C.seasonPlayers(s).find(x=>x.id===p.id);const other=s.teams.filter(t=>t.id!==C.USER);const rng=s.rng;
     s=cmd(s,'market-sign',{id:o.player.id,out:p.id});assert.deepEqual(s.teams.filter(t=>t.id!==C.USER),other);assert.equal(s.rng,rng);assert.equal(C.market(s).budget,v.budget-o.cost);assert.deepEqual(C.seasonPlayers(s).find(x=>x.id===p.id),before);assert.equal(C.user(s).players.length,18);M.checkXI(C.user(s).players,s.lineup);signs++;if(w===0)opening++;else{mid++;midSigns++;}receipts.push({round:s.round,window:w,cost:o.cost,outMinutes:before.minutes,in:o.player.id,out:p.id});
     const raw=C.pack(s);s=C.unpack(raw);assert.equal(C.pack(s),raw);restores++;
    }
   }
   if(C.fixture(s)){s=cmd(s,'kickoff');userMatches++;while(['live','half'].includes(s.phase)){const raw=C.pack(s),r=C.unpack(raw);assert.equal(C.pack(r),raw);restores++;s=cmd(r,'advance');}}
   else s=cmd(s,'bye');
   s=cmd(s,'next');
   const ps=C.seasonPlayers(s),r=C.summary(s);assert.equal(ps.reduce((n,p)=>n+p.goals,0),r.gf);assert.equal(ps.reduce((n,p)=>n+p.minutes,0),990*r.played);assert.equal(new Set(ps.map(p=>p.id)).size,ps.length);
  }
  const r=C.summary(s),v=C.market(s);fixtures+=s.results.flat().length;assert.equal(v.initial-v.budget,receipts.reduce((n,t)=>n+t.cost,0));rows.push({...r,initial:v.initial,remaining:v.budget,signings:receipts});const ps=C.seasonPlayers(s),ts=M.clone(s.market?.transfers||[]);if(season<3){s=cmd(s,'season');assert.deepEqual(s.journey.history.at(-1).players,ps);assert.deepEqual(s.journey.history.at(-1).transfers,ts);assert.equal(s.market.budget,s.market.initial);assert.equal(s.market.transfers.length,0);}
 }
 report.cases.push({country,seed,paritySeasons:2,compared,parityMatches,marketSeasons:3,signs,midSigns,userMatches,fixtures,restores,seasons:rows});
}
writeFileSync(process.argv[3],JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({opening:report.opening,cases:report.cases.map(({seasons,...x})=>x)},null,2));
