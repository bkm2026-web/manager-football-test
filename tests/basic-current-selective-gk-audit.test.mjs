import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import crypto from 'node:crypto';
import M from '../js/r23-match.js';
import C from '../js/r23-career.js';
import Z from '../js/r24-save-codec.js';
import organization from '../scripts/organization-r25-10-21.cjs';
import fixtures from '../scripts/check-r25-10-19-upper-fixture.cjs';
const root=path.dirname(path.dirname(fileURLToPath(import.meta.url))),{loadMatch,diagnostics,variants,sourceFor}=organization;
const base={...M.defaults,...M.advancedDefaults},plans=[base,{...base,mentality:'attacking',width:'wide',press:'high',tempo:'quick'},{...base,formation:'4-5-1',mentality:'defensive',width:'narrow',press:'low',tempo:'slow'},{...base,formation:'4-4-2',build:'direct',line:'low'}];
const team=(id,skill)=>({id,name:id,players:['GK','GK',...Array(5).fill('DEF'),...Array(6).fill('MID'),...Array(5).fill('FWD')].map((role,i)=>({id:`${id}:${i}`,name:`${id} ${i}`,role,age:25,pace:skill,pass:skill,defend:skill,finish:skill,save:skill,stamina:65,energy:100,minutes:0,apps:0,goals:0}))});
function game(E,i,id='__ai__',mode=null,ctx=false){const skill=[35,45,65,75][i%4],gap=[0,5,10,15][Math.floor(i/4)%4],h=team('H',skill),a=team('A',skill+gap),hp=plans[i%4],ap=plans[(i+1)%4];return E.create(h,a,E.recommend(h.players,hp),E.recommend(a.players,ap),hp,ap,i,{home:{blocked:[],restricted:[]},away:{blocked:[],restricted:[]}},2,{version:1,calibration:1,spatial:1,managedId:id,...(mode?{assistantMode:mode}:{}),realism:1,venue:'league',...(ctx?{chanceQuality:1}:{})});}
const sporting=({assistantMode,aiSides,...m})=>m;
const file=path.join(root,'js/r23-match.js'),digest=()=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
test('Selective GK audit: baseline is the original module; all experimental variants are separate and replayable',()=>{
 const hash=digest(),source=fs.readFileSync(file,'utf8');assert.equal(loadMatch(root,'baseline'),M);assert.equal(sourceFor(source,'baseline'),source);const results=[];
 for(const v of variants){const E=loadMatch(root,v);const m=E.advance(game(E,19),'full');assert.ok(E.validateBasic(m));results.push(JSON.stringify(m.events));if(v!=='baseline'){assert.notEqual(E,M);assert.notEqual(sourceFor(source,v),source);}}
 assert.ok(new Set(results).size>1);assert.equal(digest(),hash);
});
test('Selective GK audit: diagnostics are read-only and reconcile the same actual journal and replay geometry',()=>{
 for(const v of ['baseline','team-gk-refined','selective-risk-context','distribution-only-v2'])for(const ctx of [false,true]){const E=loadMatch(root,v),m=E.advance(game(E,31,'__ai__',null,ctx),'full'),before=JSON.stringify(m),d=diagnostics(E,m);assert.equal(d.goals+d.setPieceGoals,E.score(m).reduce((a,b)=>a+b));assert.equal(JSON.stringify(m),before);assert.equal(d.blockedLane+d.clearLane,d.pass);assert.equal(d.blockedLaneOk+d.clearLaneOk,d.passOk);assert.ok(d.midPass<=d.pass&&d.midToFwdOk<=d.midToFwd&&d.closeShots<=d.shots&&d.midSupportSum<=d.supportSum);}
});
test('Selective GK candidate: 32 Auto/AI sporting identities and 32 step/full identities in both contexts',()=>{
 const E=loadMatch(root,'selective-risk-context');for(let i=1;i<=8;i++)for(const ctx of [false,true]){const ai=E.advance(game(E,i,'__ai__',null,ctx),'full');for(const id of ['H','A']){const start=game(E,i,id,'auto',ctx),auto=E.advance(start,'full');assert.deepEqual(sporting(auto),sporting(ai));let live=start;while(E.minute(live)<90)live=E.advance(live,'live');assert.deepEqual(live,auto);E.validateBasic(auto);}}
});
test('Selective GK candidate: 8 Semi approvals reproduce Auto with no recommendation mutation',()=>{
 const E=loadMatch(root,'selective-risk-context');for(let i=1;i<=4;i++)for(const ctx of [false,true]){let auto=game(E,i,'H','auto',ctx),semi=game(E,i,'H','semi',ctx);while(E.minute(auto)<90){auto=E.advance(auto,'live');semi=E.advance(semi,'live');const before=JSON.stringify(semi),advice=E.assistantAdvice(semi);assert.equal(JSON.stringify(semi),before);if(advice)semi=E.coach(semi,'home',advice.plan,advice.changes,{});assert.deepEqual(semi.home,auto.home);assert.deepEqual(semi.away,auto.away);assert.deepEqual(E.score(semi),E.score(auto));assert.equal(semi.rng,auto.rng);}E.validateBasic(semi);}
});
test('Selective GK QA opening states: five valid top-tier fixtures in the original save reader, both encodings',()=>{
 for(const country of ['AND','ROU','ENG','GER','GIB']){const s=fixtures.opening(root,country,21004);assert.equal(s.tier,1);assert.equal(s.round,0);assert.equal(s.journey.history.length,0);const raw=C.pack(s);assert.equal(C.pack(C.unpack(raw)),raw);assert.equal(C.pack(C.unpack(Z.expand(Z.compress(raw)))),raw);}
});
test('Keeper support and save distribution: role-safe, geometry-consistent, no immediate return loop',()=>{
 const E=loadMatch(root,'selective-risk-context');let returns=0,restarts=0,passes=0,transitions=0,short=0,medium=0,long=0;
 for(let i=10;i<22;i++){
  const m=E.advance(game(E,i),'full'),d=diagnostics(E,m);returns+=d.gkReturn;restarts+=d.gkSaveRestartSameSpot;passes+=d.gkPass;transitions+=d.transitionPossessions;short+=d.gkShortPass;medium+=d.gkMediumPass;long+=d.gkLongPass;assert.equal(d.gkReturnPressure150,d.gkReturn);assert.equal(d.gkReturnOwnThird,d.gkReturn);
  const all=E.spatialFrames(m);for(const e of m.events.filter(e=>e.pitch)){
   const frames=all.filter(f=>!f.source&&f.minute===e.minute&&f.side===e.side);
   assert.ok(frames.filter(f=>f.kind==='pass'&&f.positions[e.side].find(p=>p.id===f.target)?.role==='GK').length<=1);
   for(const f of frames.filter(f=>f.kind==='pass')){const target=f.positions[e.side].find(p=>p.id===f.target);if(target?.role==='GK'){const q=e.side==='home'?f.from[0]:1000-f.from[0];assert.ok(q<333);}}
  }
  assert.deepEqual(E.spatialFrames(m,{highlights:true}),all.filter(f=>f.kind==='shot'||m.events.some(e=>e.pitch&&e.type==='shot'&&e.minute===f.minute&&e.side===f.side)));
 }
 assert.ok(returns>0&&restarts>0&&passes>0&&transitions>0&&short>0&&medium>0&&long>0);assert.equal(short+medium+long,passes);
});
