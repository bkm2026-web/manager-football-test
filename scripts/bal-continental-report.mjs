// BAL-13. Pair each exposed fixture with the nearest earlier clean fixture at
// the same venue (home/away), without reuse in a given club-season.
import {readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import H from '../js/mfw-continental.js';

const total=(rows,f)=>rows.reduce((n,r)=>n+f(r),0);
const changes=({game,previous})=>game.xi.filter(id=>!previous.xi.includes(id)).length;

export function pairs(league,cups){
  const windows=H.windows(league,cups).filter(w=>w.previous);
  const controls=windows.filter(w=>!w.after&&!w.other);
  const results=[];
  for(const w of windows.filter(w=>w.after)){
    const index=controls.findLastIndex(c=>c.game.home===w.game.home&&c.game.day<w.game.day);
    if(index<0)throw Error('Lipsește etapa de referință');
    const [control]=controls.splice(index,1);
    const reverse=windows.find(c=>!c.after&&!c.other&&c.game.opponent===w.game.opponent&&c.game.home!==w.game.home);
    results.push({after:w,control,reverse});
  }
  return results;
}

export function seasons({run,games,finance}){
  return run.rows.map(({season,tier,points,external})=>{
    const all=games.filter(g=>g.season===season).sort((a,b)=>a.day-b.day);
    const league=all.filter(g=>g.kind==='league'),cups=all.filter(g=>g.kind!=='league');
    const continental=cups.filter(g=>H.continental(g.kind));
    const other=cups.filter(g=>!H.continental(g.kind)&&!['national','national-super'].includes(g.kind));
    assert.equal(league.length,38);
    assert.equal(total(league,H.points),points);
    assert.equal(continental.length+other.length,external);
    for(const g of all){
      assert.ok(g.day>365*(season-1)&&g.day<=365*season);
      assert.equal(g.xi.length,11);
      assert.equal(new Set(g.xi).size,11);
    }
    const kinds=[...new Set(continental.map(g=>g.kind))];
    const income=kinds.map(k=>H.receipts(finance,season,k));
    const home=continental.filter(g=>g.home).length;
    assert.equal(finance.filter(e=>kinds.some(k=>e.id.startsWith('gate:'+season+':cup:'+k+':'))).length,home);
    const compared=pairs(league,cups),both=compared.filter(p=>p.reverse);
    const clean=compared.filter(p=>!p.after.other);
    const out={country:run.country,seed:run.seed,season,tier,cup:kinds.join('+')||'-',
      games:continental.length,home,gate:total(income,r=>r.gate),extras:total(income,r=>r.extras),
      leagueGate:total(finance,e=>e.id.startsWith('gate:'+season+':league:')?e.amount:0),
      injuries:total(continental,g=>g.injuries.length),league:league.length,leagueInjuries:total(league,g=>g.injuries.length),
      other:other.length,pairs:compared.length};
    for(const key of ['after','control']){
      out[key+'Pts']=total(compared,r=>H.points(r[key].game));
      out[key+'Changes']=total(compared,r=>changes(r[key]));
      out[key+'Injuries']=total(compared,r=>r[key].game.injuries.length);
    }
    return {...out,clean:clean.length,cleanAfter:total(clean,r=>H.points(r.after.game)),
      cleanControl:total(clean,r=>H.points(r.control.game)),reverse:both.length,pairedPts:total(both,r=>H.points(r.after.game)),reversePts:total(both,r=>H.points(r.reverse.game))};
  });
}

function report(folder,file){
  const inputs=readdirSync(folder).filter(f=>f.endsWith('.matches.gz')).sort();
  const rows=inputs.flatMap(f=>seasons(JSON.parse(gunzipSync(readFileSync(join(folder,f))))));
  if(!rows.length)throw Error('Nu există simulări BAL-13.');
  assert.equal(new Set(rows.map(r=>[r.country,r.seed,r.season].join(':'))).size,rows.length);
  const keys=Object.keys(rows[0]);
  writeFileSync(file,[keys.join(','),...rows.map(r=>keys.map(k=>r[k]).join(','))].join('\n')+'\n');
  const played=rows.filter(r=>r.games);
  console.log(inputs.length,'careers',rows.length,'seasons',played.length,'continental seasons');
  console.log(Object.fromEntries(keys.slice(5).map(k=>[k,total(played,r=>r[k])])));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  report(process.argv[2],process.argv[3]??'docs/cupe.csv');
