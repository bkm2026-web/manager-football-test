// BAL-10. Count a pair once per career, irrespective of how many times it revives.
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {deepStrictEqual,strictEqual} from 'node:assert';
import R from '../js/mfw-rivalries.js';
import {report} from './bal-d1-report.mjs';

const user='r23:club';
const count=(rows,predicate)=>rows.filter(predicate).length;
function consecutive(years,test){
  let peak=0,last=0,streak=0;
  for(const {season,events} of years){
    if(!events.some(test))continue;
    streak=season===last+1?streak+1:1;
    last=season;
    peak=Math.max(peak,streak);
  }
  return peak;
}
export function analyseEvents({run,world}){
  const years=R.seasonsFrom({world,competitionBasic:{seasons:run.rows.map(({season,podium})=>({
    season,divisions:[{tier:1,table:podium}]
  }))}});
  for(const {season,cups} of years){
    const games=cups.filter(c=>!['national','national-super'].includes(c.kind)).flatMap(c=>c.rounds.flat());
    strictEqual(count(games,m=>m.home===user||m.away===user),run.rows[season-1].external);
  }
  const {pairs,names}=R.collect(years),rivals=[];
  for(const {ids,seasons} of pairs.values()){
    const trace=R.trace(seasons,years.length);
    if(!trace.formed)continue;
    const founder=ids.includes(user);
    const events=seasons.flatMap(y=>y.events);
    const podium=consecutive(seasons,e=>e.kind==='league');
    const close=consecutive(seasons,e=>e.close);
    const external=consecutive(seasons,e=>e.external);
    const finals=count(events,e=>e.final);
    const returnsByFinal=count(trace.milestones,m=>m.type==='return'&&seasons.find(y=>y.season===m.season).events.some(e=>e.final));
    rivals.push({country:run.country,seed:run.seed,ids,names:ids.map(id=>id===user?'Clubul fondat':names.get(id)),founder,
      ...trace,returnsByFinal,podium,close,external,finals,...(founder?{seasons}:{})});
  }
  return rivals;
}

// Titles by the founder. A close repeat requires both teams to be on the
// podium and within the BAL-09 margin in both years, even after a title swap.
export function titleRaces(runs){
  const result={titles:0,defended:0,repeatPodium:0,closeRepeat:0};
  for(const {rows} of runs){
    for(const [i,{podium}] of rows.entries()){
      if(podium[0].id!==user)continue;
      result.titles++;
      const last=rows[i-1]?.podium;
      const previous=last?.find(t=>t.id===user);
      if(!previous)continue;
      if(last[0].id===user)result.defended++;
      const common=podium.slice(1).filter(t=>last.some(q=>q.id===t.id));
      if(common.length)result.repeatPodium++;
      if(last[0].pts-previous.pts<=6&&common.some(t=>podium[0].pts-t.pts<=6&&
          last[0].pts-last.find(q=>q.id===t.id).pts<=6))result.closeRepeat++;
    }
  }
  return result;
}

export function totals(rivals){
  return {pairs:rivals.length,strong:count(rivals,r=>r.peak>=3),historic:count(rivals,r=>r.peak>=5),
    podium:count(rivals,r=>r.podium>=2),close:count(rivals,r=>r.close>=2),
    external:count(rivals,r=>r.external>=2),withFinal:count(rivals,r=>r.finals>0),
    revived:count(rivals,r=>r.revivals>0),viaFinal:count(rivals,r=>r.returnsByFinal>0),
    active:count(rivals,r=>r.status==='active'),quiet:count(rivals,r=>r.status==='quiet'),
    rebuilding:count(rivals,r=>r.status==='rebuilding'),dormant:count(rivals,r=>r.status==='dormant')};
}

// Retain the founder’s encounters only. Scores and places are always founder first.
function preview(r){
  const years=r.seasons.map(({season,events})=>[season,events.map(e=>{
    const i=e.a===user?0:1;
    if(e.kind==='league')return [e.kind,[e.first,e.second][i],[e.first,e.second][1-i],e.points[i],e.points[1-i]];
    const pens=e.pen?[e.pen.h,e.pen.a]:[];
    return [e.kind,e.score[i],e.score[1-i],+e.final,+(e.winner===user),...(e.pen?[pens[i],pens[1-i]]:[])];
  })]);
  const i=r.ids[0]===user?1:0;
  return {name:r.names[i],id:r.ids[i],status:r.status,level:r.level,peak:r.peak,formed:r.formed,
    milestones:r.milestones,years};
}

function main(){
  const [folder,output,...files]=process.argv.slice(2);
  if(!folder||!output||!files.length)throw Error('Indică arhivele, fișierul CSV și rapoartele BAL-09');
  const reports=files.map(f=>JSON.parse(readFileSync(f,'utf8')));
  if(reports.some(r=>r.schema!=='BAL-09'||r.limit!==reports[0].limit||r.annual!==reports[0].annual))
    throw Error('Rapoarte incompatibile');
  const runs=reports.flatMap(r=>r.runs);
  const {careers}=report({...reports[0],runs});
  const rows=runs.flatMap(run=>{
    const archived=JSON.parse(gunzipSync(readFileSync(join(folder,run.country+'-'+run.seed+'.events.gz'))));
    deepStrictEqual(archived.run,run);
    return analyseEvents(archived);
  });
  const own=rows.filter(r=>r.founder);
  console.log(titleRaces(runs));
  const stats=[...new Set(runs.map(r=>r.country))].map(country=>{
    const group=own.filter(r=>r.country===country);
    return {country,careers:new Set(group.map(r=>r.seed)).size,...totals(group)};
  });
  console.table([...stats,{country:'Total',careers:new Set(own.map(r=>r.country+r.seed)).size,...totals(own)},
    {country:'AI–AI',...totals(rows.filter(r=>!r.founder))}]);
  const cards=careers.map(({country,name,seed,path})=>{
    const rivals=own.filter(r=>r.country===country&&r.seed===seed)
      .sort((a,b)=>b.level-a.level||b.last-a.last||b.peak-a.peak||a.ids.join().localeCompare(b.ids.join()));
    return JSON.stringify({country,name,seed,until:path.length,rivals:rivals.map(preview)});
  });
  const target=new URL('../docs/rivalitati-data.js',import.meta.url);
  writeFileSync(target,'// Generated by npm run bal:rivals:report\nconst rivalryCareers=[\n'+cards.join(',\n')+'\n];\n');
  const csv=['Țară;Start;Adversar;ID adversar;Debut;Ultimul duel;Serie maximă;Podium consecutiv;Cursă la 6 pct. consecutiv;Cupe externe consecutiv;Finale;Reveniri;Reveniri prin finală;Stare'];
  const labels={active:'Activă',quiet:'În pauză',dormant:'Stinsă',rebuilding:'În refacere'};
  for(const r of own){
    const i=r.ids[0]===user?1:0;
    csv.push([r.country,r.seed,r.names[i],r.ids[i],r.formed,r.last,r.peak,r.podium,r.close,
      r.external,r.finals,r.revivals,r.returnsByFinal,labels[r.status]].join(';'));
  }
  writeFileSync(output,'\uFEFF'+csv.join('\r\n')+'\r\n');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main();
