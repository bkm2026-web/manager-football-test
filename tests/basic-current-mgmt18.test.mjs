import test from 'node:test';
import assert from 'node:assert/strict';
import {usage,adoption,rankReplay} from '../scripts/audit-mgmt18.mjs';
import Q from '../js/r24-squad.js';

const side=(id,players=[])=>({id,players});
const game=(players=[])=>[{sides:[side('buyer',players),side('other')]}];

test('MGMT18 counts actual starts only after arrival, separates byes, substitution and suspension',()=>{
 const rounds=[game([{id:'p',minutes:90,start:true}]),[],game([{id:'p',minutes:90,start:true}]),
  game([{id:'p',minutes:65,start:false}]),game([{id:'p',minutes:0,blocked:true}])];
 const result=usage(rounds,'buyer','p',1);
 assert.deepEqual(result,{games:3,starts:1,minutes:155,blocked:1,missing:0,first:true,regular:false,ever:true});
 const group=adoption([result,usage(rounds,'buyer','p',5)]);
 assert.equal(group.n,2);assert.equal(group.observed,1);
 assert.equal(group.eligiblePct,50);assert.equal(group.startPct,33.333);
 assert.equal(group.minutePct,57.407);
});
test('MGMT18 a replacement or a same-ID appearance for another side cannot inflate minutes',()=>{
 const rounds=[game(),game([{id:'p',minutes:40,start:true}])];
 rounds[0][0].sides[1].players=[{id:'p',minutes:90,start:true}];
 const u=usage(rounds,'buyer','p',0);
 assert.equal(u.missing,1);assert.equal(u.minutes,40);assert.equal(u.first,false);
 assert.equal(u.regular,true);
});
test('MGMT18 paired scores adjust both teams, retain AI fixtures and verify actual standings',()=>{
 const d={manager:'A',table:[{id:'A',pts:3,gf:3,ga:0},{id:'B',pts:3,gf:2,ga:3},{id:'C',pts:0,gf:0,ga:2}],
  rounds:[[{sides:[side('B'),side('A')],score:[0,3],paired:[[1,0],[0,3],[2,2]]}],
   [{sides:[side('B'),side('C')],score:[2,0]}]]};
 assert.deepEqual(rankReplay(d,-1),{rank:1,points:3});
 assert.deepEqual(rankReplay(d,0),{rank:2,points:0});
 assert.deepEqual(rankReplay(d,2),{rank:2,points:1});
 d.table[0].pts++;
 assert.throws(()=>rankReplay(d,-1));
});
test('MGMT18 control profile reproduces preparation supplied to an AI player',()=>{
 const p={id:'def',role:'DEF',pace:64,defend:81,save:30,pass:70,finish:45,stamina:78,energy:83};
 const t=Q.matchTeam({clubId:'manager',squad:{}},{id:'ai',players:[p]},['def'],true);
 const {technique,decisions,composure,sharpness,load}=Q.trainingProfile(p);
 assert.deepEqual(t.players[0].preparation,{technique,decisions,composure,sharpness,load});
 assert.equal(t.players[0].conditionFactor??1,1);
});
