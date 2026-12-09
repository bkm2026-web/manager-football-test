// Natural careers using only supported commands. Checkpoints, no fixture forcing.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
import C from '../js/r23-career.js';
const [out,country='AND',seedText='2026',yearsText='25',strategy='balanced',edition='calibrated']=process.argv.slice(2);
const years=Number(yearsText), seed=Number(seedText), start=performance.now();
let s=C.create({country,seed,manager:'QA',name:'FC Integration QA',color:'#15803d',clubBasic:true,balanceVersion:edition==='calibrated'?1:undefined});
const r={country,seed,years,strategy,edition,commands:0,leagueResults:0,cupResults:0,checkpoints:[],failure:null};
function save(){writeFileSync(out,JSON.stringify({...r,elapsedMs:Math.round(performance.now()-start)},null,2)+'\n');}
function go(a){const b=s;s=C.command(s,a);r.commands++;assert.equal(s.rev,b.rev+1);if(s.results.length>b.results.length)r.leagueResults+=s.results.at(-1).length;if(s.world?.current&&b.world?.current?.kind===s.world.current.kind&&s.world.current.rounds.length>b.world.current.rounds.length)r.cupResults+=s.world.current.rounds.slice(b.world.current.rounds.length).reduce((n,rs)=>n+rs.length,0);}
try{for(let y=1;y<=years;y++){
 if(strategy!=='passive'){go({type:'club-sponsor',plan:'local'});for(const target of y===1?['academy','training','coach','stadium']:['stadium','academy']){const i=C.clubBasic(s).investments.find(x=>x.target===target);if(i.affordable)go({type:'club-invest',target});}if(y%2===0)go({type:'renew-expiring'});}
 while(s.phase!=='complete'){if(s.phase==='ready')go({type:C.fixture(s)?'start':'bye'});else if(s.phase==='half')go({type:'finish',plan:s.match[C.userSide(s)].plan});else go({type:'next'});}
 while(C.worldView(s).next.length){go({type:'cup-open',kind:C.worldView(s).next[0]});while(s.world.current.status!=='complete'){go({type:s.world.current.status==='ready'?'cup-kickoff':s.world.current.status==='live'?'cup-advance':'cup-next',mode:'period'});}}
 const summary=C.summary(s);const last=C.calendar(s);assert.equal(new Set(last.map(x=>x.day)).size,last.length);assert.ok(last.every(x=>x.seasonDay>=1&&x.seasonDay<=365));go({type:'season'});
 const f=s.finance;const ledger={};for(const e of f.entries)ledger[e.kind]=(ledger[e.kind]||0)+e.amount;assert.equal(f.openingCash+f.entries.reduce((n,e)=>n+e.amount,0),f.balance);assert.equal(new Set(f.entries.map(e=>e.id)).size,f.entries.length);const ids=[...s.teams,...(s.journey?.inactive||[])].flatMap(t=>(t.players||[]).map(p=>p.id)).concat(s.marketBasic.free.map(p=>p.id));assert.equal(new Set(ids).size,ids.length);assert.equal(s.competitionBasic.seasons.length,y);const raw=C.pack(s);assert.equal(C.pack(C.unpack(raw)),raw);r.checkpoints.push({year:y,tier:s.tier,ledger,rank:summary.rank,points:summary.points,goals:summary.gf,against:summary.ga,balance:f.balance,arrears:s.squad.arrears,bytes:Buffer.byteLength(raw),utf16Bytes:raw.length*2,commands:r.commands,elapsedMs:Math.round(performance.now()-start),supporters:C.clubBasic(s).supporters,levels:C.clubBasic(s).levels});save();console.log(JSON.stringify(r.checkpoints.at(-1)));}
if(process.env.MFW_QA_FINAL_SAVE)writeFileSync(process.env.MFW_QA_FINAL_SAVE,C.pack(s));
}catch(e){r.failure=String(e.stack||e);save();throw e;}
