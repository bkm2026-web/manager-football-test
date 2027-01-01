// BAL-09. Follow the first decade after promotion, including any relegations.
import {writeFileSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {C,USER,args,list,parallel} from './bal-lib.mjs';
import {career} from './bal-promotion.mjs';

export function track({country,seed,mode,limit,annual,onMatch},onComplete) {
  const rows=[];
  let debut=null;
  const run=career({country,seed,mode,annual,onMatch,seasons:limit+10}, (s,row,clubs)=>{
    const {season,tier,rank,points,to,external}=row;
    if (tier===1 && debut===null) debut=season;
    const berths=C.continentalBerths(s,country,season+1);
    if (berths?.sourceSeason!==season) throw Error('Calificări indisponibile');
    const ticket=berths.entries.find(t=>t.id===USER);
    const top=clubs.filter(t=>t.tier===1 && t.rank<=3).sort((a,b)=>a.rank-b.rank);
    const cup=s.world.history.find(c=>c.kind==='national' && c.season===season);
    if (!cup || top.length!==3) throw Error('Arhivă incompletă');
    rows.push({season,tier,rank,points,to,external,via:ticket?.source??null,kind:ticket?.kind??null,
      cup:cup.winner===USER, podium:top.map(({id,name,pts})=>({id,name,pts}))});
    const done=debut===null ? season>=limit && to!==1 : season-debut===9;
    if(done) onComplete?.(s);
    return done;
  });
  return {country,seed,mode,rows,...(run.error?{error:run.error}:{})};
}

async function main(){
  const o=args(process.argv.slice(2),{countries:'ROU,GIB,SMR,PNG,ENG,BRA,CAN,AND',seeds:'2,7,11',limit:18,mode:'staff'});
  const countries=list(o.countries),seeds=list(o.seeds),limit=Number(o.limit),mode=o.mode,annual=o.annual===true;
  if (!countries.length || !seeds.length || new Set(countries).size!==countries.length || new Set(seeds).size!==seeds.length ||
      countries.some(c=>!/^[A-Z]{3}$/.test(c)) || seeds.some(n=>!Number.isSafeInteger(n)||n<1) ||
      !['staff','adaptive','projects'].includes(mode) || !Number.isSafeInteger(limit) || limit<4 ||
      (o.annual!==undefined && !annual) || o.json===true) throw Error('Verifică opțiunile BAL-09');
  const jobs=seeds.flatMap(seed=>countries.map(country=>({country,seed,limit,mode,annual})));
  const runs=await parallel(fileURLToPath(import.meta.url),jobs,4);
  if (o.json) writeFileSync(o.json,JSON.stringify({schema:'BAL-09',limit,annual,runs}));
  if (runs.some(r=>r.error)) process.exitCode=1;
}
if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  if(process.argv[2]==='--worker'){
    const run=track(JSON.parse(process.argv[3]));
    console.log(run.country,run.seed,run.rows.map(r=>r.tier+'/'+r.rank).join(' '),run.error??'OK');
    process.send(run);
  }else await main();
}
