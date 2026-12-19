// Run from the repository root, one process per career. No career state leaves memory.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import C from '../js/r23-career.js';
import M from '../js/r23-match.js';

const read=file=>JSON.parse(readFileSync(new URL('../docs/'+file,import.meta.url)));
export const reference=read('mgmt24-results.json');
const avg=(xs,f)=>xs.reduce((a,x)=>a+f(x),0)/xs.length;
const round=n=>+n.toFixed(4);
// JSON, as used in MGMT-24, encodes a negative zero as 0.
export const roundedXgd=x=>Number(x.toFixed(2))||0;
export function compareRoster(open,close){
 const prior=new Map(open.map(p=>[p.id,p]));
 const kept=close.filter(p=>prior.has(p.id)),added=close.filter(p=>!prior.has(p.id));
 return {retained:kept.length,added:added.length,
  growth:kept.reduce((v,p)=>v+M.quality(p)-M.quality(prior.get(p.id)),0),
  incoming:added.reduce((v,p)=>v+M.quality(p),0)};
}
function capture(s,starts){
 const m=s.match;
 for(const side of ['home','away']){
  const t=m[side],origin=m.origin.sides[side],xi=origin.xi;
  assert.equal(new Set(xi).size,11);
  const a=starts.get(t.id);
  for(const id of xi){
   const index=t.players.findIndex(p=>p.id===id),p=t.players[index];
   a.push({id,q:M.quality(p),age:p.age,energy:origin.energy[index],sharp:p.preparation.sharpness,condition:p.conditionFactor??1});
  }
 }
}
function seasonStats(open,s,starts,year){
 const youth=new Map(s.academyEvolution.graduates.map(g=>[g.id,g.club]));
 for(const g of s.academy.promotions)youth.set(g.id,C.USER);
 const trades=s.rosterBasic.aiDeals.filter(d=>d.season===year);
 const deals=s.marketBasic.deals.filter(d=>d.season===year);
 const acc=s.marketBasic.aiAccounts,f=C.finance(s);
 const clubs=s.teams.map(t=>{
  const id=t.id,own=id===C.USER,players=t.players,xi=starts.get(id);
  const before=open.teams.find(v=>v.id===id).players;
  const purchases=trades.filter(d=>d.buyer===id);
  const arrivals=new Set(purchases.map(d=>d.in.id));
  for(const d of trades)if(d.seller===id&&d.out)arrivals.add(d.out.id);
  for(const d of deals){
   if(own&&d.in)arrivals.add(d.in.id);
   if(!own&&d.clubId===id){
    if(d.aiReplacement)arrivals.add(d.aiReplacement.id);
    if(d.out&&d.kind==='sale')arrivals.add(d.out.id);
   }
  }
  assert.equal(xi.length,22*(own?s.teams.length-1:1));
  return {id,n:players.length,roster:round(avg(players,M.quality)),age:round(avg(players,p=>p.age)),
   ...compareRoster(before,players),xi:round(avg(xi,p=>p.q)),xiAge:round(avg(xi,p=>p.age)),
   u23:round(avg(xi,p=>+(p.age<=23))),veteran:round(avg(xi,p=>+(p.age>=30))),
   sharp:round(avg(xi,p=>p.sharp)),energy:round(avg(xi,p=>p.energy)),condition:round(avg(xi,p=>p.condition)),
   academy:own?s.clubBasic.levels.academy:s.worldEvolution.aiAcademies[id],
   youth:round(avg(xi,p=>+(youth.get(p.id)===id))),
   graduates:players.filter(p=>youth.get(p.id)===id).length,
   buys:own?deals.filter(d=>d.in).length:purchases.length,
   arrivals:arrivals.size,used:round(avg(xi,p=>+arrivals.has(p.id))),
   cash:own?f.balance:s.marketBasic.aiFunds[id].balance,
   debt:own?f.wageArrears+f.operationsArrears:acc.arrears[id]+acc.operatingArrears[id]};
 });
 for(const t of clubs)for(const [k,v] of Object.entries(t))if(k!=='id')assert.ok(Number.isFinite(v),k);
 return clubs;
}
export function run(country,seed){
 const ref=reference.find(c=>c.country===country&&c.seed===seed);
 const {name}=ref, years=ref.rows.length;
 let s=C.createCurrent({country,name,seed,manager:'QA',color:'#15803d',inauguralWorldVersion:1,
  nationalBlockVersion:5,globalCapitalVersion:1,globalEconomyVersion:1});
 for(const task of ['lineup','training','contracts','transfers','academy']){
  s=C.commandCurrent(s,{type:'management-delegate',task,...(task==='contracts'?{mode:'auto'}:
   task==='transfers'?{enabled:true,listReserves:true}:{enabled:true})});
 }
 const rows=[];
 for(let season=1;season<=years;season++){
  let games=0,cups=0,energy=0,injuries=0,xgd=0,points=0,changes=0,press=0,short=0,low=0,week=0,light=0,tot=0;
  let result,clubsData;
  const open=s,starts=new Map(s.teams.map(t=>[t.id,[]]));
  for(let i=0;C.seasonNumber(s)===season;i++){
   assert.ok(i<200);
   const q=s.managementBasic;
   assert.ok(q.autoLineup&&q.autoTraining&&q.autoAcademy&&q.autoListing&&q.autoTransfers&&q.contractMode==='auto');
   const next=C.simulationStep(s);
   assert.ok(next.action||next.stop==='season');
   const a=next.action||C.progression(s).action;
   if(['kickoff','cup-kickoff'].includes(a.type))assert.equal(a.assistantMode,'auto');
   if(a.type==='cup-kickoff')cups++;
   if(a.type==='season'){result=C.summary(s);clubsData=seasonStats(open,s,starts,season);}
   const before=s;
   s=C.commandCurrent(s,a);
   if(a.type==='kickoff'){
    const m=s.match,k=m.home.id===C.USER?'home':'away',o=k==='home'?'away':'home';
    assert.equal(m.assistantMode,'auto');
    const start=m.origin.sides[k],stats=M.stats(m);
    capture(s,starts);games++;
    const preset=C.squad(before).trainingEvolution.preset;
    if(preset==='advanced')week++;
    if(preset==='basic')light++;
    const plan=start.plan;
    if(JSON.stringify(plan)!==JSON.stringify(before.tactics))changes++;
    if(plan.press==='high')press++;
    if(plan.press==='low')low++;
    if(plan.build==='short')short++;
    for(const id of start.xi){energy+=start.energy[m[k].players.findIndex(p=>p.id===id)];tot++;}
    injuries+=stats[k].injuries;
    xgd+=stats[k].xg-stats[o].xg;
    points+=stats[k].goals>stats[o].goals?3:stats[k].goals===stats[o].goals?1:0;
   }
  }
  assert.equal(games,result.played);assert.equal(result.points,points);
  assert.equal(s.tier,result.to);
  const raw=C.pack(s);s=C.unpack(raw);assert.ok(C.pack(s)===raw);
  const {tier,rank,to,clubs,gf,ga}=result;
  const check={season,tier,rank,to,clubs,games,points,gf,ga,cups,energy:+(energy/tot).toFixed(3),
   injuries,xgd:roundedXgd(xgd),changes,press,low,short,week,light};
  assert.deepEqual(check,ref.rows[season-1]);
  rows.push({season,clubsData});
  console.error(country,seed,season,tier,rank,points,changes,week);
 }
 return {country,seed,name,rows};
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 console.log(JSON.stringify(run(process.argv[2],Number(process.argv[3]))));
}
