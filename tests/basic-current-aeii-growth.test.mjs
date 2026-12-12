import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
const make=()=>C.createCurrent({country:'AND',manager:'QA',name:'MFW Growth QA',seed:42,color:'#15803d'});
const go=(s,type,p={})=>C.commandCurrent(s,{type,...p});
const round=s=>go(C.fixture(s)?go(s,'kickoff',{mode:'full'}):go(s,'bye'),'next');
function read(s){const raw=C.pack(s),q=C.clubJourney(s);assert.deepEqual(C.clubJourney(C.unpack(raw)),q);assert.equal(C.pack(s),raw);return q;}
test('Growth: new founder sees a real target, no invented achievements',()=>{
 const s=make(),q=read(s),r=C.summary(s);
 assert.equal(q.goal.status,'unstarted');assert.equal(q.goal.rank,null);
 assert.equal(q.goal.targetRank,r.promotionPlaces||1);
 assert.equal(q.milestone,null);
 assert.deepEqual([q.promotions,q.titles,q.cups,q.youthPromoted,q.projectsCompleted],[0,0,0,0,0]);
});
test('Growth: real youth, facility/staff completion and existing financial/delegation controls',()=>{
 let s=make();const p=C.academy(s).players.find(v=>v.canPromote);
 s=go(s,'academy-promote',{id:p.player.id});let q=read(s);
 assert.equal(q.milestone.kind,'youth');assert.equal(q.milestone.name,p.player.name);
 assert.equal(q.youthPromoted,1);
 let raw=C.pack(s);assert.throws(()=>go(s,'staff-contract',{id:'coach:1:1'}),/staffContractActive/);assert.equal(C.pack(s),raw);
 s=go(s,'club-invest',{target:'coach'});const project=C.clubBasic(s).advanced.projects[0];
 assert.equal(read(s).projectsCompleted,0);
 raw=C.pack(s);assert.throws(()=>go(s,'club-complete',{project:project.id}),/clubProjectDue/);assert.equal(C.pack(s),raw);
 while(C.calendarClock(s).day<project.dueDay)s=round(s);
 s=go(s,'club-complete',{project:project.id});q=read(s);
 assert.equal(q.projectsCompleted,1);assert.equal(q.milestone.kind,'project');assert.equal(q.milestone.target,'coach');
 const c=C.clubBasic(s).advanced.candidates[0],balance=s.finance.balance,entries=s.finance.entries.length;
 s=go(s,'staff-contract',{id:c.id});assert.equal(s.finance.balance,balance-c.fee);assert.equal(s.finance.entries.length,entries+1);
 raw=C.pack(s);assert.throws(()=>go(s,'staff-contract',{id:c.id}),/staffContractActive/);assert.equal(C.pack(s),raw);
 s=go(s,'management-delegate',{task:'training',enabled:true});assert.equal(C.management(s).autoTraining,true);
 s=go(s,'squad-training',{focus:s.squad.teamFocus==='balanced'?'recovery':'balanced'});assert.equal(C.management(s).autoTraining,false);
 read(s);
});
test('Growth: finished league target and actual archived achievement survive rollover',()=>{
 let s=make();while(s.phase!=='complete')s=round(s);
 const q=read(s),r=C.summary(s);assert.equal(q.goal.finished,true);
 assert.equal(q.goal.status,r.rank<=q.goal.targetRank?'achieved':'missed');
 assert.equal(q.promotions,Number(r.to<r.tier));assert.equal(q.titles,Number(r.rank===1));
 while(C.worldView(s).next.length){s=go(s,'cup-open',{kind:C.worldView(s).next[0]});while(s.world.current.status!=='complete'){const phase=s.world.current.status;s=go(s,phase==='ready'?'cup-kickoff':phase==='live'?'cup-advance':'cup-next',phase==='report'?{}:{mode:'full'});}}
 const before=read(s);s=go(s,'season');const after=read(s);
 assert.equal(after.goal.status,'unstarted');assert.equal(after.promotions,before.promotions);assert.equal(after.titles,before.titles);assert.equal(after.cups,before.cups);
 assert.deepEqual(after.milestone,before.milestone);
});
