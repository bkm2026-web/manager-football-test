// Usage: node scripts/check-r233-parity.mjs EXTRACTED_R232_ROOT OUTPUT.json
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {createRequire} from 'node:module';
import C from '../js/r23-career.js';
import M from '../js/r23-match.js';
const require=createRequire(import.meta.url),old=require(resolve(process.argv[2],'js/r23-career.js'));
const report={node:process.version,scope:'R23.2 archive fast-path exact bytes; R23.3 stepped path with deliberate interventions, no claims of calibrated balance or retention',cases:[]};
for(const [country,seed] of [['AND',2026],['ROU',42],['CAN',2917]]){
 const args={country,seed,manager:'QA Manager',name:'FC Parity QA',color:'#15803d'};let a=old.create(args),b=C.create(args),compared=0,played=0,rounds=0;
 function parity(){const raw=old.pack(a);assert.equal(C.pack(b),raw);assert.equal(C.pack(C.unpack(raw)),raw);compared++;}
 function advance(action){a=old.command(a,action);b=C.command(b,action);parity();}
 parity();
 for(let season=1;season<=2;season++){
  while(a.phase!=='complete'){
   if(old.fixture(a)){advance({type:'start'});advance({type:'finish',plan:a.tactics});played++;}else advance({type:'bye'});
   rounds++;advance({type:'next'});
  }
  if(season===1)advance({type:'season'});
 }
 let s=C.create(args),liveMatches=0,liveRounds=0,changes=0,restores=0,fixtures=0;
 for(let season=1;season<=2;season++){
  while(s.phase!=='complete'){
   if(C.fixture(s)){
    s=C.command(s,{type:'kickoff'});liveMatches++;
    while(['live','half'].includes(s.phase)){
     const m=s.match,k=C.userSide(s),t=M.minute(m),plan={...m[k].plan};let substitutions=[];
     if(t===15)plan.press='high';if(t===60)plan.press='low';
     if(t===45){const slot=8,side=m[k],p=side.players.find(p=>p.role===M.roles[slot]&&!side.used.includes(p.id));if(p)substitutions=[{slot,in:p.id}];}
     const raw=C.pack(s),r=C.unpack(raw);assert.equal(C.pack(r),raw);restores++;const next=C.command(r,{type:'advance',plan,changes:substitutions});assert.deepEqual(next.match.events.slice(0,m.events.length),m.events);changes+=next.match.events.slice(m.events.length).filter(e=>e.type==='tactic'||e.type==='sub').length;s=next;
    }
   }else s=C.command(s,{type:'bye'});
   liveRounds++;s=C.command(s,{type:'next'});
  }
  const rows=C.table(s);fixtures+=s.results.flat().length;assert.equal(rows.reduce((n,r)=>n+r.gf,0),rows.reduce((n,r)=>n+r.ga,0));for(const team of s.teams){const r=rows.find(x=>x.id===team.id);assert.equal(team.players.reduce((n,p)=>n+p.minutes,0),r.p*90*11);assert.equal(team.players.reduce((n,p)=>n+p.goals,0),r.gf);assert.equal(r.pts,3*r.w+r.d);}
  if(season===1)s=C.command(s,{type:'season'});
 }
 report.cases.push({country,seed,legacySeasons:2,compared,played,rounds,liveSeasons:2,liveMatches,liveRounds,fixtures,changes,restores});
}
writeFileSync(process.argv[3],JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
