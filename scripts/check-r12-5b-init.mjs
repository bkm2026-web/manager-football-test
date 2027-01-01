import fs from 'node:fs';
import vm from 'node:vm';
import {context,hash,capture,saveCheckpoint} from './master-checkpoint.mjs';
const source=fs.readFileSync(new URL('../js/engine.js',import.meta.url),'utf8');
const config={name:'Master Resume QA',country:'România',difficulty:'accesibil',seed:2917,takeover:false};
const c=context(source,config,null);const run=s=>vm.runInContext(s,c,{timeout:180000});
const report=run(`(()=>{const operations=[],cash=[];let value=state.masterCash21;Object.defineProperty(state,'masterCash21',{configurable:true,enumerable:true,get(){return value},set(next){value=next;cash.push(JSON.parse(JSON.stringify(next.events.at(-1))));}});const summary=()=>({budget:state.club.budget,debt:state.club.debt||0,squad:state.squad.length,meanAge:state.squad.reduce((a,p)=>a+p.age,0)/state.squad.length,meanOvr:state.squad.reduce((a,p)=>a+p.ovr,0)/state.squad.length,projects:state.projects.length});const initial=summary();const act=(name,fn)=>{const before=summary(),index=cash.length;let result=fn();const after=summary(),events=cash.slice(index);if(Math.round((after.budget-before.budget)*100)!==events.reduce((a,e)=>a+e.net,0))throw Error('Cash mismatch '+name);validateSave(state);operations.push({name,before,after,result,events});};
act('bank borrow',()=>bankAction(false));
act('academy investment',()=>beginProject('academy'));
act('paid purchase',()=>{const p=state.market.filter(p=>p.kind!=='liber'&&p.kind!=='imprumut'&&p.sourceId!==undefined&&(p.price??p.value)>0&&canSign176(Math.round((p.price??p.value)*1.04),p.wage)).sort((a,b)=>(a.price??a.value)-(b.price??b.value))[0];if(!p)return {blocked:'no affordable listing'};buy(p.id);return {id:p.id,owned:state.squad.some(x=>x.id===p.id)};});
act('contract',()=>{for(const p of state.squad.filter(p=>p.age<35&&!p.loanIn).sort((a,b)=>a.wage-b.wage)){const ask=Math.max(50,wageAsk(p));const r=contractOffer26(p.id,Math.min(5,Math.max(2,p.cy||1)),Math.ceil(ask*1.04),Math.floor(ask),0);if(r.ok)return {id:p.id,...r};}return {blocked:'no accepted contract'};});
act('sale',()=>{for(const p of state.squad.filter(p=>sellable(p)).sort((a,b)=>a.ovr-b.ovr)){sell(p.id);if(!state.squad.some(x=>x.id===p.id))return {id:p.id,sold:true};}return {blocked:'no sale'};});
act('bank repayment',()=>bankAction(true));
const preSeason=summary();const audit=runAudit29(1);const final=summary();const copy=unpackState177(JSON.parse(JSON.stringify(packState177(state,nationFor177(state)))));validateSave(copy);if(copy.club.budget!==state.club.budget||copy.club.debt!==state.club.debt)throw Error('Codec balance mismatch');for(let i=0;i<cash.length;i++){const e=cash[i];if(e.id!==i+1||e.closing-e.opening!==e.net||Object.values(e.legs).reduce((a,b)=>a+b,0)!==e.net||(i&&cash[i-1].closing!==e.opening))throw Error('Journal mismatch');}if(Math.round((final.budget-initial.budget)*100)!==cash.reduce((a,e)=>a+e.net,0))throw Error('Season cash mismatch');return JSON.stringify({initial,operations,preSeason,audit,final,cash,codec:true});})()`);
fs.writeFileSync(process.argv[2],JSON.stringify({sourceHash:hash(source),config,...JSON.parse(report)},null,2));

saveCheckpoint(process.argv[3],{version:1,sourceHash:hash(source),config,phase:"closed",reports:[JSON.parse(report)],snapshot:capture(c)});
