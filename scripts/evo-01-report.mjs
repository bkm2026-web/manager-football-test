// Build the small audit table from the validated BAL-21 archives, in profile order.
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {gunzipSync} from 'node:zlib';
import {join} from 'node:path';
import D from '../js/r24-competition.js';
import Catalog from '../js/r23-catalog.js';

const [before,after,output]=process.argv.slice(2);
const [a,b]=[before,after].map(path=>JSON.parse(readFileSync(path,'utf8')));
assert.equal(a.backgroundD1Version,b.rivalIntakeVersion?1:undefined);
assert.equal(a.rivalIntakeVersion,b.rivalIntakeVersion===2?1:undefined);
assert.equal(b.backgroundD1Version,1);
const sample=d=>d.careers.map(({country,seed})=>[country,seed]);
assert.deepEqual(sample(a),sample(b));
assert.equal(a.seasons,b.seasons);
assert.deepEqual(Object.keys(a.countries),Object.keys(b.countries));
const fields=['known','defence','runnerUp','rival','moderate','major','promoted'];
const rows=[['key',...fields.map(k=>k+'Old'),...fields]];
function values(r){
 const numbers=fields.map(k=>r[k]??0);
 assert.equal(numbers[0],numbers.slice(1).reduce((n,x)=>n+x,0));
 return numbers;
}
function add(label,x,y){
 assert.ok(!/[,\r\n]/.test(label));
 rows.push([label,...values(x),...values(y)]);
}
add('Toate ligile străine',a.away,b.away);
add('Acasă · manager în D2–D5',a.lower,b.lower);
add('Acasă · manager în D1',a.active,b.active);
for(const [id,old] of Object.entries(a.countries).sort(([,x],[,y])=>x.name.localeCompare(y.name,'ro'))){
 const current=b.countries[id];
 assert.equal(old.name,current.name);
 assert.equal(old.known,current.known);
 add(old.name,old,current);
}
writeFileSync(output,rows.map(r=>r.join(',')).join('\n')+'\n');

// Optional check of title concentration. Include season 1, which has no prior table.
function streaks(report,folder,byCountry){
 const counts={leagues:0,champions:0,dominant:0,run5:0,run10:0,run20:0,close:0,large:0,margin:0,arrivals:0,survived:0,topHalf:0,lowerArrivals:0,lowerSurvived:0};
 for(const {country,seed} of report.careers){
  const s=JSON.parse(gunzipSync(readFileSync(join(folder,country+'.json.gz')))).archive;
  assert.equal(s.backgroundD1Version,report.backgroundD1Version);
  assert.equal(s.rivalIntakeVersion,report.rivalIntakeVersion);
  assert.equal(s.country,country);
  assert.equal(s.seed,seed);
  const catalog=new Map(Catalog.forCareer(s).map(c=>[c.code,c]));
  for(const code of Object.keys(report.countries)){
   if(country===code)continue;
   counts.leagues++;
   const local=byCountry[code]??={arrivals:0,survived:0,topHalf:0,lowerArrivals:0,lowerSurvived:0};
   const champions=new Map();
   const association=catalog.get(code);
   const foundingD1=new Set(association.divisions[0].clubs.map(t=>t.id));
   const histories=s.rivalIntakeVersion?association.divisions.flatMap(d=>d.clubs.map(({id})=>
    [id,D.foreignD1Intakes(s,association,id,report.seasons)])):[];
   let run=0,streak=0,prev,previous;
   for(let year=1;year<=report.seasons;year++){
    const table=D.archivedTable(s,code,year,1);
    const [winner,runnerUp]=table;
    if(previous){
     const promoted=table.map((row,i)=>previous.has(row.id)?0:i+1).filter(Boolean);
     assert.equal(promoted.length,2);
     const lower=promoted.filter(rank=>!foundingD1.has(table[rank-1].id));
     for(const stats of [counts,local]){
      stats.arrivals+=promoted.length;
      stats.survived+=promoted.filter(rank=>rank<=18).length;
      stats.topHalf+=promoted.filter(rank=>rank<=10).length;
      stats.lowerArrivals+=lower.length;
      stats.lowerSurvived+=lower.filter(rank=>rank<=18).length;
     }
    }
    previous=new Set(table.map(t=>t.id));
    if(year>1)for(const [id,history] of histories){
     assert.equal(history[year-2]==='1',previous.has(id),id+' S'+year);
    }
    const gap=winner.pts-runnerUp.pts;
    counts.close+=Number(gap<=3);
    counts.large+=Number(gap>=10);
    counts.margin+=gap;
    champions.set(winner.id,(champions.get(winner.id)||0)+1);
    run=prev===winner.id?run+1:1;
    prev=winner.id;
    streak=Math.max(streak,run);
   }
   counts.champions+=champions.size;
   counts.dominant+=Number(Math.max(...champions.values())>=report.seasons/2);
   for(const n of [5,10,20])counts['run'+n]+=Number(streak>=n);
  }
 }
 return counts;
}
const [oldFolder,newFolder,promotions]=process.argv.slice(5);
if(oldFolder){
 assert.ok(newFolder);
 const previous={},current={};
 const before=streaks(a,oldFolder,previous),after=streaks(b,newFolder,current);
 console.table({before,after});
 if(promotions){
  const keys=['arrivals','survived','topHalf','lowerArrivals','lowerSurvived'];
  const values=(name,x,y)=>{
   assert.equal(x.arrivals,y.arrivals);
   assert.ok(!/[,\r\n]/.test(name));
   return [name,...keys.map(k=>x[k]),...keys.map(k=>y[k])];
  };
  const lines=[['key',...keys.map(k=>k+'Old'),...keys],values('Toate ligile străine',before,after)];
  for(const [code,c] of Object.entries(a.countries).sort(([,x],[,y])=>x.name.localeCompare(y.name,'ro'))){
   lines.push(values(c.name,previous[code],current[code]));
  }
  writeFileSync(promotions,lines.map(r=>r.join(',')).join('\n')+'\n');
 }
}
