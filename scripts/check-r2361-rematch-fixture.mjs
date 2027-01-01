// Controlled domestic results to expose an actual repeat cup opponent in the UI.
// International games use the real match kernel. Not a natural league trajectory.
import C from '../js/r23-career.js';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
for(const seed of [2026,42,2917,1,2,3]){
 let s=C.create({country:'CAN',seed,manager:'Manager QA',name:'FC Visul Meu',color:'#15803d'});
 for(let season=1;season<=12;season++){
  const ids=[C.USER,...s.teams.map(t=>t.id).filter(id=>id!==C.USER)];
  s.results=s.schedule.map(rs=>rs.map(f=>({...f,h:ids.indexOf(f.home)<ids.indexOf(f.away)?2:0,a:ids.indexOf(f.away)<ids.indexOf(f.home)?2:0})));s.round=s.schedule.length;s.phase='complete';
  s=C.command(s,{type:'cup-open'});
  while(s.world.current.status!=='complete'){
   const c=s.world.current;if(c.status==='ready'){const f=C.cupFixture(s),opp=f.home===C.USER?f.away:f.home,h=C.clubHistory(s,opp);if(h.last&&h.retained!==null){assert.ok(h.last.season<season);writeFileSync(process.argv[2],C.pack(s));console.log(JSON.stringify({seed,season,opponent:c.teams.find(t=>t.id===opp).name,history:h}));process.exit(0);}}
   s=C.command(s,{type:c.status==='ready'?'cup-kickoff':c.status==='live'?'cup-advance':'cup-next',mode:'period'});
  }
  s=C.command(s,{type:'season'});
 }
}
throw Error('No repeated meeting fixture');
