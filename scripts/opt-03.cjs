// Run from the candidate checkout with synthetic end-of-season exports only.
// node scripts/opt-03.cjs <OPT-02 checkout> <year-season.gz> ... > report.csv
const assert=require('node:assert/strict');
const {readFileSync,writeFileSync,mkdtempSync,rmSync}=require('node:fs');
const {tmpdir}=require('node:os');
const {join,resolve}=require('node:path');
const {gunzipSync,gzipSync}=require('node:zlib');
const {execFileSync}=require('node:child_process');
const [base,...files]=process.argv.slice(2);
const slots=root=>require(resolve(root,'js/r23-slots.js'));
const size=value=>Buffer.byteLength(JSON.stringify(value));
function measure(root,path){
 const S=slots(root),compact=readFileSync(path,'utf8');
 global.gc();
 // Reproduce the two versions of download(), up to and including Blob creation.
 const started=process.cpuUsage();
 const {text,bytes}=S.portableInfo?S.portableInfo(compact):
  {text:S.portable(compact),bytes:S.info(compact).portableBytes};
 const blob=new Blob([text],{type:'application/json'});
 const {user,system}=process.cpuUsage(started);
 const ms=(user+system)/1000;
 assert.equal(blob.size,bytes);
 // Linux maxRSS can inherit the parent's peak at fork. Read this executable's HWM.
 const peak=Number(readFileSync('/proc/self/status','utf8').match(/^VmHWM:\s+(\d+)/m)[1]);
 return {ms:Math.round(ms),peak,bytes};
}
function sample(root,path,bytes){
 const result=JSON.parse(execFileSync(process.execPath,['--expose-gc',__filename,'--sample',root,path]));
 assert.equal(result.bytes,bytes);
 return result;
}
async function preview(raw){
 const S=slots('.'),L=require('../js/r24-local-session.js');
 const adapter={getItem:k=>k===S.key(1)?raw:null};
 let expire;
 const env={setTimeout:(fn,delay)=>{assert.equal(delay,15000);expire=fn;return 1},clearTimeout:()=>{expire=null}};
 const cache=S.menuPreviews(adapter,env,s=>({rev:s.rev}),()=>true,'qa',id=>L.forCurrentSlot(adapter,id).inspectForHome());
 const heap=async()=>{
  for(let i=0;i<3;i++){await new Promise(resolve=>setImmediate(resolve));global.gc()}
  return process.memoryUsage().heapUsed;
 };
 assert.equal(cache.list('ro')[0].status,'occupied');
 const active=await heap();
 expire();
 const expired=await heap();
 assert.equal(cache.take(1),null);
 assert.equal(cache.list('ro')[0].status,'occupied');
 return active-expired;
}
async function check(file,dir){
 const C=require('../js/r23-career.js'),Z=require('../js/r24-save-codec.js'),V=require('../js/r25-career-storage.js'),S=slots('.');
 const original=gunzipSync(readFileSync(file)).toString('utf8'),s=C.unpack(original);
 assert.equal(C.progression(s).action.type,'season');
 const next=C.pack(C.commandCurrent(s,{type:'season'}));
 const data=new Map(),local=new Map(),vault=V.create({
  local:{getItem:k=>local.get(k)??null,setItem:(k,v)=>local.set(k,v)},idb:{},
  openDriver:async()=>({run:async(keys,decide)=>{
   const {writes,result}=decide(new Map(keys.map(k=>[k,data.get(k)])));
   for(const [k,v] of writes??[])data.set(k,v);
   return result;
  }})
 });
 await vault.start();
 const slot=S.forSlot(vault.adapter,1);
 for(const raw of [original,next]){
  const state=C.unpack(raw),year=C.seasonNumber(state),bytes=Buffer.byteLength(raw);
  assert.equal(year,C.seasonNumber(s)+(raw===original?0:1));
  const compact=Z.compress(raw),path=join(dir,'copy');
  writeFileSync(path,compact);
  const info=S.portableInfo(compact);
  assert.ok(info.text===raw&&info.bytes===bytes&&slots(base).portable(compact)===raw);
  const gzip=gzipSync(info.text);
  const json=await S.readImportFile(new Blob([info.text]));
  const zipped=await S.readImportFile(new Blob([gzip]));
  assert.ok(json.kind==='current'&&zipped.kind==='current'&&json.raw===raw&&zipped.raw===raw);
  const id=raw===original?2:3;
  const restored=await vault.perform(()=>S.forSlot(vault.adapter,id).restore(zipped.raw,true));
  assert.ok(restored.raw===compact&&C.pack(restored.state)===raw);
  await vault.perform(()=>raw===original?slot.restore(compact):slot.replace(slot.raw(),compact));
  const held=await preview(raw);
  for(let run=1;run<=3;run++){
   const pair=run%2?[base,'.']:['.',base];
   const results=new Map(pair.map(root=>[root,sample(root,path,bytes)]));
   const a=results.get(base),b=results.get('.');
   console.log([year,run,bytes,compact.length,gzip.length,size(state.competitionBasic.seasons),
    size(state.world.continentalRecords),size(state.worldAdvanced),held,a.peak,b.peak,a.ms,b.ms].join(','));
  }
 }
 // Restore the old season, then restore the new one using the retained outgoing copy.
 for(const expected of [original,next]){
  const current=slot.raw();
  assert.ok(await vault.backup(1,current)===expected);
  const plan=await vault.prepareRecovery(1,current);
  const result=await vault.recover(1,current,plan);
  assert.ok(C.pack(result.state)===expected&&S.portable(await vault.verify(1))===expected);
 }
 assert.ok(S.portable(await vault.verify(2))===original&&S.portable(await vault.verify(3))===next);
}
async function main(){
 if(base==='--sample')return console.log(JSON.stringify(measure(...files)));
 if(!global.gc){
  execFileSync(process.execPath,['--expose-gc',__filename,...process.argv.slice(2)],{stdio:'inherit'});
  return;
 }
 assert.ok(base&&files.length&&!slots(base).portableInfo,'See docs/opt-03.md');
 const dir=mkdtempSync(join(tmpdir(),'opt03-'));
 try{
  console.log('season,run,json,compact,gzip,league,continental,worldAdvanced,preview,oldKiB,newKiB,oldMs,newMs');
  for(const file of files)await check(file,dir);
 }finally{rmSync(dir,{recursive:true,force:true})}
}
main().catch(e=>{console.error(e);process.exitCode=1});
