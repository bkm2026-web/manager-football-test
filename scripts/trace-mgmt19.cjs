// One isolated process per career. Observe settled league matches, including AI vs AI.
// node scripts/trace-mgmt19.cjs <runtime root> <reference saves> <output> ROU42 [reference]
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const args=process.argv.slice(2),resume=args.at(-1)==='--resume';
if(resume)args.pop();
const [root,base,out,key,mode]=args;
assert.ok(root&&base&&out&&/^[A-Z]{3}(42|123)$/.test(key));
assert.ok(!mode||mode==='reference');
const dir=path.resolve(out,key);
assert.notEqual(dir,path.resolve(base,key));
fs.mkdirSync(dir,{recursive:true});
const load=name=>require(path.resolve(root,'js',name+'.js'));
const B=load('r24-calendar'),M=load('r23-match'),Z=load('r24-save-codec');
const slot=require.cache[require.resolve(path.resolve(root,'js/r24-calendar.js'))];
let row;
function group(){return {games:0,injuries:0,starts:0,sharpness:0,energy:0,load:0,heavy:0,ovr:0,bench:0,benchSharpness:0};}
slot.exports={...B,settle(s,m,day,comp){
 if(comp==='league')for(const side of ['home','away']){
  const t=m[side],origin=m.origin.sides[side],g=t.id===s.clubId?row.manager:row.ai;
  g.games++;
  g.injuries+=m.events.filter(e=>e.side===side&&e.type==='injury').length;
  assert.equal(new Set(origin.xi).size,11);
  for(const [i,p] of t.players.entries()){
   const {sharpness,load}=p.preparation;
   if(!origin.xi.includes(p.id)){g.bench++;g.benchSharpness+=sharpness;continue;}
   g.starts++;g.sharpness+=sharpness;g.energy+=Math.round(origin.energy[i]*100);
   g.load+=load;g.heavy+=Number(load>=70);g.ovr+=M.quality(p);
  }
  const current=new Map(t.players.map(p=>[p.id,p]));
  const first=row.first[t.id]??=new Map(t.players.map(p=>[p.id,[p.age,M.quality(p)]]));
  row.last[t.id]=current;
 }
 return B.settle(s,m,day,comp);
}};
const C=load('r23-career');
slot.exports=B;
const read=y=>fs.readFileSync(path.join(base,key,'save-'+y+'.json'),'utf8');
const digest=text=>createHash('sha256').update(text).digest('hex');
let raw=read(10),s=C.unpack(raw);
assert.equal(s.country+String(s.seed),key);
for(let y=11;y<=15;y++){
 const reportFile=path.join(dir,y+'.json'),saveFile=path.join(dir,'save-'+y+'.json');
 if(resume&&fs.existsSync(reportFile)){
  const prior=JSON.parse(fs.readFileSync(reportFile,'utf8'));
  assert.equal(prior.key,key);assert.equal(prior.y,y);
  assert.equal(prior.opening,digest(raw));
  raw=fs.readFileSync(saveFile,'utf8');
  assert.equal(prior.closing,digest(raw));
  if(mode==='reference')assert.equal(prior.closing,digest(read(y)));
  else assert.ok(prior.peakBytes>0);
  s=C.unpack(raw);assert.equal(C.seasonNumber(s),y+1);
  continue;
 }
 const start=performance.now();
 row={key,y,opening:digest(raw),tier:s.tier,manager:group(),ai:group(),first:{},last:{},growth:{},peakBytes:0};
 for(let i=0;C.seasonNumber(s)===y;i++){
  assert.ok(i<200);
  const q=s.managementBasic;
  assert.ok(q.autoLineup&&q.autoAcademy&&q.autoTransfers&&q.autoListing&&q.autoTraining&&q.contractMode==='auto');
  const step=C.simulationStep(s);
  assert.ok(step.action||step.stop==='season');
  const a=step.action||C.progression(s).action;
  if(['kickoff','cup-kickoff'].includes(a.type))assert.equal(a.assistantMode,'auto');
  if(a.type==='season'){
   const r=C.summary(s);
   row.rank=r.rank;row.points=r.points;row.to=r.to;
   assert.equal(s.results.flat().length*2,row.manager.games+row.ai.games);
   assert.equal(C.table(s).find(t=>t.id===s.clubId).p,row.manager.games);
  }
  s=C.commandCurrent(s,a);
  if(s.squad.aiPreparation)row.peakBytes=Math.max(row.peakBytes,Buffer.byteLength(JSON.stringify(s.squad.aiPreparation)));
 }
 for(const [id,players] of Object.entries(row.first))for(const [pid,[age,ovr]] of players){
  const final=row.last[id].get(pid);
  if(!final)continue;
  const k=(id===s.clubId?'manager':'ai')+(age<=23?'Young':age<30?'Prime':'Veteran');
  const g=row.growth[k]??={n:0,delta:0};g.n++;g.delta+=M.quality(final)-ovr;
 }
 delete row.first;delete row.last;
 assert.equal(C.seasonNumber(s),y+1);
 raw=C.pack(s);s=C.unpack(Z.expand(Z.compress(raw)));assert.equal(C.pack(s),raw);
 row.ms=Math.round(performance.now()-start);
 if(mode==='reference')assert.equal(digest(raw),digest(read(y)),key+' S'+y);
 row.closing=digest(raw);
 fs.writeFileSync(saveFile,raw);
 fs.writeFileSync(reportFile,JSON.stringify(row));
 console.log(key,y,row.rank,row.points,row.ai.sharpness/row.ai.starts,row.ms);
}
