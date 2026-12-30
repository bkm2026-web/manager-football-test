// BAL-13. Observe initial lineups and injury events before match settlement in QA only.
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {deepStrictEqual} from 'node:assert';
import {track} from './bal-d1.mjs';
import {C,M,USER,parallel} from './bal-lib.mjs';

function replay({folder,country,seed,mode,limit,annual}) {
  const key=country+'-'+seed;
  if(!annual)throw Error('BAL-13 necesită rapoarte BAL-09 cu --annual');
  const games=[];
  let finance;
  function onMatch(s,m,day,kind,round){
    const home=m.home.id===USER,side=home?'home':'away';
    const [h,a]=M.score(m);
    const xi=m.origin.sides[side].xi.slice();
    const injuries=m.events.filter(e=>e.side===side&&e.type==='injury').map(({player,days})=>({player,days}));
    games.push({season:C.seasonNumber(s),tier:s.tier,day,kind,round,home,opponent:m[home?'away':'home'].id,
      gf:home?h:a,ga:home?a:h,xi,injuries});
  }
  const run=track({country,seed,mode,limit,annual,onMatch},s=>{
    finance=s.finance.entries.filter(e=>/^(gate|services|club-win|club-attendance):/.test(e.id));
  });
  if(run.error)throw Error(key+' '+run.error);
  writeFileSync(join(folder,key+'.matches.gz'),gzipSync(JSON.stringify({run,games,finance})));
  console.log(key,run.rows.length,'seasons',games.length,'games');
  return run;
}

async function main(){
  const [folder,...files]=process.argv.slice(2);
  if(!folder||!files.length)throw Error('Indică directorul de ieșire și rapoartele BAL-09.');
  mkdirSync(folder,{recursive:true});
  const jobs=[],reference=[],seen=new Set();
  for(const file of files){
    const {schema,runs,annual,limit}=JSON.parse(readFileSync(file,'utf8'));
    if(schema!=='BAL-09'||!runs.length)throw Error('Raport BAL-09 invalid');
    for(const run of runs){
      const {country,seed,mode}=run,key=country+'-'+seed;
      if(!/^[A-Z]{3}$/.test(country)||!Number.isSafeInteger(seed)||seen.has(key)||run.error)throw Error('Start invalid '+key);
      seen.add(key);
      reference.push(run);
      jobs.push({folder,country,seed,mode,annual,limit});
    }
  }
  const results=await parallel(fileURLToPath(import.meta.url),jobs,4);
  deepStrictEqual(results,reference);
  console.log('BAL-09 reproduced',results.length,results.reduce((n,r)=>n+r.rows.length,0));
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  if(process.argv[2]==='--worker')process.send(replay(JSON.parse(process.argv[3])));
  else await main();
}
