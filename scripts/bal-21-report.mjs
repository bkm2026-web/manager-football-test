// BAL-21. Read only the QA outputs from bal-21.mjs. Never adjust match results.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {starts,seasons} from './bal-21.mjs';
import {C,USER,mean} from './bal-lib.mjs';
import D from '../js/r24-competition.js';
import Catalog from '../js/r23-catalog.js';
import H from '../js/mfw-champions.js';
import R from '../js/mfw-rivalries.js';
import W from '../js/mfw-world-titles.js';

const regions=Object.keys(C.globalQuotas);
const primary=['elite','regional'];
const continental=[...primary,'federation','horizon'];
const world=['intercontinental','club-world'];
const types=['defence','runnerUp','rival','moderate','major','promoted'];
const catalog=Catalog.forCareer({pyramidVersion:1,leagueStrengthVersion:1});
const strength=new Map(catalog.map(t=>[t.code,mean(t.divisions[0].clubs.map(c=>c.rating))]));
const count=(rows,predicate)=>rows.filter(predicate).length;
const stages=()=>({entries:0,quarters:0,semis:0,finals:0,titles:0});
function addStage(row,stage){
  row.entries++;
  if(stage>=2)row.quarters++;
  if(stage>=3)row.semis++;
  if(stage>=4)row.finals++;
  if(stage===5)row.titles++;
}

// BAL-14 quartiles, based only on the entrants and initial league ratings.
// If leagues tie at a boundary, every tied participant stays in the same band.
export function bands(entrants,ratings=strength){
  assert.ok(entrants.length&&entrants.every(e=>Number.isFinite(ratings.get(e.country))));
  const levels=entrants.map(t=>ratings.get(t.country));
  return levels.map(v=>Math.floor(4*count(levels,x=>x>v)/levels.length));
}

export function knockout(cup){
  const field=new Map(cup.entrants.map(t=>[t.id,0]));
  assert.equal(field.size,cup.entrants.length);
  const rounds=cup.rounds;
  assert.ok(rounds.length>=3);
  assert.equal(rounds.at(-1).length,1);
  const alive=new Set(field.keys());
  for(const [i,matches] of rounds.entries()){
    const played=new Set();
    for(const {home,away,winner} of matches){
      assert.ok(home!==away&&[home,away].includes(winner));
      for(const id of [home,away]){
        assert.ok(alive.has(id)&&!played.has(id),'Echipă eliminată sau duplicată');
        played.add(id);
        field.set(id,Math.max(1,5-rounds.length+i));
      }
      alive.delete(home===winner?away:home);
    }
  }
  assert.equal(alive.size,1);
  assert.ok(alive.has(cup.winner));
  field.set(cup.winner,5);
  return field;
}

function cupStats(){
  return Object.fromEntries(['elite',...world].map(kind=>[kind,
    Object.fromEntries(regions.map(region=>[region,{...stages(),bands:[0,0,0,0],field:[0,0,0,0]}]))]));
}

function recordCup(stats,kind,entrants,results){
  const category=bands(entrants);
  assert.equal(results.size,entrants.length);
  assert.equal(count([...results.values()],v=>v===5),1);
  for(const [i,t] of entrants.entries()){
    const bucket=stats[kind][C.competitionRegion(t.country)],stage=results.get(t.id);
    assert.ok(Number.isInteger(stage)&&stage>=0&&stage<=5);
    addStage(bucket,stage);
    bucket.field[category[i]]++;
    if(stage===5)bucket.bands[category[i]]++;
  }
}

