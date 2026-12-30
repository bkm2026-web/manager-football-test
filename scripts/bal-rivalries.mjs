// BAL-10. Replay each BAL-09 trajectory once to recover the knockout brackets.
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {deepStrictEqual} from 'node:assert';
import {track} from './bal-d1.mjs';
import {C,parallel} from './bal-lib.mjs';

function replay({folder,country,seed,mode,limit,annual,demo}) {
  const key=country+'-'+seed;
  let world,save,tables;
  const run=track({country,seed,mode,limit,annual},s=>{
    // BAL-11 needs the previous rank, including clubs outside the podium.
    tables=s.competitionBasic.seasons.map(({season,divisions})=>({season,
      divisions:divisions.map(({tier,table})=>({tier,table:table.map(({id,name,pts})=>({id,name,pts}))}))
    }));
    world={};
    for(const field of ['history','continentalRecords','globalRecords']){
      world[field]=(s.world[field]||[]).map(({season,kind,region,entrants,rounds})=>({
        season,kind,region,entrants:entrants.map(({id,name,country})=>({id,name,country})),
        rounds:rounds.map(matches=>matches.map(({home,away,h,a,winner,pen})=>({home,away,h,a,winner,pen})))
      }));
    }
    if(demo)save=gzipSync(C.pack(s));
  });
  if(run.error)throw Error(key+' '+run.error);
  if(save)writeFileSync(join(folder,key+'.json.gz'),save);
  writeFileSync(join(folder,key+'.events.gz'),gzipSync(JSON.stringify({run,world,tables})));
  console.log(key,run.rows.length,'seasons');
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
      jobs.push({folder,country,seed,mode,annual,limit,demo:['GIB-11','ROU-7','SMR-2'].includes(key)});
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
