import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import Catalog from '../js/r23-catalog.js';
import H from '../js/r24-club.js';
import Q from '../js/r24-squad.js';
import M from '../js/r23-match.js';
import {readFileSync} from 'node:fs';
const make=country=>C.createCurrent({country,manager:'QA',name:'Rule 3 Audit',seed:42,color:'#15803d'});
const facility=['stadium','academy','training','medical'];
test('Rule of 3 global: current initial views in every catalog association; no view writes',()=>{
 for(const a of Catalog.countries){
  const s=make(a.code),raw=C.pack(s),v=C.clubBasic(s),q=C.squad(s),market=C.market(s);
  assert.equal(v.ruleOf3,true,a.code);
  assert.deepEqual(v.investments.map(x=>x.target),[...facility,'coach','physio','scout']);
  for(const x of v.investments){assert.equal(x.visibleMax,3,x.target);assert.ok(x.visibleLevel>=0&&x.visibleLevel<=3);assert.ok(x.nextVisibleLevel>=1&&x.nextVisibleLevel<=3);}
  for(const k of facility){const x=v.investments.find(x=>x.target===k);assert.deepEqual([x.visibleLevel,x.nextVisibleLevel,x.delta],[1,2,2]);}
  assert.deepEqual(v.sponsors.map(x=>x.plan),['local','attendance','performance']);
  assert.ok([0,1].includes(v.services.level));assert.equal(v.advanced.priorities.length,3);
  assert.deepEqual(q.trainingEvolution.presets,['basic','medium','advanced']);
  assert.deepEqual(Object.keys(market.scouting.modes),['initial','detailed']);
  assert.equal(C.pack(s),raw,a.code);
 }
});
test('Rule of 3 global: preserve football categories, actual historic levels and three-choice mechanics',()=>{
 for(const k of facility)assert.deepEqual([1,2,3,4,5].map(n=>H.visibleLevel(k,n)),[1,2,2,2,3]);
 for(const k of ['coach','physio','scout'])assert.deepEqual([0,1,2,3].map(n=>H.visibleLevel(k,n)),[0,1,2,3]);
 assert.ok(Object.values(M.tacticOptions).every(v=>v.length===3));assert.equal(Q.intensities.length,3);
 assert.deepEqual(Object.keys(Q.trainingPresets),['basic','medium','advanced']);
 assert.equal(Q.sessions.length,6);assert.ok(Object.keys(M.formations).length>3);
 const ui=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
 assert.match(ui,/get\('recovery'\)==='1'/);assert.match(ui,/id="r246-sponsors" data-r246-sponsor/);
 assert.match(ui,/data-mfw-rule3-current/);assert.match(ui,/data-mfw-rule3-grandfathered/);
});
