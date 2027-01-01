// Real match-kernel journeys, not controlled scores. Optional save output for isolated browser fixture.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {createRequire} from 'node:module';
import C from '../js/r23-career.js';
import M from '../js/r23-match.js';
const require=createRequire(import.meta.url),old=require(resolve(process.argv[2],'js/r23-career.js'));
const create=(country,seed)=>C.create({country,seed,manager:'Manager QA',name:'FC Visul Meu',color:'#15803d'});
const cmd=(s,type,rest={})=>C.command(s,{type,...rest});
const play=(api,s)=>api.command(api.fixture(s)?api.command(api.command(s,{type:'start'}),{type:'finish',plan:s.tactics}):api.command(s,{type:'bye'}),{type:'next'});
const withoutWorld=s=>{const x=M.clone(s);delete x.rev;delete x.world;return x;};
const report={node:process.version,scope:'Natural simulated title paths with scripted recruitment and XI recommendation; not human retention or real-world calibration',cases:[],parity:{seasons:0,states:0}};
for(const country of ['CAN','GIB','AND']){
 let s=create(country,2026),b=old.create({country,seed:2026,manager:'Manager QA',name:'FC Visul Meu',color:'#15803d'}),rows=[],domesticMatches=0,managerMatches=0,signs=0,restores=0,cupMatches=0;
 function parity(){assert.equal(C.pack(s),old.pack(b));report.parity.states++;}
 function both(type,rest={}){s=cmd(s,type,rest);b=old.command(b,{type,...rest});parity();}
 parity();
 for(let n=1;n<=12;n++){
  while(s.phase!=='complete'){
   const v=C.market(s);if(v.open){const o=v.offers.filter(o=>o.cost<=v.budget).map(o=>({o,p:C.user(s).players.filter(p=>p.role===o.player.role).sort((a,b)=>M.quality(a)-M.quality(b))[0]})).sort((a,b)=>(M.quality(b.o.player)-M.quality(b.p))-(M.quality(a.o.player)-M.quality(a.p)))[0];if(o&&M.quality(o.o.player)>M.quality(o.p)){both('market-sign',{id:o.o.player.id,out:o.p.id});signs++;}}
   both('recommend');s=play(C,s);b=play(old,b);parity();
  }
  report.parity.seasons++;const r=C.summary(s);rows.push(r);domesticMatches+=s.results.flat().length;managerMatches+=r.played;console.log(country,n,'tier',r.tier,'rank',r.rank,'pts',r.points);
  if(C.worldView(s).qualified){
   if(country==='CAN'&&process.argv[4])writeFileSync(process.argv[4],C.pack(s));
   const before=s,raw=C.pack(s);s=cmd(s,'cup-open');assert.equal(C.pack(before),raw);assert.deepEqual(withoutWorld(s),withoutWorld(before));
   while(s.world.current.status!=='complete'){const c=s.world.current;if(c.status==='ready')cupMatches++;const type=c.status==='ready'?'cup-kickoff':c.status==='live'?'cup-advance':'cup-next';const raw=C.pack(s);s=C.unpack(raw);assert.equal(C.pack(s),raw);restores++;s=cmd(s,type,{mode:'step'});assert.deepEqual(withoutWorld(s),withoutWorld(before));}
   const w=s.world.current,final=w.rounds.at(-1)[0],played=w.rounds.flat().filter(r=>r.home===C.USER||r.away===C.USER);assert.equal(played.length,cupMatches);s=cmd(s,'season');b=old.command(b,{type:'season'});assert.deepEqual(withoutWorld(s),withoutWorld(b));assert.equal(s.world.history[0].winner,final.winner);report.cases.push({country,seed:2026,rows,domesticMatches,managerMatches,signs,restores,cupMatches,entrants:w.teams.map(({id,name,country,rating})=>({id,name,country,rating})),rounds:w.rounds,winner:final.winner,archiveAndNextSeason:true});break;
  }
  both('season');
 }
 assert.equal(report.cases.at(-1)?.country,country,'No title earned within 12 seasons');
}
writeFileSync(process.argv[3],JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({parity:report.parity,cases:report.cases.map(({rows,rounds,entrants,...x})=>({...x,seasons:rows.length}))},null,2));
