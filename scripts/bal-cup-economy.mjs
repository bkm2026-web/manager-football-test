// BAL-16. Matched careers, identical horizon per pair. Keep the ledgers outside Git.
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {career} from './bal-promotion.mjs';
import {C,parallel} from './bal-lib.mjs';

function simulate({folder,country,seed,mode,seasons}){
  const key=[country,seed,mode].join('-'),years=[];
  const run=career({country,seed,mode,seasons,annual:true},(s,row,clubs)=>{
    const {season,tier,rank,points,external,investment,hires}=row;
    const balances=clubs.filter(c=>c.tier===tier).map(({id,opening,closing})=>({id,opening,closing}));
    const d1=clubs.filter(c=>c.tier===1).map(({id,opening,closing,rank,academy,campus,prize})=>
      ({id,opening,closing,rank,academy,campus,prize}));
    years.push({season,tier,rank,points,external,investment,hires,balances,d1});
    if(season===seasons){
      const finance=s.finance.entries;
      const cups=s.world.history.map(({kind,season,rounds})=>({kind,season,rounds:rounds.map(r=>
        r.filter(g=>g.home===C.USER||g.away===C.USER))}));
      writeFileSync(join(folder,key+'.economy.gz'),gzipSync(JSON.stringify({country,seed,mode,years,finance,cups})));
      if(mode==='projects'&&['GIB','ROU','SMR'].includes(country))writeFileSync(join(folder,key+'.json.gz'),gzipSync(C.pack(s)));
    }
    return false;
  });
  assert.ifError(run.error);
  assert.equal(years.length,seasons);
  console.log(key,seasons,'seasons',years.reduce((n,r)=>n+r.external,0),'international matches');
  return seasons;
}
if(process.argv[2]==='--worker')process.send(simulate(JSON.parse(process.argv[3])));
else{
  const [folder,seedText='7']=process.argv.slice(2),seed=Number(seedText);
  assert.ok(folder&&Number.isSafeInteger(seed));
  const horizons=new Map();
  for(const line of readFileSync('docs/cupe.csv','utf8').trim().split(/\r?\n/).slice(1)){
    const [country,start,year]=line.split(',');
    if(+start!==seed)continue;
    assert.match(country,/^[A-Z]{3}$/);
    horizons.set(country,Math.max(horizons.get(country)??0,+year));
  }
  assert.equal(horizons.size,8);
  mkdirSync(folder,{recursive:true});
  const jobs=[...horizons].sort((a,b)=>b[1]-a[1]).flatMap(([country,seasons])=>
    ['projects','staff'].map(mode=>({country,seasons,seed,mode,folder})));
  const done=await parallel(fileURLToPath(import.meta.url),jobs,4);
  console.log('BAL-16',done.length,'careers',done.reduce((a,b)=>a+b,0),'seasons');
}
