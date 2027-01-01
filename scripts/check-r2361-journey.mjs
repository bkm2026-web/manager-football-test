// Real match-kernel journeys, with scripted recruitment and explicit optional cup entry.
// Compare domestic state against the R23.6 snapshot (no cups in comparison branch).
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import C from '../js/r23-career.js';
import M from '../js/r23-match.js';
import Legacy from '../tests/fixtures/r236-career.cjs';
const cmd=(s,type,rest={})=>C.command(s,{type,...rest});
const domestic=s=>{const x=M.clone(s);delete x.rev;delete x.world;return x;};
const report={node:process.version,scope:'Natural simulated matches, scripted recruitment and selection; no forced domestic scores in these three trajectories',cases:[],parity:{seasons:0,states:0},cupRestores:0,clubReappearances:0,retainedPlayers:0,renewedPlayers:0,repeatMeetings:0,multiAssociationCups:0,maxSaveBytes:0};
for(const country of ['CAN','GIB','AND']){
 const config={country,seed:2026,manager:'Manager QA',name:'FC Visul Meu',color:'#15803d'};let s=C.create(config),b=Legacy.create(config),rows=[],cups=[],domesticMatches=0,managerMatches=0,signs=0;const previous=new Map();
 function parity(){assert.deepEqual(domestic(s),domestic(b));report.parity.states++;}
 function both(type,rest={}){s=cmd(s,type,rest);b=Legacy.command(b,{type,...rest});parity();}
 parity();
 for(let n=1;n<=8;n++){
  while(s.phase!=='complete'){
   const v=C.market(s);if(v.open){const o=v.offers.filter(o=>o.cost<=v.budget).map(o=>({o,p:C.user(s).players.filter(p=>p.role===o.player.role).sort((a,b)=>M.quality(a)-M.quality(b))[0]})).sort((a,b)=>(M.quality(b.o.player)-M.quality(b.p))-(M.quality(a.o.player)-M.quality(a.p)))[0];if(o&&M.quality(o.o.player)>M.quality(o.p)){both('market-sign',{id:o.o.player.id,out:o.p.id});signs++;}}
   both('recommend');if(C.fixture(s)){both('start');both('finish',{plan:s.tactics});}else both('bye');both('next');
  }
  report.parity.seasons++;const r=C.summary(s);rows.push(r);domesticMatches+=s.results.flat().length;managerMatches+=r.played;console.log(country,n,'tier',r.tier,'rank',r.rank,'pts',r.points,'eligible',C.worldView(s).next.join(','));
  if(country==='CAN'&&n===5&&process.argv[3])writeFileSync(process.argv[3],C.pack(s));
  while(C.worldView(s).next.length){const kind=C.worldView(s).next[0];const before=domestic(s),raw=C.pack(s);s=cmd(s,'cup-open',{kind});assert.equal(C.pack(C.unpack(raw)),raw);assert.deepEqual(domestic(s),before);let actions=0;
   const entrants=s.world.current.teams;const byCountry=new Map();for(const t of entrants)byCountry.set(t.country,(byCountry.get(t.country)||0)+1);assert.ok([...byCountry.values()].every(n=>n<=2));if([...byCountry.values()].some(n=>n===2))report.multiAssociationCups++;
   for(const t of entrants.filter(t=>t.country!==country)){const old=previous.get(t.id),known=C.clubHistory(s,t.id);if(known.last)report.repeatMeetings++;if(old&&old.season<n){report.clubReappearances++;const ids=new Map(t.players.map(p=>[p.id,p]));for(const p of old.players){const q=ids.get(p.id);if(q){assert.equal(q.name,p.name);assert.equal(q.role,p.role);assert.equal(q.age,p.age+n-old.season);report.retainedPlayers++;}else report.renewedPlayers++;}assert.equal(known.retained,t.players.filter(p=>old.players.some(q=>q.id===p.id)).length);}previous.set(t.id,{season:n,players:M.clone(t.players)});}
   report.maxSaveBytes=Math.max(report.maxSaveBytes,Buffer.byteLength(C.pack(s)));
   while(s.world.current.status!=='complete'){const c=s.world.current,type=c.status==='ready'?'cup-kickoff':c.status==='live'?'cup-advance':'cup-next';const raw=C.pack(s);const restored=C.unpack(raw);assert.equal(C.pack(restored),raw);const next=cmd(restored,type,{mode:'step'});assert.equal(C.pack(next),C.pack(cmd(s,type,{mode:'step'})));s=next;report.cupRestores++;report.maxSaveBytes=Math.max(report.maxSaveBytes,Buffer.byteLength(C.pack(s)));assert.deepEqual(domestic(s),before);assert.ok(++actions<=30);}
   const c=s.world.current,winner=c.rounds.at(-1)[0].winner,own=c.rounds.flat().filter(f=>[f.home,f.away].includes(C.USER));cups.push({season:n,kind,winner,won:winner===C.USER,played:own.length,fixtures:c.rounds.flat().length,externalQualifyingFixtures:c.qualifiers.reduce((x,q)=>x+q.rounds.flat().length,0),rounds:c.rounds});console.log('  ',kind,'played',own.length,'winner',winner);parity();
  }
  both('season');report.maxSaveBytes=Math.max(report.maxSaveBytes,Buffer.byteLength(C.pack(s)));
 }
 assert.deepEqual(s.world?.history.map(h=>h.kind)||[],cups.map(c=>c.kind));report.cases.push({country,seed:2026,rows,domesticMatches,managerMatches,signs,cups});
}
writeFileSync(process.argv[2],JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({parity:report.parity,cupRestores:report.cupRestores,clubReappearances:report.clubReappearances,retainedPlayers:report.retainedPlayers,renewedPlayers:report.renewedPlayers,repeatMeetings:report.repeatMeetings,multiAssociationCups:report.multiAssociationCups,maxSaveBytes:report.maxSaveBytes,cases:report.cases.map(({country,domesticMatches,managerMatches,signs,cups})=>({country,domesticMatches,managerMatches,signs,cups:cups.map(({rounds,...x})=>x)}))},null,2));