function cups(s,stats){
  const all=[...s.world.history,...s.world.continentalRecords,...s.world.globalRecords];
  const principal=all.filter(t=>primary.includes(t.kind));
  const globals=W.history(s);
  const bySeason=new Map(),manager=[];
  for(let season=1;season<=seasons;season++){
    // Managed cup records can omit region. Derive it from participants.
    const finals=principal.filter(c=>c.season===season).map(c=>({...c,region:c.region??C.competitionRegion(c.entrants[0].country)}));
    assert.deepEqual(finals.map(c=>c.region).sort(),[...regions].sort());
    const results=new Map();
    for(const c of finals){
      assert.ok(c.entrants.every(t=>C.competitionRegion(t.country)===c.region));
      const field=knockout(c);
      recordCup(stats,'elite',c.entrants,field);
      for(const [id,stage] of field){
        assert.ok(!results.has(id));
        results.set(id,stage);
      }
    }
    bySeason.set(season,results);
    const appearances=all.filter(c=>c.season===season&&continental.includes(c.kind)&&c.entrants.some(t=>t.id===USER));
    const ticket=C.continentalBerths(s,s.country,season).entries.find(t=>t.id===USER);
    assert.deepEqual(appearances.map(t=>t.kind),ticket?[ticket.kind]:[]);
    if(ticket)manager.push({season,kind:ticket.kind,stage:knockout(appearances[0]).get(USER)});
    const events=globals.filter(e=>e.season===season);
    assert.deepEqual(events.map(e=>e.kind).sort(),season%4?['intercontinental']:['club-world','intercontinental']);
    for(const e of events){
      const qualification=C.globalQualification(s,e.kind,season);
      const places=new Map(e.entrants.map(t=>[t.id,t.stage]));
      assert.equal(places.size,e.kind==='club-world'?32:6);
      assert.deepEqual([...places.keys()].sort(),qualification.entries.map(t=>t.id).sort());
      for(const r of regions)assert.equal(count(e.entrants,t=>t.region===r),e.kind==='club-world'?C.globalQuotas[r]:1);
      recordCup(stats,e.kind,e.entrants,places);
      if(places.has(USER))manager.push({season,kind:e.kind,stage:places.get(USER)});
    }
  }
  return {bySeason,manager};
}

function tables(s,code){
  const entries=[];
  let expected;
  for(let season=1;season<=seasons;season++){
    const divisions=[1,2].map(tier=>({tier,table:D.archivedTable(s,code,season,tier)}));
    const [a,b]=divisions.map(d=>d.table);
    assert.ok(a.length===20&&b.length===20&&[...a,...b].every(t=>t.p===38));
    assert.equal(new Set([...a,...b].map(t=>t.id)).size,40);
    if(expected)assert.deepEqual(new Set(a.map(t=>t.id)),expected,code+' S'+season);
    expected=new Set([...a.slice(0,18),...b.slice(0,2)].map(t=>t.id));
    entries.push({season,divisions});
  }
  return {competitionBasic:{seasons:entries}};
}

export function rivalryStats(state){
  const years=R.seasonsFrom(state),until=years.at(-1).season;
  const {pairs}=R.collect(years);
  const histories=[...pairs.values()].map(pair=>R.trace(pair.seasons,until)).filter(h=>h.formed);
  return {formed:histories.length,strong:count(histories,h=>h.peak>=3),historic:count(histories,h=>h.peak>=5),
    active:count(histories,h=>h.level>0),returned:count(histories,h=>h.revivals>0)};
}

export function classify(rows){
  const result=Object.fromEntries(types.map(type=>[type,count(rows,t=>t.type===type)]));
  const known=count(rows,t=>t.type!=='unknown');
  assert.equal(Object.values(result).reduce((a,b)=>a+b,0),known);
  return {known,...result};
}

function add(target,record){
  for(const [k,value] of Object.entries(record))target[k]=(target[k]??0)+value;
}

