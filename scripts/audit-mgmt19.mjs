// node scripts/audit-mgmt19.mjs <before traces> <after traces> [--timing]
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
const [before,after,timing]=process.argv.slice(2);
assert.ok(before&&after&&(!timing||timing==='--timing'));
const read=f=>JSON.parse(readFileSync(f,'utf8'));
const digest=f=>createHash('sha256').update(readFileSync(f)).digest('hex');
const keys=read(new URL('../docs/mgmt14-seasons.json',import.meta.url)).map(x=>x.country+x.seed).sort();
assert.equal(new Set(keys).size,12);
const baseline=read(new URL('../docs/mgmt18-results.json',import.meta.url));
const sum=(rs,f)=>rs.reduce((n,r)=>n+f(r),0);
const ratio=(x,n)=>n?Number((x/n).toFixed(3)):null;
const isD1=r=>r.tier===1;
const pairs=[];
for(const key of keys){
 let a,b;
 for(let y=11;y<=15;y++){
  const get=(root,prev)=>{
   const r=read(join(root,key,y+'.json'));
   assert.equal(r.y,y);assert.equal(r.key,key);
   assert.equal(r.closing,digest(join(root,key,'save-'+y+'.json')));
   if(prev){assert.equal(r.opening,prev.closing);assert.equal(r.tier,prev.to);}
   assert.ok(r.points>=0&&r.points<=r.manager.games*3&&r.rank>=1);
   for(const g of [r.manager,r.ai]){
    assert.equal(g.starts,g.games*11);
    for(const n of Object.values(g))assert.ok(Number.isSafeInteger(n)&&n>=0);
    assert.ok(g.sharpness<=g.starts*100&&g.load<=g.starts*100&&g.energy<=g.starts*10000);
   }
   return r;
  };
  a=get(before,a);b=get(after,b);
  const ref=baseline.seasons.find(x=>x.key===key&&x.year===y);
  assert.ok(ref);
  for(const field of ['tier','rank','points'])assert.equal(a[field],ref[field]);
  if(y===11)assert.equal(a.opening,b.opening);
  assert.equal(a.ai.sharpness,70*a.ai.starts);
  assert.equal(a.peakBytes,0);assert.ok(b.peakBytes>0);
  pairs.push({before:a,after:b});
 }
}
function profile(rs,k){
 const n=field=>sum(rs,r=>r[k][field]),mean=field=>ratio(n(field),n('starts'));
 const growth={};
 for(const band of ['Young','Prime','Veteran']){
  const count=sum(rs,r=>r.growth[k+band]?.n??0),delta=sum(rs,r=>r.growth[k+band]?.delta??0);
  growth[band]={count,mean:ratio(delta,count)};
 }
 return {starts:n('starts'),sharpness:mean('sharpness'),bench:ratio(n('benchSharpness'),n('bench')),
  energy:ratio(n('energy'),100*n('starts')),load:mean('load'),heavy:n('heavy'),ovr:mean('ovr'),
  injuries:n('injuries'),injuriesPer100TeamGames:ratio(100*n('injuries'),n('games')),growth};
}
function summary(rs){
 const games=sum(rs,r=>r.manager.games),points=sum(rs,r=>r.points);
 return {seasons:rs.length,games,points,ppg:ratio(points,games),titles:rs.filter(r=>isD1(r)&&r.rank===1).length,
  promotions:rs.filter(r=>r.to<r.tier).length,relegations:rs.filter(r=>r.to>r.tier).length};
}
function overview(rs){
 return {...summary(rs),fixtures:sum(rs,r=>r.manager.games+r.ai.games)/2,ai:profile(rs,'ai'),manager:profile(rs,'manager'),
  peakBytes:Math.max(...rs.map(r=>r.peakBytes))};
}
const common=pairs.filter(p=>isD1(p.before)&&isD1(p.after));
const results={};
for(const name of ['before','after']){
 const rs=pairs.map(p=>p[name]);
 results[name]={all:overview(rs),d1:overview(rs.filter(isD1)),bothD1:overview(common.map(p=>p[name])),
  countries:Object.fromEntries([...new Set(keys.map(k=>k.slice(0,3)))].map(c=>{
   const country=rs.filter(r=>r.key.startsWith(c));
   return [c,{all:summary(country),d1:summary(country.filter(isD1))}];
  }))};
 for(const section of ['all','d1'])if(name==='before'){
  const r=results.before[section],ref=baseline[section];
  for(const field of ['seasons','games','titles','points','fixtures'])assert.equal(r[field],ref[field]);
  for(const team of ['ai','manager'])for(const field of ['ovr','sharpness','energy'])
   assert.equal(r[team][field],ref[team][field]);
 }
 if(timing){
  const times=rs.map(r=>r.ms).sort((a,b)=>a-b);
  console.error(name,'ms mean',ratio(sum(rs,r=>r.ms),rs.length),'median',(times[29]+times[30])/2);
 }
}
results.rows=pairs.map(({before:a,after:b})=>{
 const fields=r=>({tier:r.tier,rank:r.rank,points:r.points,games:r.manager.games,to:r.to,closing:r.closing});
 return {key:a.key,y:a.y,...(a.y===11?{opening:a.opening}:{}),before:fields(a),after:fields(b)};
});
console.log(JSON.stringify(results,null,2));
