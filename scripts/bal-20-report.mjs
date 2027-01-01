// Compare only complete sets of synthetic careers, never silently drop a slow start.
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {modes} from './bal-20.mjs';
import {firstPromotion} from './bal-promotion-report.mjs';
import {mean} from './bal-lib.mjs';

export function checkPairs({countries,seeds,seasons,runs}){
  if(!countries.length||!seeds.length||new Set(countries).size!==countries.length||
     new Set(seeds).size!==seeds.length||!Number.isSafeInteger(seasons)||seasons<1||
     runs.length!==countries.length*seeds.length*modes.length)throw Error('Eșantion incomplet');
  for(const country of countries)for(const seed of seeds){
    const sample=runs.filter(r=>r.country===country&&r.seed===seed);
    if(sample.length!==modes.length||!modes.every(m=>sample.some(r=>r.mode===m))||
       !sample[0].start||sample.some(r=>r.start!==sample[0].start))throw Error('Profil sau start diferit');
    for(const run of sample){
      if(run.error||run.rows.length!==seasons||run.rows.some((r,i)=>
        r.season!==i+1||r.tier!==(i?run.rows[i-1].to:5)||r.opening!==(i?run.rows[i-1].closing:sample[0].rows[0].opening)||
        !(r.to>=1&&r.to<=5)||Math.abs(r.to-r.tier)>1||!Number.isFinite(r.closing)||
        !Number.isFinite(r.debt)||r.ai.reduce((n,a)=>n+a.count,0)!==99))
        throw Error('Sezon incomplet sau discontinuitate');
    }
  }
}

const sum=(items,key)=>items.reduce((n,x)=>n+x[key],0);
const count=(items,test)=>items.filter(test).length;
const rounded=n=>Math.round(n*10)/10;
export function divisionStats(runs){
  const rows=runs.flatMap(r=>r.rows);
  return [5,4,3,2].map(tier=>{
    const spells=runs.map(r=>firstPromotion(r.rows,tier)).filter(r=>r.outcome!=='unreached');
    const ai=active=>rows.filter(r=>(r.tier===tier)===active).flatMap(r=>r.ai.filter(a=>a.tier===tier));
    const pool=clubs=>({up:sum(clubs,'up'),total:sum(clubs,'count')});
    return {tier,entered:spells.length,
      onTime:count(spells,r=>r.outcome==='up'&&r.years<=8-tier),
      late:count(spells,r=>r.outcome==='up'&&r.years>8-tier),
      down:count(spells,r=>r.outcome==='down'),open:count(spells,r=>r.outcome==='open'),
      active:pool(ai(true)),background:pool(ai(false))};
  });
}

export function summarize(runs){
  const n=runs.length,rows=runs.flatMap(r=>r.rows),last=runs.map(r=>r.rows.at(-1));
  const timings=runs.map(r=>firstPromotion(r.rows,5));
  const recruits=rows.flatMap(r=>r.recruits);
  const cumulative=key=>Math.round(sum(rows,key)/n);
  return {
    n,divisions:divisionStats(runs),first:[1,2,3].map(y=>count(timings,t=>t.outcome==='up'&&t.years===y)),
    late:count(timings,t=>t.outcome==='up'&&t.years>3),
    open:count(timings,t=>t.outcome==='open'),
    reached:[4,3,2,1].map(t=>count(runs,r=>r.rows.some(s=>s.to===t))),
    relegations:count(rows,r=>r.to>r.tier),
    points:rounded(mean(rows.map(r=>r.points))),direct:rounded(mean(rows.map(r=>r.headToHead))),
    balance:Math.round(sum(last,'closing')/n),available:Math.round(sum(last,'available')/n),
    low:Math.min(...rows.map(r=>r.low)),arrears:count(runs,r=>r.rows.some(s=>s.debt>0)),
    upkeep:cumulative('maintenance'),specialists:cumulative('specialists'),wages:cumulative('payroll'),
    outlay:cumulative('investment'),fees:cumulative('fees'),hires:sum(rows,'hires'),
    academy:count(last,r=>r.academy>=2),coach:count(last,r=>r.coach>=2),
    projects:rows.flatMap(r=>r.projects).length,graduates:sum(rows,'graduates'),minutes:sum(rows,'minutes'),
    xi:rounded(mean(last.map(r=>r.finalStrength))),signed:recruits.length,
    quality:recruits.length?rounded(mean(recruits)):null
  };
}

export function paired(runs,left,right){
  const pairs=runs.filter(r=>r.mode===left).map(r=>{
    const ref=runs.find(q=>q.country===r.country&&q.seed===r.seed&&q.mode===right);
    const a=r.rows.at(-1),b=ref.rows.at(-1);
    return {tier:b.to-a.to,cash:a.closing-b.closing};
  });
  return {higher:count(pairs,p=>p.tier>0),same:count(pairs,p=>p.tier===0),lower:count(pairs,p=>p.tier<0),
    cash:Math.round(mean(pairs.map(p=>p.cash)))};
}

export function compare(report){
  checkPairs(report);
  const {countries,runs,seasons,seeds}=report;
  const groups=['all',...countries].map(country=>{
    const sample=runs.filter(r=>country==='all'||r.country===country);
    return {country,profiles:modes.map(m=>summarize(sample.filter(r=>r.mode===m))),
      manual:paired(sample,'manual','full'),projects:paired(sample,'full','staff')};
  });
  return {seasons,seeds,groups};
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const input=JSON.parse(readFileSync(process.argv[2],'utf8')),report=compare(input);
  console.table(report.groups[0].profiles.map((p,i)=>({mode:modes[i],...p,divisions:undefined,first:p.first.join('/'),reached:p.reached.join('/')})));
  console.table(report.groups.map(g=>({country:g.country,...g.manual,projects:g.projects.cash})));
  if(process.argv[3]){
    const template=readFileSync(new URL('../docs/bal-20.html',import.meta.url),'utf8');
    const data=JSON.stringify(report).replaceAll('<','\\u003c');
    const page=template.replace(/(<script type="application\/json" id="results">).*?(<\/script>)/s,(_,start,end)=>start+data+end);
    if(!page.includes(data))throw Error('Șablon invalid');
    writeFileSync(process.argv[3],page);
  }
}
