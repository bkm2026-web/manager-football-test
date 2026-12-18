// node scripts/audit-mgmt09.mjs /tmp/mgmt09 42
import C from '../js/r23-career.js';
import M from '../js/r23-match.js';
import Z from '../js/r24-save-codec.js';
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
const [out,seedText='42',variant='full']=process.argv.slice(2);
assert.ok(out);mkdirSync(out,{recursive:true});
const seed=Number(seedText);
let s=C.createCurrent({country:'ROU',manager:'QA',name:'Campus QA',seed,color:'#15803d',inauguralWorldVersion:1,nationalBlockVersion:5,globalCapitalVersion:1,globalEconomyVersion:1,basic:true,finance:true,squad:true,marketBasic:true,competitionBasic:true,clubBasic:true,balanceVersion:1,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,basicEdition:1,advancedDefaults:true});
const write=(k,obj)=>writeFileSync(out+'/'+k+'.json',JSON.stringify(obj,null,2));
const snap=()=>({tier:s.tier,cash:s.finance.balance,expense:C.finance(s).periodExpense,players:C.user(s).players.map(p=>({id:p.id,name:p.name,role:p.role,age:p.age,ovr:M.quality(p),minutes:p.minutes,expires:s.squad.players[p.id].expires,wage:s.squad.players[p.id].wage})),lineup:s.lineup,levels:s.clubBasic.levels});
write('initial',snap());
for(const task of ['lineup','training','contracts','transfers','academy']){
 if(variant==='control'&&task==='transfers')continue;
 s=C.commandCurrent(s,{type:'management-delegate',task,...(task==='contracts'?{mode:'auto'}:task==='transfers'&&variant==='listing'?{enabled:true,listReserves:true}:{enabled:true})});
}
const audit=[];
for(let y=1;y<=10;y++){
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
