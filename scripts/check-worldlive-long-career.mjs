// WLIVE-09B: cumulative production-profile career, not fabricated checkpoints.
// Run: node scripts/check-worldlive-long-career.mjs AND 42 100 /tmp/mfw-worldlive
// Optional fifth argument: exact portable snapshot from a previous checkpoint.
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import {performance} from 'node:perf_hooks';
import C from '../js/r23-career.js';
import Z from '../js/r24-save-codec.js';
import G from '../js/r25-current-google.js';
import S from '../js/r23-slots.js';
import Catalog from '../js/r23-catalog.js';
const [country='AND',seedText='42',yearsText='100',out='/tmp/mfw-worldlive',resume]=process.argv.slice(2);
const seed=Number(seedText),years=Number(yearsText);
assert.ok(Number.isSafeInteger(years)&&years>=1&&years<=100);
mkdirSync(out,{recursive:true});
let s=resume?C.unpack(readFileSync(resume,'utf8')):C.createCurrent({country,manager:'QA',name:'Long Career QA',seed,color:'#15803d',globalCapitalVersion:1,globalEconomyVersion:1,inauguralWorldVersion:1});
assert.equal(s.country,country);assert.equal(s.seed,seed);assert.equal(s.inauguralWorldVersion,1);
const go=(type,p={})=>{s=C.commandCurrent(s,{type,...p});};
const cup=()=>{for(let i=0;s.world?.current&&s.world.current.status!=='complete';i++){assert.ok(i<40);const status=s.world.current.status;go(status==='ready'?'cup-kickoff':status==='live'?'cup-advance':'cup-next',{mode:'full'});}};
const checkpoints=new Set([1,5,10,25,50,100,years]);
for(let y=C.seasonNumber(s);y<=years;y++){
 const start=performance.now();cup();
 for(let i=0;s.phase!=='complete';i++){assert.ok(i<120);go(s.phase==='ready'?(C.fixture(s)?'kickoff':'bye'):'next',{mode:'full'});}
 for(let i=0;C.worldNavigation(s).next.length;i++){assert.ok(i<12);go('cup-open',{kind:C.worldNavigation(s).next[0]});cup();}
 go('season');assert.equal(C.seasonNumber(s),y+1);
 assert.equal(s.competitionBasic.seasons.length,y);
 const raw=C.pack(s),packedBytes=Buffer.byteLength(raw);
 const measure={season:y,simulationMs:Math.round(performance.now()-start),packedBytes,archiveBytes:Buffer.byteLength(JSON.stringify(s.foreignCupArchive||{}))};
 if(checkpoints.has(y)){
  const t=performance.now();const compact=Z.compress(raw);measure.compressMs=Math.round(performance.now()-t);
  const u=performance.now();assert.equal(Z.expand(compact),raw);assert.equal(C.pack(C.unpack(Z.expand(compact))),raw);measure.roundTripMs=Math.round(performance.now()-u);
  measure.compactBytes=Buffer.byteLength(compact);
  const a=s.foreignCupArchive;assert.equal(a.seasons.length,y-a.fromSeason+1);
  for(const c of Catalog.countries.filter(c=>c.code!==country)){const v=C.competitionWorldCups(s,'national',y,C.competitionRegion(c.code),c.code)[0];assert.ok(v?.winner&&v.source==='worldNationalArchive');assert.equal(v.rounds.flat().length,7);}
  try{measure.cloudBytes=Buffer.byteLength(G.snapshot(compact,S,Z).payload);measure.cloudEligible=true;}catch(e){if(e.message!=='cloudSize')throw e;measure.cloudEligible=false;}
  writeFileSync(join(out,'season-'+y+'.json'),raw);writeFileSync(join(out,'season-'+y+'.compact.json'),compact);
 }
 console.log(JSON.stringify(measure));
}
