import fs from 'node:fs';
import vm from 'node:vm';
import {hash,saveCheckpoint,loadCheckpoint,context,capture} from './master-checkpoint.mjs';
const args=process.argv.slice(2),opt=(k,d)=>args.includes(k)?args[args.indexOf(k)+1]:d;
const path=opt('--checkpoint',null), action=opt('--action','season'), timeout=Number(opt('--timeout-ms','180000'));
if(!path||!['init','season','transition','probe-step','audit-chunk','management'].includes(action)||!Number.isSafeInteger(timeout)||timeout<1000)throw Error('Use --checkpoint PATH --action init|season|transition|probe-step|audit-chunk');
const source=fs.readFileSync(new URL('../js/engine.js',import.meta.url),'utf8'),sourceHash=hash(source);
let p;
if(action==='init'){
 if(fs.existsSync(path))throw Error('Checkpoint already exists');
 const config={name:'Master Resume QA',country:opt('--country','România'),difficulty:'accesibil',seed:Number(opt('--seed','2917')),takeover:false};
 if(!Number.isSafeInteger(config.seed)||config.seed<0||config.seed>0xffffffff)throw Error('Invalid seed');
 const c=context(source,config,null,timeout);p={version:1,sourceHash,config,phase:'ready',reports:[],snapshot:capture(c,timeout)};
}else{
 p=loadCheckpoint(path,sourceHash);const c=context(source,p.config,p.snapshot,timeout);
 // QA only: observe committed journal assignments.
 const captured=vm.runInContext(`(()=>{const out={pairs:[],cash:[],start:{}};for(const [key,dest] of [['masterJournal21','pairs'],['masterCash21','cash']]){let value=state[key];out.start[dest]=value?.count||0;Object.defineProperty(state,key,{configurable:true,enumerable:true,get(){return value},set(next){value=next;if(next?.count>out.start[dest])out[dest].push(JSON.parse(JSON.stringify(next.events.at(-1))));}});}return out;})()`,c,{timeout});
 if(action==='management'){
 if(p.phase!=='ready'||p.auditChunks?.length||p.management?.some(x=>x.season===p.snapshot.state.season))throw Error('Management already applied or invalid phase');
 const result=JSON.parse(vm.runInContext(`(()=>{const operations=[],cash=[];const original=Object.getOwnPropertyDescriptor(state,'masterCash21');Object.defineProperty(state,'masterCash21',{...original,set(next){original.set(next);cash.push(JSON.parse(JSON.stringify(next.events.at(-1))));}});const summary=()=>({budget:state.club.budget,debt:state.club.debt||0,squad:state.squad.length,meanAge:state.squad.reduce((a,p)=>a+p.age,0)/state.squad.length,meanOvr:state.squad.reduce((a,p)=>a+p.ovr,0)/state.squad.length,projects:state.projects.length});const initial=summary();const act=(name,fn)=>{const before=summary(),index=cash.length;let result=fn();const after=summary(),events=cash.slice(index);if(Math.round((after.budget-before.budget)*100)!==events.reduce((a,e)=>a+e.net,0))throw Error('Cash mismatch '+name);validateSave(state);operations.push({name,before,after,result,events});};
act('bank borrow',()=>bankAction(false));
act('academy investment',()=>beginProject('academy'));
act('training investment',()=>beginProject('training'));
// Preserve cash for academy and training next season.
act('paid purchase',()=>{const p=state.market.filter(p=>p.kind!=='liber'&&p.kind!=='imprumut'&&p.sourceId!==undefined&&(p.price??p.value)>0&&canSign176(Math.round((p.price??p.value)*1.04),p.wage)).sort((a,b)=>(a.price??a.value)-(b.price??b.value))[0];if(!p)return {blocked:'no affordable listing'};buy(p.id);return {id:p.id,owned:state.squad.some(x=>x.id===p.id)};});
act('contract',()=>{for(const p of state.squad.filter(p=>p.age<35&&!p.loanIn).sort((a,b)=>a.wage-b.wage)){const ask=Math.max(50,wageAsk(p));const r=contractOffer26(p.id,Math.min(5,Math.max(2,p.cy||1)),Math.ceil(ask*1.04),Math.floor(ask),0);if(r.ok)return {id:p.id,...r};}return {blocked:'no accepted contract'};});
act('sale',()=>{if(state.squad.length<=22)return {blocked:'QA squad regeneration priority'};for(const p of state.squad.filter(p=>sellable(p)).sort((a,b)=>a.ovr-b.ovr)){sell(p.id);if(!state.squad.some(x=>x.id===p.id))return {id:p.id,sold:true};}return {blocked:'no sale'};});
// Keep loan outstanding to exercise seasonal debt service.
return JSON.stringify({initial,operations,final:summary(),cash});})()`,c,{timeout}));
 p.management??=[];p.management.push({season:p.snapshot.state.season,...result});console.log('MANAGEMENT '+JSON.stringify(result));
 }else if(action==='audit-chunk'){
  if(p.phase!=='ready'||p.snapshot.state.fired)throw Error('Career not ready');
  const steps=Number(opt('--steps','4'));
  if(!Number.isSafeInteger(steps)||steps<1||steps>120)throw Error('Invalid chunk length');
  const start=p.snapshot.state.stepN, season=p.snapshot.state.season;
  p.auditChunks??=[];
  const previous=p.auditChunks.at(-1), anchor=p.auditStart??{season:1,step:0};
  if(previous ? previous.season!==season||previous.end!==start : anchor.season!==season||anchor.step!==start)throw Error('Audit requires contiguous chunks beginning at step zero');
  c.auditSteps=steps;
  const report=JSON.parse(vm.runInContext(`const original=runAudit29.toString(), anchor='n<120&&!S.seasonOver&&!S.fired';if(original.split(anchor).length!==2)throw Error('Unsupported audit loop');const limited=eval('('+original.replace(anchor,'n<'+auditSteps+'&&!S.seasonOver&&!S.fired')+')');JSON.stringify(limited(1,p=>console.log('PROGRESS '+JSON.stringify(p))))`,c,{timeout}));
  console.log('AUDIT_CHUNK '+JSON.stringify(report));
  const snap=capture(c,timeout), end=snap.state.stepN;
  if(report.rows.length!==1||Object.keys(report.errors).length||snap.state.season!==season||end<=start||snap.state.fired)throw Error('Chunk failed; previous checkpoint retained');
  p.auditChunks.push({season,start,end,report});
  if(snap.state.seasonOver){
   const chunks=p.auditChunks, totals={};
   for(const chunk of chunks)for(const [k,v] of Object.entries(chunk.report.total))totals[k]=(totals[k]||0)+v;
   p.reports.push({season,completed:true,totals,chunks});p.auditChunks=[];p.phase='closed';
  }
 }else if(action==='season'){
  if(p.auditChunks?.length||(p.auditStart??{season:1,step:0}).season!==p.snapshot.state.season||(p.auditStart??{season:1,step:0}).step!==p.snapshot.state.stepN)throw Error('Use audit-chunk for a partially audited season');
  if(p.phase!=='ready'||p.snapshot.state.fired)throw Error('Career not ready');
  const report=JSON.parse(vm.runInContext(`JSON.stringify(runAudit29(1,p=>console.log('PROGRESS '+JSON.stringify(p))))`,c,{timeout}));
  console.log('AUDIT '+JSON.stringify(report));
  if(report.rows.length!==1||!report.rows[0].completed||Object.keys(report.errors).length)throw Error('Season incomplete or errors; prior checkpoint retained');
  p.reports.push(report);p.phase='closed';
 }else if(action==='transition'){
  if(p.phase!=='closed'||p.snapshot.state.fired)throw Error('No completed season to transition');
  vm.runInContext(`const previous=state.season;newSeason();if(state.season!==previous+1||state.seasonOver||!masterFullActive21())throw Error('Transition incomplete');validateSave(state);const copy=unpackState177(JSON.parse(JSON.stringify(packState177(state,nationFor177(state)))));validateSave(copy);if(copy.season!==state.season||copy.masterProfile21!==state.masterProfile21)throw Error('Codec mismatch');`,c,{timeout});p.phase='ready';
 }else{
  if(p.phase!=='ready'||p.snapshot.state.fired||p.auditChunks?.length)throw Error('Career not ready or audit underway');
  vm.runInContext(`const before=state.stepN;runStep();if(state.stepN===before||state.seasonOver)throw Error('Probe did not advance or closed season; use season audit');`,c,{timeout});
 }
 p.snapshot=capture(c,timeout);
 const evidence=JSON.parse(JSON.stringify(captured));
 for(const [key,dest,id] of [['masterJournal21','pairs','serial'],['masterCash21','cash','id']]){
  const end=p.snapshot.state[key]?.count||0, events=evidence[dest];
  if(events.length!==end-evidence.start[dest]||events.some((e,i)=>e[id]!==evidence.start[dest]+i+1))throw Error('QA journal gap '+dest);
 }
 const evidencePath=opt('--evidence',null);if(!evidencePath)throw Error('Missing --evidence');
 fs.writeFileSync(evidencePath,JSON.stringify(evidence),{flag:'wx'});
 if(action==='transition')p.auditStart={season:p.snapshot.state.season,step:p.snapshot.state.stepN};
}
saveCheckpoint(path,p);console.log('CHECKPOINT '+JSON.stringify({phase:p.phase,season:p.snapshot.state.season,step:p.snapshot.state.stepN,reports:p.reports.length,rng:p.snapshot.rng,uid:p.snapshot.uid}));
