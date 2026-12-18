// node scripts/audit-mgmt09.mjs /tmp/mgmt09 42
// MGMT-14: node scripts/audit-mgmt09.mjs /tmp/ENG42 42 listing ENG 15 "Riverside"
// Append the path to a completed run to resume it from the last saved season.
import C from '../js/r23-career.js';
import M from '../js/r23-match.js';
import Z from '../js/r24-save-codec.js';
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {mkdirSync,writeFileSync,readFileSync,copyFileSync} from 'node:fs';
const [out,seedText='42',variant='full',country='ROU',yearsText='10',name='Campus QA',resume]=process.argv.slice(2);
assert.ok(out);mkdirSync(out,{recursive:true});
const seed=Number(seedText),years=Number(yearsText);
assert.ok(Number.isInteger(years)&&years>0);
assert.ok(['full','control','listing'].includes(variant));
let s=C.createCurrent({country,manager:'QA',name,seed,color:'#15803d',inauguralWorldVersion:1,nationalBlockVersion:5,globalCapitalVersion:1,globalEconomyVersion:1,basic:true,finance:true,squad:true,marketBasic:true,competitionBasic:true,clubBasic:true,balanceVersion:1,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,basicEdition:1,advancedDefaults:true});
const write=(k,obj)=>writeFileSync(out+'/'+k+'.json',JSON.stringify(obj,null,2));
const snap=()=>({tier:s.tier,cash:s.finance.balance,expense:C.finance(s).periodExpense,players:C.user(s).players.map(p=>({id:p.id,name:p.name,role:p.role,age:p.age,ovr:M.quality(p),minutes:p.minutes,expires:s.squad.players[p.id].expires,wage:s.squad.players[p.id].wage})),lineup:s.lineup,levels:s.clubBasic.levels});
const snapInitial=snap();
for(const task of ['lineup','training','contracts','transfers','academy']){
 if(variant==='control'&&task==='transfers')continue;
 s=C.commandCurrent(s,{type:'management-delegate',task,...(task==='contracts'?{mode:'auto'}:task==='transfers'&&variant==='listing'?{enabled:true,listReserves:true}:{enabled:true})});
}
const audit=resume?JSON.parse(readFileSync(resume+'/audit.json','utf8')):[];
if(resume){
 assert.ok(audit.length>0&&audit.length<years);
 assert.deepEqual(JSON.parse(readFileSync(resume+'/initial.json','utf8')),snapInitial);
 s=C.unpack(readFileSync(resume+'/save-'+audit.length+'.json','utf8'));
 assert.equal(s.seed,seed);assert.equal(s.country,country);assert.equal(C.user(s).name,name);
 assert.equal(C.seasonNumber(s),audit.length+1);
 assert.deepEqual(snap(),audit.at(-1).next);
 if(resolve(resume)!==resolve(out))for(let i=1;i<=audit.length;i++)copyFileSync(resume+'/save-'+i+'.json',out+'/save-'+i+'.json');
}
write('initial',snapInitial);
for(let y=audit.length+1;y<=years;y++){
 const start=Date.now(),row={season:y,opening:snap(),actions:{},peakDebt:0,minimumCash:s.finance.balance,decisions:[],matches:[]};
 for(let i=0;C.seasonNumber(s)===y;i++){
  assert.ok(i<200);
  const q=s.managementBasic;
  assert.ok(q.autoLineup&&q.autoTraining&&q.autoAcademy&&q.contractMode==='auto'&&!!q.autoTransfers===(variant!=='control'));
  if(variant==='listing')assert.equal(q.autoListing,true);
  const step=C.simulationStep(s);
  assert.ok(step.action||step.stop==='season',JSON.stringify(step));
  const a=step.action||C.progression(s).action;
  row.actions[a.type]=(row.actions[a.type]||0)+1;
  if(['kickoff','cup-kickoff'].includes(a.type))assert.equal(a.assistantMode,'auto');
  if(a.type==='kickoff')row.matches.push({round:s.round+1,xi:s.lineup.map(id=>[id,M.quality(C.user(s).players.find(p=>p.id===id))])});
  if(a.type==='season'){
   row.result=C.summary(s);row.end=snap();row.table=C.table(s);
   row.plan=C.contractPlan(s);row.academy=C.academyPlan(s);
   row.deals=s.marketBasic.deals.filter(d=>d.season===y);
   row.promotions=s.academy.promotions.filter(d=>d.season===y);
   row.renewals=s.marketAdvanced.renewals.filter(d=>Math.ceil(d.day/365)===y);
   row.cups=s.world.history.filter(h=>h.season===y).map(h=>({kind:h.kind,winner:h.winner,rounds:h.rounds.map(r=>r.find(f=>[f.home,f.away].includes(s.clubId))).filter(Boolean)}));
  }
  const old=s;
  s=C.commandCurrent(s,a);
  if(s.marketAdvanced.renewals.length>old.marketAdvanced.renewals.length)row.decisions.push({round:old.round,players:s.marketAdvanced.renewals.slice(old.marketAdvanced.renewals.length)});
  row.minimumCash=Math.min(row.minimumCash,s.finance.balance);
  if(s.finance.entries.length!==old.finance.entries.length||s.squad.arrears)row.peakDebt=Math.max(row.peakDebt,C.finance(s).operationsArrears+s.squad.arrears);
 }
 assert.equal(C.seasonNumber(s),y+1);
 assert.equal(s.tier,row.result.to);
 row.next=snap();
 const raw=C.pack(s),compact=Z.compress(raw);
 s=C.unpack(Z.expand(compact));assert.equal(C.pack(s),raw);
 row.bytes=Buffer.byteLength(compact);row.ms=Date.now()-start;
 writeFileSync(out+'/save-'+y+'.json',raw);
 audit.push(row);write('audit',audit);
 console.log(y,row.result.tier,row.result.rank,row.result.points,row.next.cash,row.deals.length,row.peakDebt,row.ms);
}
