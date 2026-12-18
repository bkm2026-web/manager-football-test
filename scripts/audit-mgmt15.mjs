// Compare seasons 11–15 from identical end-of-season 10 checkpoints.
// --run resumes a copy of each baseline. Never overwrite the original save.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdirSync,readFileSync,writeFileSync,copyFileSync,existsSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import C from '../js/r23-career.js';
import {matrix,seeds} from './audit-mgmt14.mjs';

const run=process.argv[2]==='--run';
const [base,target]=process.argv.slice(run?3:2);
assert.ok(base&&target&&resolve(base)!==resolve(target));
const read=(dir,key)=>readFileSync(join(dir,key+'.json'),'utf8');
const readRows=dir=>JSON.parse(read(dir,'audit'));
const checkpoint=10,last=15;
function resume(from,to,country,seed,name){
 if(!existsSync(join(to,'audit.json'))){
  mkdirSync(to,{recursive:true});
  for(const key of ['initial',...Array.from({length:checkpoint},(_,i)=>'save-'+(i+1))])
   copyFileSync(join(from,key+'.json'),join(to,key+'.json'));
  writeFileSync(join(to,'audit.json'),JSON.stringify(readRows(from).slice(0,checkpoint)));
 }
 assert.equal(read(from,'save-10'),read(to,'save-10'));
 if(readRows(to).length<last)execFileSync(process.execPath,[
  fileURLToPath(new URL('./audit-mgmt09.mjs',import.meta.url)),to,String(seed),'listing',country,String(last),name,to
 ],{stdio:['ignore',2,2]});
}
function measure(dir,country,seed,modern){
 const rows=readRows(dir);
 assert.equal(rows.length,last);
 const s=C.unpack(read(dir,'save-15'));
 assert.equal(s.seed,seed);assert.equal(s.country,country);
 assert.equal(C.seasonNumber(s),last+1);
 const deals=s.rosterBasic.aiDeals;
 const data=rows.slice(checkpoint).map((row,i)=>{
  const y=checkpoint+i+1,r=row.result,h=s.journey.history[y-1];
  assert.equal(r.season,y);
  for(const key of ['tier','rank','played','points','to'])assert.equal(r[key],h[key]);
  const trades=deals.filter(d=>d.season===y);
  const involved=new Set(),busy=new Set(),players=new Set();
  for(const d of trades){
   assert.equal(d.recruitment,modern?1:undefined);
   for(const id of [d.buyer,d.seller]){
    assert.notEqual(id,s.clubId);
    assert.ok(!busy.has(d.window+':'+id));
    busy.add(d.window+':'+id);involved.add(id);
   }
   for(const p of [d.in,d.out]){
    assert.ok(!players.has(p.id));players.add(p.id);
   }
  }
  return {tier:r.tier,rank:r.rank,teams:r.clubs-1,clubs:involved.size,trades:trades.length,
   games:r.played,points:r.points,debt:row.peakDebt};
 });
 return data;
}
const pairs=[];
for(const [country,names] of Object.entries(matrix))for(const [i,seed] of seeds.entries()){
 const key=country+seed,from=join(base,key),to=join(target,key);
 if(run)resume(from,to,country,seed,names[i]);
 assert.equal(read(from,'save-10'),read(to,'save-10'));
 assert.deepEqual(readRows(from).slice(0,checkpoint),readRows(to).slice(0,checkpoint));
 pairs.push({key,before:measure(from,country,seed,false),after:measure(to,country,seed,true)});
}
const sum=(rows,k)=>rows.reduce((n,r)=>n+r[k],0);
function stats(rows){
 const d1=rows.filter(r=>r.tier===1);
 return {seasons:rows.length,trades:sum(rows,'trades'),clubs:sum(rows,'clubs'),teams:sum(rows,'teams'),
  topSeasons:d1.length,titles:d1.filter(r=>r.rank===1).length,topGames:sum(d1,'games'),topPoints:sum(d1,'points'),
  maxManagerDebt:Math.max(...rows.map(r=>r.debt))};
}
const all=pairs.flatMap(p=>p.before.map((before,i)=>({before,after:p.after[i]})));
const matched=all.filter(p=>p.before.tier===p.after.tier);
const compare=rows=>({before:stats(rows.map(p=>p.before)),after:stats(rows.map(p=>p.after))});
console.log(JSON.stringify({all:compare(all),sameDivision:compare(matched),pairs},null,2));
