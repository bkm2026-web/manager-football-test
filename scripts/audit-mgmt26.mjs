// node scripts/audit-mgmt26.mjs <checkout> <base|trial> ROU 123
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const load=createRequire(import.meta.url);
export const refs=JSON.parse(readFileSync(new URL('../docs/mgmt24-results.json',import.meta.url)));
// Against the very same player before ageRoster, measure how much of
// the normal decline was actually prevented. Only retained veterans.
export function maintenance(q,r,M){
 const step=q.age>=32?-2:-1;
 const old={...q},skill={GK:'save',DEF:'defend',MID:'pass',FWD:'finish'}[q.role];
 const eligible=q.age<=34&&q.minutes>=1350;
 for(const k of ['pace','pass','defend','finish','save','stamina']){
  old[k]=Math.max(15,q[k]+step);
  assert.equal(r[k],Math.max(15,q[k]+step+Number(eligible&&k===skill)));
 }
 const saved=M.quality(r)-M.quality(old);
 assert.ok(saved>=0&&saved<=1&&M.quality(r)<=M.quality(q));
 return {eligible:Number(eligible),saved};
}
export function annual(open,close,next,M,verify=false){
 const totals={};
 const teams=new Map([...next.teams,...next.journey.inactive].map(t=>[t.id,t]));
 const last=new Map(close.teams.map(t=>[t.id,t]));
 for(const team of open.teams){
  const before=last.get(team.id),after=teams.get(team.id);
  for(const p of team.players){
   const q=before.players.find(x=>x.id===p.id),r=after.players.find(x=>x.id===p.id);
   if(!q||!r)continue;
   assert.equal(r.age,p.age+1);
   const from=M.quality(p),end=M.quality(q),to=M.quality(r);
   const age=p.age<=23?'u23':p.age<=27?'24to27':p.age<=29?'28to29':'30plus';
   const minutes=q.minutes>=1350?'regular':q.minutes>=900?'rotation':'other';
   const key=[team.id===open.clubId?'own':'ai',age,minutes].join('/');
   const x=totals[key]??={n:0,from:0,during:0,net:0,top:0};
   if(verify&&team.id!==open.clubId&&p.age>=30){
    const {eligible,saved}=maintenance(q,r,M);
    x.eligible=(x.eligible||0)+eligible;
    x.saved=(x.saved||0)+saved;
   }
   x.n++;x.from+=from;x.during+=end-from;x.net+=to-from;x.top+=Number(to>=90);
  }
 }
 return totals;
}
export function run(root,arm,country,seed){
 assert.ok(['base','trial'].includes(arm));
 const C=load(resolve(root,'js/r23-career.js')),M=load(resolve(root,'js/r23-match.js'));
 const ref=refs.find(c=>c.country===country&&c.seed===seed);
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
  let result,close;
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
   if(a.type==='season'){result=C.summary(s);close=s;}
   const before=s;
   s=C.commandCurrent(s,a);
   if(a.type==='kickoff'){
    const m=s.match,k=m.home.id===C.USER?'home':'away',o=k==='home'?'away':'home';
    assert.equal(m.assistantMode,'auto');
    const start=m.origin.sides[k],stats=M.stats(m);
    for(const side of ['home','away']){
     const team=m[side],xi=m.origin.sides[side].xi;
     const players=team.players.filter(p=>xi.includes(p.id));
     assert.equal(players.length,11);
     starts.get(team.id).push(...players.map(p=>M.quality(p)));
    }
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
  if(arm==='base'||season===1)assert.deepEqual(check,ref.rows[season-1]);
  const mean=xs=>xs.reduce((a,b)=>a+b,0)/xs.length;
  const rivals=[];
  for(const [id,xs] of starts)if(id!==C.USER){assert.equal(xs.length,22);rivals.push(mean(xs));}
  assert.equal(starts.get(C.USER).length,games*11);
  const growth=annual(open,close,s,M,arm==='trial');
  rows.push({...check,own:mean(starts.get(C.USER)),ai:mean(rivals),best:Math.max(...rivals),growth,
   arrears:close.teams.filter(t=>t.id!==C.USER&&(close.marketBasic.aiAccounts.arrears[t.id]||close.marketBasic.aiAccounts.operatingArrears[t.id])).length});
  console.error(country,seed,season,tier,rank,points,JSON.stringify(growth));
 }
 return {country,seed,name,arm,rows};
}
// Reproduce the rejected rule only in an isolated copy of the baseline.
export function candidate(source){
 const old='for(const k of attributes)p[k]=M.clamp(p[k]+step,15,95);resetPlayer(p);';
 assert.equal(source.split(old).length,2);
 assert.ok(!source.includes('function seniorMaintenance('));
 return source.replace('function ageRoster(',`// MGMT-26. At rollover the age is already incremented. Established
// seniors aged 30–34 in the completed season can retain one point of
// their primary skill. This only offsets decline, never adds ability.
function seniorMaintenance(s,t,p,played,step){
 if(step>=0||t.id===USER||played<1350||p.age<31||p.age>35||
    s.globalEconomyVersion!==1||!s.squad?.trainingEvolution||
    !followOnActive(s,s.journey.season-1))return null;
 // Do not credit minutes combined on return from the manager's squad.
 if(s.marketBasic?.deals.some(d=>d.season===s.journey.season-1&&d.kind==='loan'&&
    (d.in?.id===p.id||d.out?.id===p.id)))return null;
 return {GK:'save',DEF:'defend',MID:'pass',FWD:'finish'}[p.role]??null;
}
function ageRoster(`).replace(old,`
 const keep=seniorMaintenance(s,t,p,played,step);
 for(const k of attributes)p[k]=M.clamp(p[k]+step+Number(k===keep),15,95);
 resetPlayer(p);`);
}
import {mkdtempSync,cpSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const [root,arm,country,seed]=process.argv.slice(2);
 const temp=arm==='trial'?mkdtempSync(resolve(tmpdir(),'mgmt26-')):null;
 try{
  if(temp){
   cpSync(resolve(root,'js'),resolve(temp,'js'),{recursive:true});
   const file=resolve(temp,'js/r23-career.js');
   writeFileSync(file,candidate(readFileSync(file,'utf8')));
  }
  console.log(JSON.stringify(run(temp??root,arm,country,Number(seed))));
 }finally{if(temp)rmSync(temp,{recursive:true,force:true});}
}
