// Continue a verified checkpoint via real career commands. No injected outcomes.
const C=require('../js/r23-career.js'),Z=require('../js/r24-save-codec.js'),B=require('../js/r24-calendar.js');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{performance}=require('node:perf_hooks');
const [source,goalArg,output]=process.argv.slice(2);if(!source||!output)throw Error('Usage: long.cjs CHECKPOINT TARGET_COMPLETED OUT_DIR');
const goal=+goalArg;fs.mkdirSync(output,{recursive:true});let s=C.unpack(fs.readFileSync(source,'utf8'));let start=C.seasonNumber(s);let commands=0;let times=[];let prior=0;
function go(type,more={}){const t=performance.now();s=C.commandCurrent(s,{type,...more});times.push(performance.now()-t);commands++;}
function finish(){while(s.world?.current&&s.world.current.status!=='complete'){const c=s.world.current;go(c.status==='ready'?'cup-kickoff':c.status==='live'?'cup-advance':'cup-next',{mode:'full'});}}
for(let y=start;y<=goal;y++){
 const t=performance.now();times=[];finish();while(s.phase!=='complete')go(s.phase==='ready'?(C.fixture(s)?'kickoff':'bye'):'next',{mode:'full'});
 let n=0;while(C.worldNavigation(s).next.length){go('cup-open',{kind:C.worldNavigation(s).next[0]});finish();assert.ok(++n<=6);}
 const cal=C.calendar(s),own=cal.filter(x=>x.fixture&&x.result).map(x=>x.day);assert.ok(cal.every(x=>x.seasonDay>=1&&x.seasonDay<=365));assert.equal(new Set(own).size,own.length);const gaps=own.slice(1).map((d,i)=>d-own[i]);
 const season=C.seasonNumber(s);const league=s.results.flat().length;go('season');assert.equal(C.seasonNumber(s),season+1);const rec=[...s.world.history,...(s.world.continentalRecords||[]),...(s.world.globalRecords||[])].filter(q=>q.season===y);const count=rec.reduce((n,q)=>n+q.rounds.flat().length,0);
 const raw=C.pack(s),compact=Z.compress(raw);assert.equal(Z.expand(compact),raw);assert.equal(C.pack(C.unpack(raw)),raw);const ms=performance.now()-t;
 const row={year:y,country:s.country,tier:s.tier,commands:commands-prior,league,cupMatches:count,minGap:gaps.length?Math.min(...gaps):null,standard:Buffer.byteLength(raw),compact:Buffer.byteLength(compact),durationMs:Math.round(ms),medianCommandMs:Math.round(times.sort((a,b)=>a-b)[Math.floor(times.length/2)]),maxCommandMs:Math.round(times.at(-1)),rss:process.memoryUsage().rss};prior=commands;console.log(JSON.stringify(row));fs.appendFileSync(path.join(output,'years.jsonl'),JSON.stringify(row)+'\n');if([10,25,50,goal].includes(y))fs.writeFileSync(path.join(output,`season-${y}.json`),raw);
 if(global.gc)global.gc();
}
