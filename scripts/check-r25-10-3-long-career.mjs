// Real cumulative careers; same deterministic policy across runtime versions.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve,join} from 'node:path';
import {createHash} from 'node:crypto';
import {writeFileSync,mkdirSync,readFileSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
const require=createRequire(import.meta.url),[root='.',country='AND',seedText='42',yearsText='20',out='/tmp/mfw-audit3',resumeFile]=process.argv.slice(2),seed=Number(seedText),years=Number(yearsText),base=resolve(root);
const C=require(join(base,'js/r23-career.js')),Z=require(join(base,'js/r24-save-codec.js')),D=require(join(base,'js/r24-competition.js')),Cat=require(join(base,'js/r23-catalog.js')),Q=require(join(base,'js/r24-squad.js'));
assert.ok(global.gc,'run with --expose-gc');mkdirSync(out,{recursive:true});
let s=resumeFile?C.unpack(readFileSync(resumeFile,'utf8')):C.create({country,seed,manager:'QA',name:'FC Audit III',color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1}),commands=0,leagueMatches=0,cupMatches=0,cups=0,foreignSeasons=0,promotions=0;
const go=(type,p={})=>{try{s=C.command(s,{type,...p});commands++;}catch(e){console.error(JSON.stringify({country,seed,season:C.seasonNumber(s),round:s.round,phase:s.phase,type,p,error:e.message}));throw e;}};
const start=performance.now(),opening=C.seasonNumber(s);assert.equal(s.country,country);assert.equal(s.seed,seed);if(!resumeFile){go('advanced-enable');const junior=C.academy(s).players.find(x=>x.player.role!=='GK');go('academy-promote',{id:junior.player.id});const p=C.user(s).players.find(p=>p.id===junior.player.id);go('player-training',{id:p.id,focus:'skill-'+Q.development(s,p).aptitude});go('club-invest',{target:'scout'});const o=C.market(s).offers.find(o=>o.scouting?.canInitial);go('scout-order',{id:o.player.id,mode:'initial'});}
const snapshots=new Set([1,5,10,15,20,years]);
for(let y=opening;y<=years;y++){
 const t=performance.now();if(!C.clubBasic(s).sponsor)go('club-sponsor',{plan:'local'});
 while(s.phase!=='complete'){
  for(const p of C.clubBasic(s).advanced.projects.filter(x=>x.ready))go('club-complete',{project:p.id});
  if(C.fixture(s)){go('start');go('advance',{mode:'period'});assert.equal(s.phase,'report');leagueMatches++;}else go('bye');go('next');
 }
 while(C.worldView(s).next.length){go('cup-open',{kind:C.worldView(s).next[0]});while(s.world.current.status!=='complete'){const phase=s.world.current.status;if(phase==='report'&&s.world.current.match)cupMatches++;go(phase==='ready'?'cup-kickoff':phase==='live'?'cup-advance':'cup-next',phase==='live'?{mode:'period'}:{});}cups++;}
 go('season');assert.equal(C.seasonNumber(s),y+1);assert.equal(C.advancedIntegration(s).filter(x=>x.active).length,9);assert.equal(s.academy.players.length,8);
 const summary=C.worldAdvanced(s);assert.equal(summary.completedSeasons,y);assert.equal(summary.lastPromotions,summary.lastRelegations);promotions+=summary.lastPromotions;foreignSeasons+=Cat.countries.filter(x=>x.code!==country).reduce((n,c)=>n+c.divisions.length,0);
 for(const c of Cat.countries.filter(x=>x.code!==country)){const ds=D.worldMembership(s,c),ids=ds.flatMap(x=>x.ids);assert.equal(new Set(ids).size,c.divisions.reduce((n,x)=>n+x.clubs.length,0));assert.ok(ds.every((x,i)=>x.ids.length===c.divisions[i].clubs.length));}
 assert.equal(s.finance.balance,s.finance.openingCash+s.finance.entries.reduce((n,e)=>n+e.amount,0));assert.equal(new Set(s.finance.entries.map(e=>e.id)).size,s.finance.entries.length);
 const raw=C.pack(s),compact=Z.compress(raw);s=C.unpack(Z.expand(compact));assert.equal(C.pack(s),raw);
 if(snapshots.has(y)){writeFileSync(join(out,`${country}-${y}.json`),raw);writeFileSync(join(out,`${country}-${y}.compact.json`),compact);}
 global.gc();const mem=process.memoryUsage();console.log(JSON.stringify({country,seed,season:y,commands,leagueMatches,cupMatches,cups,foreignSeasons,promotions,portableBytes:Buffer.byteLength(raw),compactBytes:Buffer.byteLength(compact),portableUnits:raw.length,compactUnits:compact.length,heapUsed:mem.heapUsed,rss:mem.rss,cash:s.finance.balance,wageArrears:C.finance(s).wageArrears,operationsArrears:C.finance(s).operationsArrears,sha256:createHash('sha256').update(raw).digest('hex'),ms:Math.round(performance.now()-t)}));
}
console.log(JSON.stringify({status:'PASS',country,seed,opening,years,commands,leagueMatches,cupMatches,cups,foreignSeasons,promotions,elapsedMs:Math.round(performance.now()-start)}));
