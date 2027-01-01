// Run from the candidate checkout. Compare isolated engines on generated QA exports only.
// prepare <baseline> <dir> <career.gz> ...  |  compare <baseline> <dir>
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,readdirSync} from 'node:fs';
import {gunzipSync,gzipSync} from 'node:zlib';
import {createRequire} from 'node:module';
import {join,resolve} from 'node:path';
const [mode,base,dir,...files]=process.argv.slice(2);
assert.ok(base&&dir&&['prepare','compare'].includes(mode),'See docs/opt-02.md');
const require=createRequire(import.meta.url);
function engine(root){
 const C=require(resolve(root,'js/r23-career.js'));
 const L=require(resolve(root,'js/r24-local-session.js'));
 return {C,L};
}
const before=engine(base),after=engine('.');
assert.notEqual(before.C,after.C,'Use two separate checkouts');
const load=file=>gunzipSync(readFileSync(file)).toString('utf8');
function prepare(file){
 const {C}=before;
 let raw=load(file),s=C.unpack(raw);
 const year=C.seasonNumber(s),batch={};
 for(let i=0;i<220;i++){
  const action=C.simulationStep(s).action||C.progression(s).action;
  if(i===0)assert.match(action.type,/^(cup-)?kickoff$/);
  if(i===1)assert.match(action.type,/^(cup-)?next$/);
  if(i<2||action.type==='season'){
   writeFileSync(join(dir,year+'-'+action.type+'.gz'),gzipSync(raw),{flag:'wx'});
  }
  if(action.type==='season')return;
  if(C.simulationAction(action.type)){
   const result=C.openSimulation(raw,batch).run(action);
   s=result.next;
   raw=result.text;
  }else{
   s=C.commandCurrent(s,action);
   raw=C.pack(s);
  }
 }
 throw Error('Season boundary not reached');
}
function sample({C,L},raw,action){
 let stored=raw,writes=0;
 const slot=L.forCurrentSlot({getItem:()=>stored,setItem:(_,v)=>{stored=v;writes++}},1);
 const start=performance.now();
 const result=slot.apply(raw,action);
 const applied=performance.now();
 const packed=C.pack(result.state);
 const end=performance.now();
 assert.equal(writes,1);
 assert.ok(stored===result.raw&&stored!==raw&&packed===stored,'Inconsistent save');
 return {raw:stored,facts:result.facts,apply:applied-start,pack:end-applied};
}
function compare(file){
 const raw=load(join(dir,file)),s=before.C.unpack(raw),year=before.C.seasonNumber(s);
 const action=before.C.simulationStep(s).action||before.C.progression(s).action;
 assert.equal(file,year+'-'+action.type+'.gz');
 const expected=before.C.commandCurrent(s,action),day=before.C.calendarClock(s).day;
 if(action.type==='season')assert.equal(before.C.seasonNumber(expected),year+1);
 if(action.type.endsWith('next'))assert.ok(before.C.calendarClock(expected).day>day);
 const target=before.C.pack(expected);
 // One warm-up, followed by three pairs with alternating execution order.
 for(let trial=0;trial<=3;trial++){
  const order=trial%2?['before','post']:['post','before'];
  let facts;
  for(const phase of order){
   const result=sample(phase==='before'?before:after,raw,action);
   assert.ok(result.raw===target,'Output changed for '+file);
   if(facts)assert.deepEqual(result.facts,facts);
   facts=result.facts;
   if(trial)console.log([year,action.type,phase,trial,Math.round(result.apply),Math.round(result.pack)].join(','));
  }
 }
}
if(mode==='prepare'){
 assert.ok(files.length);
 mkdirSync(dir,{recursive:true});
 for(const file of files)prepare(file);
}else{
 const names=readdirSync(dir).filter(n=>/^\d+-(?:cup-)?(?:kickoff|next|season)\.gz$/.test(n));
 assert.ok(names.length);
 console.log('season,key,phase,trial,apply,pack');
 for(const name of names.sort((a,b)=>parseInt(a)-parseInt(b)||a.localeCompare(b)))compare(name);
}
