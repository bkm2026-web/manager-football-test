// From repo root: node scripts/audit-mgmt24.mjs ROU 123 > ROU123.json
// First two seeds retain the MGMT-23 pairings. No save data leaves memory.
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {readFileSync} from 'node:fs';

const names=JSON.parse(readFileSync(new URL('./mgmt21-clubs.json',import.meta.url))).clubs;
export const countries=Object.keys(names),seeds=[123,509,2027],years=25;
export function run(country,seed){
 const root=resolve(process.cwd());
 assert.ok(countries.includes(country)&&seeds.includes(seed));
 const load=createRequire(import.meta.url);
 const C=load(resolve(root,'js/r23-career.js')),M=load(resolve(root,'js/r23-match.js'));
 const name=names[country][[1,0,2][seeds.indexOf(seed)]];
 let s=C.createCurrent({country,name,seed,manager:'QA',color:'#15803d',inauguralWorldVersion:1,
  nationalBlockVersion:5,globalCapitalVersion:1,globalEconomyVersion:1});
 for(const task of ['lineup','training','contracts','transfers','academy']){
  s=C.commandCurrent(s,{type:'management-delegate',task,...(task==='contracts'?{mode:'auto'}:
   task==='transfers'?{enabled:true,listReserves:true}:{enabled:true})});
 }
 const rows=[];
 for(let season=1;season<=years;season++){
  let games=0,cups=0,energy=0,injuries=0,xgd=0,points=0,changes=0,press=0,short=0,low=0,week=0,light=0,tot=0;
  let result;
  for(let i=0;C.seasonNumber(s)===season;i++){
   assert.ok(i<200);
   const q=s.managementBasic;
   assert.ok(q.autoLineup&&q.autoTraining&&q.autoAcademy&&q.autoListing&&q.autoTransfers&&q.contractMode==='auto');
   const next=C.simulationStep(s);
   assert.ok(next.action||next.stop==='season');
   const a=next.action||C.progression(s).action;
   if(['kickoff','cup-kickoff'].includes(a.type))assert.equal(a.assistantMode,'auto');
   if(a.type==='cup-kickoff')cups++;
   if(a.type==='season')result=C.summary(s);
   const before=s;
   s=C.commandCurrent(s,a);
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
  rows.push({season,tier,rank,to,clubs,games,points,gf,ga,cups,energy:+(energy/tot).toFixed(3),
   injuries,xgd:+xgd.toFixed(2),changes,press,low,short,week,light});
  console.error(country,seed,season,tier,rank,points,changes,week);
 }
 return {country,seed,name,rows};
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 console.log(JSON.stringify(run(process.argv[2],Number(process.argv[3]))));
}
