import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import C from '../js/r23-career.js';
const ui=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8'),section=ui.slice(ui.indexOf('function cpxProgressAdvice('),ui.indexOf('function dashboard('));
function verifyCpx(C,api){
 const {cpxProgressAdvice:adv,cpxHomeNote:note}=api;
 const ok=(v,m)=>{if(!v)throw Error(m);};
 const eq=(a,b,m)=>ok(a===b,m+' ('+a+' != '+b+')');
 const opts=country=>({country,manager:'QA',name:'CPX QA',seed:42,color:'#15803d',globalCapitalVersion:1,globalEconomyVersion:1});
 const choose=s=>adv(s,C.clubBasic(s),C.finance(s),C.financeOutlook(s,true));
 const results=[];
 for(const country of ['AND','ROU','CAN','ENG','NGA']){
  for(const policy of [{},{globalCapitalVersion:1},{globalCapitalVersion:1,globalEconomyVersion:1}]){
   const s=C.createCurrent({...opts(country),globalCapitalVersion:undefined,globalEconomyVersion:undefined,...policy}),raw=C.pack(s),a=choose(s);
   ok(a,'missing starting advice '+country);
   eq(C.pack(s),raw,'advice changed saved bytes');eq(JSON.stringify(a),JSON.stringify(choose(C.unpack(raw))),'reload changed recommendation');
   eq((note('campus','Campus context',a)+note('finance','Finance context',a)).split('data-cpx-note=').length,2,'not exactly one advice note');
   if(a.kind==='invest'){
    const q=C.clubBasic(s).investments.find(x=>x.target===a.target);
    eq(a.cost,q.cost,'quote mismatch');eq(a.upkeep,q.extraUpkeep,'upkeep mismatch');ok(a.headroom>=C.finance(s).reserve,'reserve advisory');
    const n=C.commandCurrent(s,{type:'club-invest',target:a.target});
    eq(n.finance.balance,s.finance.balance-a.cost,'actual investment amount');
    const after=choose(n);ok(after&&['follow','risk'].includes(after.kind),'project not reflected');
    eq(C.pack(s),raw,'preview mutated source');
   }
   results.push({country,policy:policy.globalEconomyVersion?'recurring':policy.globalCapitalVersion?'capital':'legacy',...a});
  }
 }
 let s=C.createCurrent(opts('AND')),a=choose(s);
 ok(a.kind==='invest','starting project fixture');s=C.commandCurrent(s,{type:'club-invest',target:a.target});
 let p=C.clubBasic(s).advanced.projects[0],follow=choose(s);
 eq(follow.kind,'follow','pending project');eq(follow.project,p.id,'pending identity');
 let guard=0;while(C.calendarClock(s).day<p.dueDay){ok(++guard<=40,'project guard');s=C.commandCurrent(C.commandCurrent(s,C.fixture(s)?{type:'kickoff',mode:'full'}:{type:'bye'}),{type:'next'});}
 a=choose(s);eq(a.kind,'complete','ready project');eq(a.project,p.id,'ready identity');
 const n=C.commandCurrent(s,{type:'club-complete',project:a.project});eq(n.finance.balance,s.finance.balance,'completion charged twice');
 const v=C.clubBasic(n),f=C.finance(n),out=C.financeOutlook(n,true),raw=C.pack(n);
 const risk=adv(n,v,{...f,wageArrears:250},out);eq(risk.kind,'risk','arrears priority');
 const wait=adv(n,v,{...f,operationsArrears:0,wageArrears:0},{...out,low:f.reserve,shortfall:0});eq(wait.kind,'budget','advisory reserve');
 eq(adv({...n,phase:'live'},v,f,out),null,'live advice');eq(adv({...n,world:{current:{status:'ready'}}},v,f,out),null,'cup advice');
 eq(C.pack(n),raw,'selector tests changed state');
 return {founding:results,project:{country:'AND',readyDay:C.calendarClock(s).day,project:p.id,completed:true},risk: risk.kind,budget:wait.kind};
}
test('CPX-01: read-only actual career advice, all three economic policies, legal project and finance boundaries',()=>{
 const evaluate=new Function('C','tr','euro','esc',section+'\n'+verifyCpx.toString()+'\nreturn verifyCpx(C,{cpxProgressAdvice,cpxHomeNote});');
 for(const lang of ['ro','en']){
  const r=evaluate(C,(a,b)=>lang==='ro'?a:b,n=>n+' EUR',x=>String(x??''));
  assert.equal(r.founding.length,15);assert.equal(r.project.completed,true);
 }
});
test('CPX-01: single advice uses existing Home tiles and navigation, no new command',()=>{
 assert.ok(ui.includes("cpxHomeNote('finance',")&&ui.includes("cpxHomeNote('campus',"));
 assert.ok(ui.includes('progress?.tile===key?'));
 assert.ok(ui.includes('C.financeOutlook(s,true)'));
 assert.ok(!section.includes('C.command'));
});
