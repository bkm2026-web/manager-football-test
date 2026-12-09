// Natural careers and byte-for-byte regression for the preceding financial rules.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import C from '../js/r23-career.js';
import M from '../js/r23-match.js';
const require=createRequire(import.meta.url),Old=require(resolve(process.argv[2],'js/r23-career.js'));
const country=process.argv[4]||'AND',seed=country==='AND'?2026:country==='GIB'?17:41,parity=process.argv[5]==='parity',years=parity?2:country==='ARG'?1:4;
const opts={country,seed,manager:'QA',name:'FC Squad Sim',color:'#15803d',basic:true,finance:true},started=Date.now();let s=C.create({...opts,squad:!parity}),old=parity?Old.create(opts):null;
const report={country,seed,years,parity,commands:0,results:0,cups:0,renewals:0,signings:0,releases:0,retirements:0,wagePeriods:0,totalTrainingGains:0,checkpoints:[]};if(old)assert.equal(C.pack(s),Old.pack(old));
function go(a){const before=s,raw=C.pack(s);s=C.command(s,a);assert.equal(C.pack(before),raw);report.commands++;if(old){old=Old.command(old,a);assert.equal(C.pack(s),Old.pack(old));}if(s.phase==='report'&&before.phase!=='report')report.results+=s.results.at(-1).length;
 const f=s.finance;assert.equal(f.openingCash+f.entries.reduce((n,e)=>n+e.amount,0),f.balance);assert.equal(new Set(f.entries.map(e=>e.id)).size,f.entries.length);if(!parity){const q=s.squad;assert.equal(Object.keys(q.players).length,18);assert.ok(C.user(s).players.every(p=>M.quality(p)<=q.players[p.id].potential));assert.equal(q.payroll.reduce((n,r)=>n+r.billed-r.paid,0),q.arrears);assert.equal(q.payroll.reduce((n,r)=>n+r.paid,0),f.entries.filter(e=>e.kind==='wages').reduce((n,e)=>n-e.amount,0));}assert.equal(C.pack(C.unpack(C.pack(s))),C.pack(s));}
function sign(){const v=C.market(s),o=v.offers.find(x=>x.cost<=v.budget);if(o){go({type:'market-sign',id:o.player.id,out:C.user(s).players.find(p=>p.role===o.player.role).id});report.signings++;}}
for(let y=1;y<=years;y++){if(!parity)go({type:'squad-training',focus:['balanced','fitness','attack','defence'][y-1]});sign();while(s.phase!=='complete'){if(s.phase==='ready'){if(s.round===Math.floor(s.schedule.length/2))sign();go({type:C.fixture(s)?'start':'bye'});}else if(s.phase==='half')go({type:'finish',plan:s.match[C.userSide(s)].plan});else go({type:'next'});}while(C.worldView(s).next.length){go({type:'cup-open',kind:C.worldView(s).next[0]});report.cups++;while(s.world.current.status!=='complete'){const phase=s.world.current.status;go({type:phase==='ready'?'cup-kickoff':phase==='live'?'cup-advance':'cup-next',mode:'period'});}}
 if(!parity){report.totalTrainingGains+=Object.values(s.squad.players).reduce((n,p)=>n+p.gains,0);const candidates=C.user(s).players.filter(p=>p.age<36&&s.squad.players[p.id].expires===C.seasonNumber(s));if(y%2===0&&candidates.length){go({type:'renew-expiring'});report.renewals+=candidates.length;}else if(candidates.length){go({type:'renew-contract',id:candidates[0].id,years:3});report.renewals++;}}
 go({type:'season'});report.releases+=s.journey.development.filter(d=>d.type==='released').length;report.retirements+=s.journey.development.filter(d=>d.type==='retired').length;report.checkpoints.push({year:y,balance:s.finance.balance,arrears:s.squad?.arrears??null,bytes:Buffer.byteLength(C.pack(s)),commands:report.commands});}
report.wagePeriods=s.squad?.payroll.length??0;report.elapsedMs=Date.now()-started;writeFileSync(process.argv[3],JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));
