// Generate actual historical 1..5 upgrade careers in the exact pre-Rule-of-3 runtime.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve,join} from 'node:path';
import {mkdirSync,writeFileSync} from 'node:fs';
import C from '../js/r23-career.js';
import H from '../js/r24-club.js';
import Z from '../js/r24-save-codec.js';
const [oldRoot,target,out]=process.argv.slice(2);
assert.ok(oldRoot&&out&&['stadium','academy','training','medical'].includes(target));
const require=createRequire(import.meta.url),O=require(resolve(oldRoot,'js/r23-career.js')),OH=require(resolve(oldRoot,'js/r24-club.js'));
mkdirSync(out,{recursive:true});const report={status:'RUNNING',target,source:'bf0ec53489058b2b5edcd9d27c0537ab2d74c1d9',levels:[],pending:[],newOrders:[]};
const persist=()=>writeFileSync(join(out,'history.json'),JSON.stringify(report,null,2)+'\n');
let s=O.createCurrent({country:'GIB',manager:'QA',name:'Historical Facility Audit',seed:42,color:'#15803d'}),commands=0;
const go=(type,p={})=>{s=O.commandCurrent(s,{type,...p});commands++;assert.ok(commands<15000,'bounded historical career');assert.ok(O.seasonNumber(s)<=15,'historical affordability limit');};
function progress(){
 const c=s.world?.current;
 if(c&&c.status!=='complete'){go(c.status==='ready'?'cup-kickoff':c.status==='live'?'cup-advance':'cup-next',c.status==='report'?{}:{mode:'full'});return;}
 if(s.phase==='ready'){
  const v=O.clubBasic(s);if(v.canManage&&!v.sponsor)go('club-sponsor',{plan:'local'});
  if(O.fixture(s))go('kickoff',{mode:'full'});else go('bye');go('next');return;
 }
 if(s.phase==='complete'){const kind=O.worldNavigation(s).next[0];if(kind)go('cup-open',{kind});else go('season');return;}
 throw Error('Unexpected historical phase '+s.phase);
}
function compare(){
 const raw=O.pack(s),n=C.unpack(raw),old=O.clubBasic(s),v=C.clubBasic(n);
 assert.equal(C.pack(n),raw);assert.deepEqual(n.clubBasic,s.clubBasic);assert.deepEqual(n.finance,s.finance);
 for(const k of ['capacity','supporters','reputation','trainingBonus','injuryReduction','academyBonus','scoutingLevel'])assert.equal(v[k],old[k],k);
 assert.deepEqual(v.advanced.projects,old.advanced.projects);
 const day=O.calendarClock(s).day,oldUpkeep=OH.upkeepSchedule(s),newUpkeep=H.upkeepSchedule(n);
 for(let d=30;d<=day+30;d+=30)assert.equal(newUpkeep(d),oldUpkeep(d),'upkeep '+d);
 for(const k of ['balance','reserve','periodIncome','periodExpense','wageArrears','operationsArrears'])assert.equal(C.finance(n)[k],O.finance(s)[k],k);
 const compact=Z.compress(raw);assert.equal(Z.expand(compact),raw);assert.equal(C.pack(C.unpack(Z.expand(compact))),raw);
 return {n,v,raw,day};
}
persist();
try{
 for(let level=1;level<=5;level++){
  const {n,v,raw,day}=compare(),x=v.investments.find(z=>z.target===target);
  assert.equal(n.clubBasic.levels[target],level);assert.equal(x.visibleLevel,[0,1,2,2,2,3][level]);
  assert.equal(x.nextVisibleLevel,level===5?null:level===1?2:3);
  const old=O.clubBasic(s).investments.find(z=>z.target===target);
  if(level<5)assert.equal(x.cost,old.cost*(2**x.delta-1));
  if([2,4].includes(level)&&v.canManage&&x.affordable&&!x.busy){
   const updated=C.commandCurrent(n,{type:'club-invest',target}),event=updated.clubBasic.events.at(-1);
   assert.equal(event.level,5);assert.equal(event.ruleOf3,1);assert.equal(event.cost,x.cost);assert.equal(C.pack(n),raw);
   report.newOrders.push({physical:level,target:5,cost:x.cost});
  }
  report.levels.push({physical:level,visible:x.visibleLevel,next:x.nextVisibleLevel,day,cash:s.finance.balance,upkeep:H.upkeepSchedule(n)(day+1),format:JSON.parse(raw).format,byteExact:true});persist();
  if(level===5)break;
  while(!O.clubBasic(s).canManage||!O.clubBasic(s).investments.find(z=>z.target===target).affordable)progress();
  go('club-invest',{target});const project=O.clubBasic(s).advanced.projects.find(p=>p.target===target);assert.equal(project.level,level+1);
  compare();report.pending.push({physical:level,target:project.level,cost:project.cost,dueDay:project.dueDay,byteExact:true});persist();
  while(!O.clubBasic(s).canManage||!O.clubBasic(s).advanced.projects.find(p=>p.id===project.id)?.ready)progress();
  go('club-complete',{project:project.id});
 }
 report.status='PASS';report.commands=commands;persist();console.log(JSON.stringify(report));
}catch(e){report.status='FAIL';report.error=String(e);report.commands=commands;persist();throw e;}
