// BAL-08b. Reduce the full audit (including AI) to the founder's trajectory.
// Only accept complete, matched careers. No files are read from game storage.
import {readFileSync, writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {divisionReport, firstPromotion} from './bal-promotion-report.mjs';

export const windows = {5:3, 4:4, 3:5, 2:6};
export const modes = ['staff','adaptive','projects'];

export function spell(rows,tier) {
  const {outcome,years} = firstPromotion(rows,tier);
  if (outcome === 'up') return years <= windows[tier] ? 'timely' : 'late';
  if (outcome === 'open' && years >= windows[tier]) return 'overdue';
  return outcome;
}

export function compact(runs,seasons) {
  if (!runs.length || !Number.isSafeInteger(seasons) || seasons < 1) throw Error('Eșantion invalid');
  const starts = new Map(), countries = new Set(), seeds = new Set();
  for (const {country,seed,mode,rows,error} of runs) {
    const key = country+'/'+seed;
    if (!/^[A-Z]{3}$/.test(country) || !Number.isSafeInteger(seed) || !modes.includes(mode) ||
        error || rows.length !== seasons) throw Error('Carieră incompletă '+key+' '+mode+' '+(error||''));
    countries.add(country);
    seeds.add(seed);
    if (!starts.has(key)) starts.set(key,{country,seed,profiles:{}});
    const {profiles} = starts.get(key);
    if (profiles[mode]) throw Error('Duplicat '+key);
    profiles[mode]=rows;
    for (const [i,r] of rows.entries()) {
      if (r.season !== i+1 || r.tier !== (i ? rows[i-1].to : 5) ||
          ![r.rank,r.points,r.second,r.external,r.investment,r.hires,r.spend,r.budget,r.wages,r.closing,r.prize]
            .every(n=>Number.isSafeInteger(n) && n>=0) || ![r.gap,r.xi].every(Number.isFinite))
        throw Error('Date invalide '+key+' '+mode+' S'+(i+1));
    }
  }
  if (countries.size*seeds.size !== starts.size) throw Error('Starturi lipsă');
  const careers = [];
  for (const {country,seed,profiles} of starts.values()) {
    for (const mode of modes) {
      const rows = profiles[mode];
      if (!rows) throw Error('Profil lipsă '+mode);
      if (rows[0].budget !== profiles.staff[0].budget || rows[0].xi !== profiles.staff[0].xi)
        throw Error('Starturi diferite '+country+'/'+seed);
      careers.push({country,seed,mode,
        spells:Object.fromEntries(Object.keys(windows).map(t=>[t,spell(rows,Number(t))])),
        path:rows.map(r=>[r.tier,r.rank,r.points,r.to,r.second,+r.gap.toFixed(2),r.investment+r.hires,r.external,r.spend])});
    }
  }
  return {seasons,windows,careers};
}

export function publishData(reports) {
  const runs=reports.flatMap(r=>r.runs), seasons=reports[0]?.seasons;
  if (reports.some(r=>r.schema!=='BAL-08' || r.seasons!==seasons || r.annual!==reports[0].annual))
    throw Error('Rapoarte incompatibile');
  const result=compact(runs,seasons);
  divisionReport({runs,seasons}); // validates all 100 clubs and actual movements, including tied points
  return result;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [page,...inputs] = process.argv.slice(2);
  const data = publishData(inputs.map(f=>JSON.parse(readFileSync(f,'utf8'))));
  const html = readFileSync(page,'utf8');
  const slot = /(<script id="sample" type="application\/json">)[\s\S]*?(<\/script>)/g;
  if (html.match(slot)?.length!==1) throw Error('Șablon invalid');
  writeFileSync(page,html.replace(slot,(_,start,end)=>start+JSON.stringify(data)+end));
  console.log(data.careers.length+' cariere × '+data.seasons+' sezoane');
}
