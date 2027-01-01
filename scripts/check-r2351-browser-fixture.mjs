// Controlled strong-squad fixture. Not a natural progression or evidence of normal difficulty.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import C from '../js/r23-career.js';
import M from '../js/r23-match.js';
for(let seed=1;seed<=24;seed++){
 let s=C.create({country:'GIB',seed,manager:'Manager QA',name:'FC Visul Meu',color:'#15803d'});
 const ids=[C.USER,...s.teams.map(t=>t.id).filter(id=>id!==C.USER)];
 s.results=s.schedule.map(rs=>rs.map(f=>({...f,h:ids.indexOf(f.home)<ids.indexOf(f.away)?2:0,a:ids.indexOf(f.away)<ids.indexOf(f.home)?2:0})));s.round=s.schedule.length;s.phase='complete';
 for(const p of C.user(s).players)for(const k of ['pace','pass','defend','finish','save','stamina'])p[k]=95;
 s=C.command(s,{type:'cup-open',kind:'elite'});
 while(s.world.current.status!=='complete'){const c=s.world.current;s=C.command(s,{type:c.status==='ready'?'cup-kickoff':c.status==='live'?'cup-advance':'cup-next',mode:'period'});}
 if(s.world.current.rounds.at(-1)[0].winner===C.USER){assert.deepEqual(C.worldView(s).next,['super','world']);writeFileSync(process.argv[2],C.pack(s));console.log('Controlled Elite winner fixture, seed',seed);break;}
 if(seed===24)throw Error('No controlled winner');
}
