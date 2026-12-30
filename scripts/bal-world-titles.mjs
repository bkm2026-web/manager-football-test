// BAL-14. Reuse the archived BAL-11 draws and check each season against BAL-13.
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import W from '../js/mfw-world-titles.js';
import C from '../js/r23-career.js';
import catalog from '../js/r23-catalog.js';

const [folder,output='docs/mondial.csv',reference='docs/cupe.csv']=process.argv.slice(2);
if(!folder)throw Error('Indică directorul BAL-11 cu arhive .events.gz');
const careers=new Map();
const [header,...lines]=readFileSync(reference,'utf8').trim().split(/\r?\n/);
const fields=header.split(',');
for(const line of lines){
  const cells=line.split(',');
  const [country,seed,season,tier,games,other]=['country','seed','season','tier','games','other'].map(k=>cells[fields.indexOf(k)]);
  assert.match(country,/^[A-Z]{3}$/);
  assert.match(seed,/^\d+$/);
  const key=country+'-'+seed;
  if(!careers.has(key))careers.set(key,[]);
  careers.get(key).push([Number(season),Number(tier),Number(games)+Number(other)]);
}

// Frozen proxy for league strength. Ties at a quartile boundary stay together.
const strength=new Map(catalog.forCareer({pyramidVersion:1,leagueStrengthVersion:1}).map(c=>{
  const clubs=c.divisions[0].clubs;
  assert.equal(clubs.length,20);
  return [c.code,clubs.reduce((sum,t)=>sum+t.rating,0)/clubs.length];
}));
function band(teams,winner){
  const level=strength.get(winner.country);
  assert.ok(teams.every(t=>strength.has(t.country)));
  const ahead=teams.filter(t=>strength.get(t.country)>level).length;
  return Math.floor(4*ahead/teams.length);
}

const rows=[];
for(const [key,expected] of careers){
  const {run,world}=JSON.parse(gunzipSync(readFileSync(join(folder,key+'.events.gz'))));
  assert.equal(key,run.country+'-'+run.seed);
  assert.deepEqual(run.rows.map(r=>[r.season,r.tier,r.external]),expected);
  const events=W.history({world}),annual=events.filter(e=>e.kind==='intercontinental');
  const cups=[...world.continentalRecords,...world.history].filter(c=>['elite','regional'].includes(c.kind));
  const years=run.rows.length;
  assert.equal(annual.length,years);
  assert.equal(events.length,years+Math.floor(years/4));
  assert.equal(cups.length,years*6);
  // BAL-11 kept the final, without duplicating its winner on the cup.
  // Restore that field only in the private QA snapshot for the public qualifier.
  for(const cup of cups)cup.winner=cup.rounds.at(-1)[0].winner;
  const snapshot={world,country:run.country,continentalGovernanceFromSeason:1,globalGovernanceFromSeason:1};
  const results=new Map();
  function record(kind,region){
    const id=kind+'-'+region;
    if(!results.has(id))results.set(id,{country:run.country,seed:run.seed,kind,region,
      editions:0,entries:0,finals:0,titles:0,champions:0,qualified:0,last16:0,quarters:0,semis:0,
      championFinals:0,championTitles:0,top:0,second:0,third:0,bottom:0});
    return results.get(id);
  }
  function trophy(row,teams,win){
    row.titles++;
    row[['top','second','third','bottom'][band(teams,win)]]++;
  }
  for(const c of cups){
    const final=c.rounds.at(-1)[0],win=c.entrants.find(t=>t.id===final.winner);
    const region=C.competitionRegion(win.country),row=record('continental',region);
    assert.ok(c.entrants.every(t=>C.competitionRegion(t.country)===region));
    row.editions++;row.entries+=c.entrants.length;row.finals+=2;
    trophy(row,c.entrants,win);
  }
  for(const e of events){
    const worldCup=e.kind==='club-world';
    const q=C.globalQualification(snapshot,e.kind,e.season);
    for(const t of e.entrants){
      const entry=q.entries.find(b=>b.id===t.id);
      assert.equal(entry?.region,t.region);
      assert.equal(entry.source==='champion',t.champion);
    }
    assert.ok(!worldCup||e.season%4===0);
    assert.equal(new Set(e.entrants.map(t=>t.id)).size,worldCup?32:6);
    assert.deepEqual([1,2,3,4,5].map(i=>e.entrants.filter(t=>t.stage>=i).length),worldCup?[16,8,4,2,1]:[6,6,4,2,1]);
    for(const {region,teams,missed} of e.byRegion){
      const row=record(e.kind,region);
      assert.equal(teams.length,worldCup?C.globalQuotas[region]:1);
      assert.ok(missed!==null);
      const outside=q.rankings[region].filter(t=>t.source==='champion'&&!t.qualified);
      assert.deepEqual(missed.map(t=>t.id).sort(),outside.map(t=>t.id).sort());
      const champions=teams.filter(t=>t.champion);
      assert.equal(champions.length,Math.min(teams.length,champions.length+missed.length));
      if(!worldCup)assert.equal(champions.length,1);
      row.editions++;row.entries+=teams.length;row.finals+=teams.filter(t=>t.stage>=4).length;
      row.champions+=champions.length+missed.length;
      row.qualified+=champions.length;
      if(worldCup){
        row.last16+=champions.filter(t=>t.stage>=1).length;
        row.quarters+=champions.filter(t=>t.stage>=2).length;
      }
      row.semis+=champions.filter(t=>t.stage>=3).length;
      row.championFinals+=champions.filter(t=>t.stage>=4).length;
      const winner=teams.find(t=>t.stage===5);
      if(winner){
        trophy(row,e.entrants,winner);
        if(winner.champion)row.championTitles++;
      }
    }
  }
  assert.equal(results.size,18);
  for(const r of results.values())assert.equal(r.editions,r.kind==='club-world'?Math.floor(years/4):years);
  rows.push(...results.values());
}
const keys=Object.keys(rows[0]);
writeFileSync(output,[keys.join(','),...rows.map(r=>keys.map(k=>r[k]).join(','))].join('\n')+'\n');
console.log(careers.size,'careers',rows.length,'rows');
for(const kind of ['continental','intercontinental','club-world']){
  console.log(kind,keys.slice(4).join(' '));
  for(const region of [...Object.keys(C.globalQuotas),'all']){
    const sample=rows.filter(r=>r.kind===kind&&(region==='all'||r.region===region));
    console.log(region,keys.slice(4).map(k=>sample.reduce((n,r)=>n+r[k],0)).join(' '));
  }
}
