// BAL-15. Reuse the BAL-11 archives for the same cohorts as BAL-13 and BAL-14.
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import H from '../js/mfw-coefficients.js';
import C from '../js/r23-career.js';
import catalog from '../js/r23-catalog.js';

const [folder,output='docs']=process.argv.slice(2);
if(!folder)throw Error('Indică directorul BAL-11 cu arhive .events.gz');
function csv(file){
  const [header,...lines]=readFileSync('docs/'+file,'utf8').trim().split(/\r?\n/);
  const fields=header.split(',');
  return lines.map(line=>{
    const cells=line.split(',');
    return Object.fromEntries(fields.map((f,i)=>[f,cells[i]]));
  });
}
function publish(name,data){
  const keys=Object.keys(data[0]);
  writeFileSync(join(output,name),[keys.join(','),...data.map(r=>keys.map(k=>r[k]).join(','))].join('\n')+'\n');
}
const prior=csv('cupe.csv'),titles=csv('mondial.csv').filter(r=>r.kind==='continental');
const key=r=>r.country+'-'+r.seed;
const profile={pyramidVersion:1,leagueStrengthVersion:1,worldEvolution:{clubAppealVersion:1}};
const countries=catalog.forCareer(profile);
const totals=new Map(),local=[],evolution=new Map();
const cohorts=new Set(prior.map(key));
for(const id of cohorts){
  assert.match(id,/^[A-Z]{3}-\d+$/);
  const {run,world,tables}=JSON.parse(gunzipSync(readFileSync(join(folder,id+'.events.gz'))));
  assert.equal(key(run),id);
  const expected=prior.filter(r=>key(r)===id);
  assert.deepEqual(run.rows.map(r=>[r.season,r.tier,r.external]),expected.map(r=>[+r.season,+r.tier,Number(r.games)+Number(r.other)]));
  const n=run.rows.length;
  assert.equal(tables.length,n);
  const s={...profile,country:run.country,clubId:C.USER,world,journey:{season:n+1},competitionBasic:{openingSeason:1,seasons:tables}};
  // Hold all domestic tables fixed. Remove only the external archive.
  const domestic={...s,world:{history:world.history.filter(c=>['national','national-super'].includes(c.kind))}};
  const rows=H.history(s);
  assert.equal(rows.length,n*countries.length);
  const baseline=titles.filter(r=>key(r)===id);
  assert.equal(baseline.length,6);
  for(const row of baseline){
    assert.equal(+row.editions,n);
    const entries=[...world.continentalRecords,...world.history].filter(c=>['elite','regional'].includes(c.kind)&&
      C.competitionRegion(c.entrants[0].country)===row.region).reduce((sum,c)=>sum+c.entrants.length,0);
    assert.equal(entries,+row.entries);
  }
  const last=new Map();
  for(const r of rows){
    const {code,region,season,clubs,rank,slots}=r;
    const yearKey=code+'-'+season;
    if(!evolution.has(yearKey))evolution.set(yearKey,{code,season,careers:0,rank:0,annual:0,total:0});
    const year=evolution.get(yearKey);
    year.careers++;year.rank+=rank;year.annual+=r.window.at(-1);year.total+=r.total;
    const prev=last.get(code);
    const quotas=C.qualificationSlots(code,true,s);
    assert.deepEqual(quotas,C.qualificationSlots(code,true,domestic));
    assert.equal(clubs.length,slots);
    assert.equal(prev?.rank??null,r.previousRank);
    const newTeams=prev?clubs.filter(t=>!prev.clubs.some(p=>p.id===t.id)).length:0;
    if(!totals.has(code))totals.set(code,{code,name:countries.find(c=>c.code===code).name,region,slots,
      seasons:0,entries:0,comparisons:0,up:0,down:0,unchanged:0,quotaChanges:0,newTeams:0,
      first5:0,last5:0,firstRank:0,lastRank:0,best:Infinity,worst:0});
    const t=totals.get(code);
    t.seasons++;t.entries+=clubs.length;
    if(prev){
      t.comparisons++;
      t[rank<prev.rank?'up':rank>prev.rank?'down':'unchanged']++;
      t.quotaChanges+=Number(prev.slots!==slots);
      t.newTeams+=newTeams;
    }
    if(season===5||season===n){
      const first=season===5;
      t[first?'first5':'last5']+=r.total;
      t[first?'firstRank':'lastRank']+=rank;
    }
    if(season>=5){
      t.best=Math.min(t.best,rank);
      t.worst=Math.max(t.worst,rank);
    }
    if(code===s.country){
      const a=H.appeal(s,code,season);
      assert.equal(a.count,run.rows[season-1].tier===1?19:20);
      assert.deepEqual(a,H.appeal(domestic,code,season));
      local.push({code,seed:run.seed,season,rank,annual:r.window.at(-1)/10,total:r.total/10,
        slots,newTeams:prev?newTeams:'',clubs:a.count,before:a.before.toFixed(4),after:a.after.toFixed(4)});
    }
    last.set(code,r);
  }
}
const data=[...totals.values()].sort((a,b)=>a.code.localeCompare(b.code));
for(const r of data){
  assert.equal(r.seasons,prior.length);
  assert.equal(r.comparisons,prior.length-cohorts.size);
  for(const k of ['first5','last5','firstRank','lastRank'])r[k]=(r[k]/cohorts.size/(k.endsWith('5')?10:1)).toFixed(2);
}
const means=[...evolution.values()].sort((a,b)=>a.code.localeCompare(b.code)||a.season-b.season);
for(const y of means){
  for(const k of ['rank','annual','total'])y[k]=(y[k]/y.careers/(k==='rank'?1:10)).toFixed(3);
}
publish('evolutie.csv',means);
publish('coeficienti.csv',data);
publish('atractivitate.csv',local);
console.log(cohorts.size,'careers',local.length,'domestic seasons',data.length,'countries');
for(const k of ['seasons','entries','comparisons','up','down','unchanged','quotaChanges','newTeams'])
  console.log(k,data.reduce((sum,r)=>sum+r[k],0));
