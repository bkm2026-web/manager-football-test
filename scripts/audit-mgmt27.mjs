// Run each career in its own Node process. Observe all league XIs at kickoff.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {readFileSync} from 'node:fs';
const load=createRequire(import.meta.url);
const refs=JSON.parse(readFileSync(new URL('../docs/mgmt24-results.json',import.meta.url)));
export const pilot=['ROU123','ESP123','DEN509','JPN509'];
export const full=['ROU123','ROU509','ROU2027','ESP123','BRA123','ENG123','JPN509','POR123','RSA123'];
export function activity(matches,id,round){
 const after=matches.filter(m=>m.round>round);
 const starts=after.filter(m=>m.ids.includes(id)).length;
 return {starts,games:after.length,regular:Number(after.length>0&&2*starts>=after.length)};
}
const mean=xs=>xs.reduce((a,b)=>a+b,0)/xs.length;
function observe(s,year,table){
 const user=s.clubId;
 const trades=s.rosterBasic.aiDeals.filter(d=>d.season===year);
 const ai=[...table.keys()].filter(id=>id!==user);
 const youth=new Map(s.academyEvolution.graduates.map(g=>[g.id,g.club]));
 const recruits=[];
 for(const d of trades){
  if(!ai.includes(d.buyer))continue;
  const matches=table.get(d.buyer);
  const a=activity(matches,d.in.id,d.round);
  recruits.push({source:d.source||'domestic',q:d.in.ability,...a});
 }
 const xi=id=>mean(table.get(id).flatMap(m=>m.q));
 const homegrown=ai.flatMap(id=>table.get(id).flatMap(m=>m.ids.map(p=>Number(youth.get(p)===id))));
 const accounts=s.marketBasic.aiAccounts;
 const total=k=>recruits.reduce((n,x)=>n+x[k],0);
 return {own:xi(user),ai:mean(ai.map(xi)),best:Math.max(...ai.map(xi)),youth:mean(homegrown),
  debt:ai.filter(id=>accounts.arrears[id]||accounts.operatingArrears[id]).length,
  buys:recruits.length,ability:total('q'),starts:total('starts'),opportunities:total('games'),regular:total('regular'),
  unused:recruits.filter(r=>!r.starts).length,imports:recruits.filter(r=>r.source==='global').length,
  free:recruits.filter(r=>r.source==='free').length};
}
export function run(root,arm,key,years){
 assert.ok(['base','trial'].includes(arm));
 const file=load.resolve(resolve(root,'js/r23-match.js')),M=load(file);
 let table,round;
 load.cache[file].exports={...M,create(...args){
  if(round&&args[9]?.venue==='league'&&args[9]?.managedId==='r23:club'){
   for(const i of [0,1]){
    const t=args[i],ids=args[i+2];
    assert.equal(new Set(ids).size,11);
    table.get(t.id).push({round,ids:[...ids],q:ids.map(id=>M.quality(t.players.find(p=>p.id===id)))});
   }
  }
  return M.create(...args);
 }};
 const C=load(resolve(root,'js/r23-career.js'));
 load.cache[file].exports=M;
 const ref=refs.find(c=>c.country+c.seed===key);
 const {name,country,seed}=ref;
 let s=C.createCurrent({country,name,seed,manager:'QA',color:'#15803d',inauguralWorldVersion:1,
  nationalBlockVersion:5,globalCapitalVersion:1,globalEconomyVersion:1});
 for(const task of ['lineup','training','contracts','transfers','academy']){
  s=C.commandCurrent(s,{type:'management-delegate',task,...(task==='contracts'?{mode:'auto'}:
   task==='transfers'?{enabled:true,listReserves:true}:{enabled:true})});
 }
 const rows=[];
 for(let season=1;season<=years;season++){
  let games=0,cups=0,energy=0,injuries=0,xgd=0,points=0,changes=0,press=0,short=0,low=0,week=0,light=0,tot=0;
  let result,close;
  table=new Map(s.teams.map(t=>[t.id,[]]));
  for(let i=0;C.seasonNumber(s)===season;i++){
   assert.ok(i<200);
   const q=s.managementBasic;
   assert.ok(q.autoLineup&&q.autoTraining&&q.autoAcademy&&q.autoListing&&q.autoTransfers&&q.contractMode==='auto');
   const next=C.simulationStep(s);
   assert.ok(next.action||next.stop==='season');
   const a=next.action||C.progression(s).action;
   if(['kickoff','cup-kickoff'].includes(a.type))assert.equal(a.assistantMode,'auto');
   if(a.type==='cup-kickoff')cups++;
   if(a.type==='season'){result=C.summary(s);close=s;}
   const before=s;
   round=['kickoff','bye'].includes(a.type)?s.round+1:0;
   s=C.commandCurrent(s,a);
   round=0;
   if(a.type==='kickoff'){
    const m=s.match,k=m.home.id===C.USER?'home':'away',o=k==='home'?'away':'home';
    assert.equal(m.assistantMode,'auto');
    const start=m.origin.sides[k],stats=M.stats(m);
    games++;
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
   injuries,xgd:Number(xgd.toFixed(2))||0,changes,press,low,short,week,light};
  if(arm==='base')assert.deepEqual(check,ref.rows[season-1]);
  for(const ms of table.values())assert.equal(ms.length,games);
  const metrics=observe(close,season,table);
  rows.push({...check,...metrics});
  console.error(key,arm,season,tier,rank,metrics.buys,metrics.regular);
 }
 return {key,country,name,seed,arm,rows};
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const [root,arm,key,n]=process.argv.slice(2);
 console.log(JSON.stringify(run(root,arm,key,Number(n))));
}
