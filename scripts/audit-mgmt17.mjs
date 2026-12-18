// Compare the AI transfers at each season boundary against an MGMT-16 run.
// Use --run with a separate empty output directory to resume the S10 saves.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {existsSync,readFileSync,mkdirSync,copyFileSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import C from '../js/r23-career.js';
import T from "../js/r24-market.js";
import {matrix,seeds} from './audit-mgmt14.mjs';

const run=process.argv[2]==='--run';
const [base,target]=process.argv.slice(run?3:2);
assert.ok(base&&target&&resolve(base)!==resolve(target));
const read=(dir,key)=>readFileSync(join(dir,key+'.json'),'utf8');
const rows=dir=>JSON.parse(read(dir,'audit'));
function resume(from,to,country,seed,name){
 if(!existsSync(join(to,'audit.json'))){
  mkdirSync(to,{recursive:true});
  for(const key of ['initial',...Array.from({length:10},(_,i)=>'save-'+(i+1))])
   copyFileSync(join(from,key+'.json'),join(to,key+'.json'));
  writeFileSync(join(to,'audit.json'),JSON.stringify(rows(from).slice(0,10)));
 }
 assert.ok(read(from,'save-10')===read(to,'save-10'));
 if(rows(to).length<15)execFileSync(process.execPath,[
  fileURLToPath(new URL('./audit-mgmt09.mjs',import.meta.url)),to,String(seed),'listing',country,'15',name,to
 ],{stdio:['ignore',2,2]});
}

function measure(dir,country,seed,modern){
 const audit=rows(dir),data=[];
 assert.equal(audit.length,15);
 for(let y=11;y<=15;y++){
  const s=C.unpack(read(dir,'save-'+y)),q=s.managementBasic;
  assert.equal(s.seed,seed);assert.equal(s.country,country);
  assert.equal(C.seasonNumber(s),y+1);
  assert.ok(q.autoLineup&&q.autoTraining&&q.autoAcademy&&q.autoTransfers&&q.autoListing&&q.contractMode==='auto');
  const h=s.journey.history[y-1],r=audit[y-1],m=s.marketBasic,a=m.aiAccounts;
  for(const k of ['season','rank','tier','points','played'])assert.equal(h[k],r.result[k]);
  const stat={season:y,tier:h.tier,rank:h.rank,points:h.points,games:h.played,
   managerDebt:r.peakDebt,aiDebt:0,domestic:0,imports:0,exports:0,abroad:0,free:0,
   contested:0,maxBids:0,internationalFees:0,freePool:m.free.length};
  for(const [id,f] of Object.entries(m.aiFunds)){
   assert.ok(f.balance>=0);
   stat.aiDebt+=a.arrears[id]+a.operatingArrears[id];
  }
  const busy=new Set(),moved=new Set(),countries=new Set();
  for(const d of s.rosterBasic.aiDeals.filter(d=>d.season===y)){
   assert.equal(d.in.role,d.out.role);
   for(const p of [d.in,d.out]){
    assert.ok(!moved.has(p.id));
    moved.add(p.id);
   }
   for(const id of [d.buyer,d.seller].filter(Boolean)){
    const key=d.window+'|'+id;
    assert.ok(id!==s.clubId&&!busy.has(key));
    busy.add(key);
    if(!m.aiFunds[id]){
     countries.add(id.split(':')[0]);
     assert.ok(T.foreignFunds(s,id)>=0);
    }
   }
   if(d.recruitment===1){stat.domestic++;continue;}
   assert.ok(modern&&d.recruitment===2&&d.bidders>=1);
   if(d.bidders>1)stat.contested++;
   stat.maxBids=Math.max(stat.maxBids,d.bidders);
   if(d.source==='free'){
    assert.equal(d.seller,null);assert.equal(d.amount,0);stat.free++;
   }else{
    assert.equal(d.source,'global');
    assert.notEqual(d.buyer.split(':')[0],d.seller.split(':')[0]);
    assert.equal(d.amount,T.value(d.in,s)-T.value(d.out,s));
    if(m.aiFunds[d.buyer])stat.imports++;
    else if(m.aiFunds[d.seller])stat.exports++;
    else stat.abroad++;
    stat.internationalFees+=d.amount;
   }
  }
  for(const d of m.deals.filter(d=>d.season===y))
   for(const p of [d.in,d.out,d.aiReplacement])if(p)assert.ok(!moved.has(p.id));
  data.push({...stat,countries:[...countries].sort()});
 }
 return data;
}
const pairs=[];
for(const [country,names] of Object.entries(matrix))for(const [i,seed] of seeds.entries()){
 const key=country+seed,from=join(base,key),to=join(target,key);
 if(run)resume(from,to,country,seed,names[i]);
 assert.ok(read(from,'save-10')===read(to,'save-10'));
 assert.deepEqual(rows(from).slice(0,10),rows(to).slice(0,10));
 pairs.push({key,before:measure(from,country,seed,false),after:measure(to,country,seed,true)});
}
function stats(data){
 const top=data.filter(r=>r.tier===1);
 const sum=(k,rows=data)=>rows.reduce((n,r)=>n+r[k],0),peak=k=>Math.max(...data.map(r=>r[k]));
 const international=sum('imports')+sum('exports')+sum('abroad');
 return {seasons:data.length,deals:sum('domestic')+international+sum('free'),domestic:sum('domestic'),
  international,imports:sum('imports'),exports:sum('exports'),abroad:sum('abroad'),free:sum('free'),
  contested:sum('contested'),maxBids:peak('maxBids'),internationalFees:sum('internationalFees'),
  foreignCountries:new Set(data.flatMap(r=>r.countries)).size,meanFree:+(sum('freePool')/data.length).toFixed(2),
  maxAIDebt:peak('aiDebt'),maxManagerDebt:peak('managerDebt'),
  topSeasons:top.length,titles:top.filter(r=>r.rank===1).length,topGames:sum('games',top),topPoints:sum('points',top)};
}
const all=pairs.flatMap(p=>p.before.map((before,i)=>({before,after:p.after[i]})));
const compare=rs=>({before:stats(rs.map(r=>r.before)),after:stats(rs.map(r=>r.after))});
console.log(JSON.stringify({all:compare(all),sameDivision:compare(all.filter(p=>p.before.tier===p.after.tier)),pairs},null,2));
