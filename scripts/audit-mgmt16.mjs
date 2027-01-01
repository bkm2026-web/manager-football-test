// Compare the domestic squads at each season boundary against an MGMT-15 run.
// Use --run with a separate empty output directory to resume the S10 saves.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {existsSync,readFileSync,mkdirSync,copyFileSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import C from '../js/r23-career.js';
import M from '../js/r23-match.js';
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
const clubs=s=>[...s.teams,...s.journey.inactive].filter(t=>t.id!==s.clubId);
const byId=items=>new Map(items.map(p=>[p.id,p]));
const sum=(list,f)=>list.reduce((n,x)=>n+f(x),0);
const sortedRoles=t=>t.players.map(p=>p.role).sort();
function measure(dir,country,seed,modern){
 const audit=rows(dir);
 assert.equal(audit.length,15);
 let prev=C.unpack(read(dir,'save-10'));
 const data=[];
 for(let y=11;y<=15;y++){
  const s=C.unpack(read(dir,'save-'+y)),q=s.managementBasic;
  assert.equal(s.seed,seed);assert.equal(s.country,country);assert.equal(C.seasonNumber(s),y+1);
  assert.ok(q.autoLineup&&q.autoTraining&&q.autoAcademy&&q.autoTransfers&&q.autoListing&&q.contractMode==='auto');
  const h=s.journey.history[y-1],r=audit[y-1],market=s.marketBasic,a=market.aiAccounts;
  for(const k of ['season','rank','tier','points','played'])assert.equal(h[k],r.result[k]);
  const start=byId(clubs(prev)),free=byId(market.free);
  const transfers=market.deals.filter(d=>d.season===y&&d.kind!=='loan');
  const trades=s.rosterBasic.aiDeals.filter(d=>d.season===y);
  const moved=new Set([...transfers,...trades].flatMap(d=>[d.in?.id,d.out?.id,d.aiReplacement?.id]));
  const grads=s.academyEvolution.graduates.filter(g=>g.season===y+1);
  const stat={tier:h.tier,rank:h.rank,points:h.points,games:h.played,managerDebt:r.peakDebt,
   clubs:start.size,free:free.size,players:0,totalAge:0,xiQuality:0,graduates:grads.length,successions:0,
   upgrade:0,renewals:0,oneYear:0,threeYears:0,aiDebt:0,trades:trades.length,domesticPurchases:0};
  for(const d of transfers.filter(d=>d.kind==='purchase'&&start.has(d.clubId))){
   assert.equal(d.in.role,d.aiReplacement.role);
   stat.domesticPurchases++;
  }
  assert.equal(clubs(s).length,start.size);
  for(const t of clubs(s)){
   const old=start.get(t.id),now=byId(t.players);
   assert.deepEqual(sortedRoles(t),sortedRoles(old));
   assert.ok(market.aiFunds[t.id].balance>=0);
   stat.aiDebt+=a.arrears[t.id]+a.operatingArrears[t.id];
   stat.players+=t.players.length;
   stat.totalAge+=sum(t.players,p=>p.age);
   for(const role of new Set(M.roles)){
    const n=M.roles.filter(r=>r===role).length;
    stat.xiQuality+=sum(t.players.filter(p=>p.role===role).map(M.quality).sort((a,b)=>b-a).slice(0,n),v=>v);
   }
   let changes=0;
   for(const p of old.players){
    if(moved.has(p.id)||p.age>=36)continue;
    const c=prev.marketBasic.aiAccounts.contracts[p.id],v=a.contracts[p.id];
    if(now.has(p.id)){
     if(c.expires>y){assert.deepEqual(v,c);continue;}
     assert.equal(v.signed,y+1);
     if(modern&&p.age>=32)assert.equal(v.expires,y+1);
     stat.renewals++;
     if(v.expires===y+1)stat.oneYear++;
     if(v.expires===y+3)stat.threeYears++;
     continue;
    }
    assert.ok(modern&&p.age>=30&&free.has(p.id)&&!v);
    assert.equal(c.expires,y);
    assert.equal(++changes,1);
    const candidates=grads.filter(g=>g.club===t.id&&g.role===p.role);
    assert.equal(candidates.length,1);
    const g=candidates[0];
    assert.ok(now.has(g.id)&&g.ability>=M.quality(p)+2);
    stat.successions++;stat.upgrade+=g.ability-M.quality(p);
   }
  }
  data.push(stat);prev=s;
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
 const total=k=>sum(data,r=>r[k]),top=data.filter(r=>r.tier===1);
 const mean=(k,n)=>n?+(total(k)/n).toFixed(2):null;
 return {seasons:data.length,clubs:total('clubs'),graduates:total('graduates'),successions:total('successions'),
  meanFree:mean('free',data.length),meanUpgrade:mean('upgrade',total('successions')),meanAge:mean('totalAge',total('players')),
  meanXI:mean('xiQuality',11*total('clubs')),renewals:total('renewals'),oneYear:total('oneYear'),
  threeYears:total('threeYears'),trades:total('trades'),domesticPurchases:total('domesticPurchases'),
  maxAIDebt:Math.max(...data.map(r=>r.aiDebt)),maxManagerDebt:Math.max(...data.map(r=>r.managerDebt)),
  topSeasons:top.length,titles:top.filter(r=>r.rank===1).length,topGames:sum(top,r=>r.games),topPoints:sum(top,r=>r.points)};
}
const all=pairs.flatMap(p=>p.before.map((before,i)=>({before,after:p.after[i]})));
const compare=rs=>({before:stats(rs.map(r=>r.before)),after:stats(rs.map(r=>r.after))});
console.log(JSON.stringify({all:compare(all),sameDivision:compare(all.filter(p=>p.before.tier===p.after.tier)),pairs},null,2));
