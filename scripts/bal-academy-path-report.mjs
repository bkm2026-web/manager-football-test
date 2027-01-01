// BAL-17b · Match each observation to the published BAL-17 club, policy and season.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {join} from 'node:path';
import H from '../js/mfw-academy-selection.js';
import M from '../js/r23-match.js';

const [folder,longFolder,out='docs']=process.argv.slice(2);
assert.ok(folder&&longFolder);
const [head,...lines]=readFileSync('docs/academii.csv','utf8').trim().split(/\r?\n/);
const fields=head.split(',');
const baseline=lines.map(line=>{
 const cells=line.split(',');
 return Object.fromEntries(fields.map((f,i)=>[f,i?Number(cells[i]):cells[i]]));
});
const countries=[...new Set(baseline.map(r=>r.country))];
assert.equal(countries.length,8);
const sum=(a,k)=>a.reduce((n,r)=>n+r[k],0);
const rows=[],extended=[];
function record(country,invest){
 const long=invest===2;
 const input=join(long?longFolder:folder,country+'-'+invest+'.u20.gz');
 const years=JSON.parse(gunzipSync(readFileSync(input)));
 assert.equal(years.length,long?16:8);
 const calls=new Set();
 for(const [i,s] of years.entries()){
  const {season,tier,level,works,recruitment}=s;
  assert.deepEqual([s.country,s.invest,s.seed,season,recruitment.tier],[country,invest,7,i+1,tier]);
  const squad=H.selection(s),players=s.academy.players,called=squad.own.filter(p=>p.called);
  assert.equal(squad.called.length,18);
  const first=called.filter(p=>!calls.has(p.id));
  for(const p of called)calls.add(p.id);
  const row={country,invest,season,tier,level,works,boost:recruitment.boost,
   players:players.length,ability:players.reduce((n,p)=>n+M.quality(p.player),0),
   promoted:s.academy.promotions.filter(p=>p.season===season).length,
   gap:Math.min(...squad.own.map(p=>Math.max(0,squad.cut[p.role]-p.ovr))),
   called:called.length,first:first.length,starters:called.filter(p=>p.starter).length};
  if(long){extended.push(row);continue;}
  const old=baseline.find(r=>r.country===country&&r.invest===invest&&r.season===season);
  assert.equal(works,old.works);
  for(const k of ['players','ability','promoted','gap','called']){
   if(season===1)assert.equal(row[k],old[k]);
   row['old_'+k]=old[k];
  }
  rows.push(row);
 }
}
for(const country of countries){
 for(const invest of [0,1])record(country,invest);
 if(['ROU','GIB','SMR','AND'].includes(country))record(country,2);
}
assert.equal(rows.length,128);assert.equal(extended.length,64);
for(const [file,data] of [['recrutare-u20',rows],['academii-avansate',extended]]){
 const keys=Object.keys(data[0]);
 for(const r of data)for(const k of keys.slice(1))assert.ok(Number.isFinite(r[k]),k);
 writeFileSync(join(out,file+'.csv'),[keys,...data.map(r=>keys.map(k=>r[k]))].map(r=>r.join(',')).join('\n')+'\n');
 for(const invest of new Set(data.map(r=>r.invest))){
  const group=data.filter(r=>r.invest===invest);
  const stats=p=>({ovr:sum(group,p+'ability')/sum(group,p+'players'),gap:sum(group,p+'gap')/group.length,
   promoted:sum(group,p+'promoted'),called:sum(group,p+'called')});
  console.log(file,invest,group.length,invest<2?stats('old_'):'',stats(''),{unique:sum(group,'first'),starts:sum(group,'starters')});
 }
}
