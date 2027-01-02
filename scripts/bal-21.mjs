// BAL-21. Fresh synthetic careers only. Keep the archives outside the repository.
import {mkdirSync,writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {parallel} from './bal-lib.mjs';
import {simulate} from './bal-20.mjs';

// One start per region and two small European leagues from BAL-20.
// Use different seeds because the leagues simulated in the background share the world.
export const starts=['ROU','BRA','GIB','SMR','CAN','MAR','JPN','NZL'].map((country,i)=>({country,seed:21+i}));
export const seasons=20;

function generate({folder,country,seed}){
  let archive;
  const run=simulate({country,seed,mode:'staff',seasons},(s,row)=>{
    console.log(country,seed,'S'+row.season,'D'+row.tier,row.rank);
    if(row.season===seasons)archive=s;
  });
  const result={country,seed,rows:run.rows,archive};
  writeFileSync(join(folder,country+'.json.gz'),gzipSync(JSON.stringify(result),{level:2}));
  return country;
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  if(process.argv[2]==='--worker')process.send(generate(JSON.parse(process.argv[3])));
  else{
    const [folder,...only]=process.argv.slice(2);
    if(!folder||only.some(code=>!starts.some(t=>t.country===code)))throw Error('Indică directorul de ieșire și opțional codurile de țară.');
    mkdirSync(folder,{recursive:true});
    const jobs=starts.filter(t=>!only.length||only.includes(t.country)).map(t=>({...t,folder}));
    const done=await parallel(fileURLToPath(import.meta.url),jobs,4);
    if(done.some((c,i)=>c!==jobs[i].country))throw Error('Arhivă incompletă');
    console.log(done.length,'cariere',done.length*seasons,'sezoane');
  }
}