function analyze({country,seed,rows,archive:s},report){
  assert.equal(s.country,country);
  assert.equal(s.seed,seed);
  assert.equal(s.tacticalShapeVersion,1);
  assert.equal(s.rpgVersion,1);
  assert.equal(s.competitionBasic.seasons.length,seasons);
  assert.equal(rows.length,seasons);
  C.validate(s);
  const {bySeason,manager}=cups(s,report.cups);
  const home=H.history(s);
  assert.equal(classify(home).known,seasons-1);
  const debut=rows.find(t=>t.tier===1)?.season??null;
  const clubRivals=R.forClub(s,USER).rivals;
  const league=rows.filter(t=>t.tier===1);
  for(const [i,row] of rows.entries()){
    const table=s.competitionBasic.seasons[i].divisions.find(d=>d.tier===row.tier).table;
    assert.equal(row.season,i+1);
    assert.equal(table[row.rank-1].id,USER);
    assert.equal(table[row.rank-1].pts,row.points);
  }
  const mainRival=clubRivals[0];
  const rivalry=mainRival?{name:mainRival.name,peak:mainRival.peak,formed:mainRival.formed,
    last:mainRival.last,level:mainRival.level,revivals:mainRival.revivals}:null;
  report.careers.push({country,seed,debut,top:league.length,podium:count(league,t=>t.rank<=3),
    titles:league.filter(t=>t.rank===1).map(t=>t.season),rivals:clubRivals.length,
    revived:count(clubRivals,h=>h.revivals>0),rivalry,manager});
  for(const c of catalog){
    const state=tables(s,c.code);
    const domestic=c.code===country;
    // In the home league use the actual in-game classification, including cups.
    // Foreign archives supply comparable podiums only. Keep the two samples separate.
    const history=domestic?home:H.history(state);
    const section=domestic?report.home:report.away;
    const categories=classify(history);
    assert.equal(categories.known,seasons-1);
    add(section,categories);
    const rivals=rivalryStats(state);
    add(report.podium,rivals);
    const countryStats=report.countries[c.code];
    add(countryStats,rivals);
    const comparable=domestic?H.history(state):history;
    add(countryStats,classify(comparable));
    if(domestic){
      add(report.active,classify(comparable.filter(r=>rows[r.season-1].tier===1)));
      add(report.lower,classify(comparable.filter(r=>rows[r.season-1].tier!==1)));
    }else if(starts.some(t=>t.country===c.code)){
      add(report.control,classify(comparable));
    }
    for(const champion of history){
      if(champion.season===seasons)continue;
      const stage=bySeason.get(champion.season+1).get(champion.id);
      assert.ok(stage>=1,'Campioană lipsă din următoarea cupă principală');
      if(champion.type!=='unknown')addStage(section.follow[champion.type],stage);
    }
  }
}

export function reportFrom(folder,sample=starts){
  const section=()=>({follow:Object.fromEntries(types.map(t=>[t,stages()]))});
  const result={seasons,home:section(),away:section(),active:{},lower:{},control:{},podium:{},careers:[],cups:cupStats(),
    countries:Object.fromEntries(catalog.map(c=>[c.code,{name:c.name,region:C.competitionRegion(c.code)}]))};
  let model;
  for(const start of sample){
    const data=JSON.parse(gunzipSync(readFileSync(join(folder,start.country+'.json.gz'))));
    const version=data.archive.rivalIntakeVersion?1+data.archive.rivalIntakeVersion:data.archive.backgroundD1Version??0;
    model??=version;
    assert.equal(version,model,'Nu combina versiuni de simulare diferite în același raport.');
    if(version)result.backgroundD1Version=data.archive.backgroundD1Version;
    if(version>=2)result.rivalIntakeVersion=data.archive.rivalIntakeVersion;
    assert.equal(data.country,start.country);
    assert.equal(data.seed,start.seed);
    analyze(data,result);
  }
  assert.equal(result.home.known,result.active.known+result.lower.known);
  for(const [group,n] of [[result.home,1],[result.away,catalog.length-1]]){
    assert.equal(group.known,sample.length*n*(seasons-1));
    assert.equal(Object.values(group.follow).reduce((s,r)=>s+r.entries,0),sample.length*n*(seasons-2));
  }
  return result;
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [folder,output,page]=process.argv.slice(2);
  if(!folder||!output)throw Error('Indică directorul simulărilor și raportul JSON de ieșire.');
  const report=reportFrom(folder);
  writeFileSync(output,JSON.stringify(report));
  if(page){
    const template=readFileSync(new URL('../docs/bal-21.html',import.meta.url),'utf8');
    const data=JSON.stringify(report).replaceAll('<','\\u003c');
    const html=template.replace(/(<script type="application\/json" id="results">).*?(<\/script>)/s,(_,start,end)=>start+data+end);
    assert.ok(html.includes(data));
    writeFileSync(page,html);
  }
  console.log(report.careers.length,'cariere',report.home.known,'titluri interne',report.away.known,'în fundal');
}
