import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import M from '../js/r23-match.js';
const require=createRequire(import.meta.url),old=resolve(process.argv[2]),output=process.argv[3];
const O=require(resolve(old,'js/r23-match.js')),OC=require(resolve(old,'js/r23-career.js'));
let exact=0;
for(const country of ['AND','ROU','CAN'])for(const seed of [1,42,2026]){let a=OC.create({country,manager:'QA',name:'FC Tactical Parity',color:'#15803d',seed}),b=C.unpack(OC.pack(a));for(let i=0;i<5;i++){assert.equal(C.pack(b),OC.pack(a));exact++;const steps=OC.fixture(a)?['kickoff','advance','advance','advance','advance','advance','next']:['bye','next'];for(const type of steps){a=OC.command(a,{type});b=C.command(b,{type});assert.equal(C.pack(b),OC.pack(a));exact++;}}}
const outcomes={};const base=C.create({country:'AND',manager:'QA',name:'FC Shape Lab',color:'#15803d',seed:42});const original=C.user(base);const roles=original.players.map(p=>p.role);const squad=id=>({id,name:id,players:roles.map((role,i)=>({id:id+':'+i,name:id+' '+i,role,age:25,pace:60,pass:60,defend:60,finish:60,save:60,stamina:60,energy:100,minutes:0,apps:0,goals:0}))});const h=squad('H'),a=squad('A');
for(const f of Object.keys(M.formations)){const p={...M.defaults,formation:f};let row={matches:0,shots:0,opShots:0,xg:0,opXg:0,goals:0,opGoals:0,w:0,d:0,l:0};for(let seed=1;seed<=400;seed++){const rng=Math.imul(seed,0x9e3779b1)>>>0||1;const m=M.playHalf(M.playHalf(M.create(h,a,M.recommend(h.players,f),M.recommend(a.players),p,M.defaults,rng)));const s=M.stats(m);row.matches++;for(const [k,v] of Object.entries({shots:s.home.shots,opShots:s.away.shots,xg:s.home.xg,opXg:s.away.xg,goals:s.home.goals,opGoals:s.away.goals}))row[k]+=v;row[s.home.goals>s.away.goals?'w':s.home.goals<s.away.goals?'l':'d']++;if(f==='4-3-3'){const oldM=O.playHalf(O.playHalf(O.create(h,a,O.recommend(h.players),O.recommend(a.players),O.defaults,O.defaults,rng)));assert.deepEqual(m,oldM);}}for(const k of ['shots','opShots','xg','opXg','goals','opGoals'])row[k]=Number((row[k]/row.matches).toFixed(3));outcomes[f]=row;}
const report={exactCareerStates:exact,exactDefaultMatchStates:400,fixture:'Identical synthetic squads; all attributes 60; all energy 100; balanced tactics; home shape varies, away 4-3-3; same 400 seeds; not real-world calibration',outcomes};writeFileSync(output,JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
