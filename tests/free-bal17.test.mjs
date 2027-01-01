import test from 'node:test';
import assert from 'node:assert/strict';
import H from '../js/mfw-academy-selection.js';
import {newCareer,C} from '../scripts/bal-lib.mjs';

const make=()=>newCareer(7,'ROU');
test('BAL-17 · selecție pe posturi, praguri și generații fără modificarea carierei',()=>{
 const s=make(),before=C.pack(s),a=H.selection(s);
 assert.equal(a.total,1800);
 assert.equal(a.xi.length,11);
 assert.equal(a.own.length,18);
 assert.equal(new Set(a.called.map(p=>p.id)).size,18);
 for(const [role,count] of Object.entries(H.places)){
  const rows=a.called.filter(p=>p.role===role);
  assert.equal(rows.length,count);
  assert.equal(rows.at(-1).ovr,a.cut[role]);
  assert.ok(a.own.filter(p=>!p.called&&p.role===role).every(p=>p.ovr<=a.cut[role]));
 }
 assert.deepEqual(H.generations(s),[]);
 assert.deepEqual(H.selection(s),a);
 assert.equal(C.pack(s),before);
 assert.equal(H.selection({}),null);
 assert.equal(H.selection({teams:[],academy:{players:[]},academyEvolution:{ai:{}}}),null);
});

test('BAL-17 · un absolvent transferat păstrează academia de origine până la 20 de ani',()=>{
 const s=make(),p=s.academy.players.find(v=>v.player.role==='GK').player;
 s.academy.players=s.academy.players.filter(v=>v.player.id!==p.id);
 s.academy.promotions.push({id:p.id,season:1});
 const rival=s.teams.find(t=>t.id!==C.USER);
 rival.players.push({...p,age:19,save:99});
 const a=H.selection(s),g=a.own.find(g=>g.id===p.id);
 assert.ok(g.senior&&g.called&&g.starter);
 assert.equal(g.club,C.USER);
 assert.equal(a.called.filter(x=>x.id===p.id).length,1);
 rival.players.at(-1).age=20;
 assert.ok(!H.selection(s).own.some(g=>g.id===p.id));
});

test('BAL-17 · amical neutru reproductibil, fără oboseală sau consum de RNG în carieră',()=>{
 const s=make(),before=C.pack(s),a=H.selection(s),b=H.selection(newCareer(7,'ENG'));
 const first=H.friendly(a,b,777);
 assert.deepEqual(H.friendly(a,b,777),first);
 assert.equal(first.minutes.length,18);
 assert.ok(first.gf>=0&&first.ga>=0);
 assert.equal(C.pack(s),before);
});

test('BAL-17 · generațiile încheiate păstrează progresul și promovările din același sezon',()=>{
 const x={name:'A',gains:2,ovr:39},y={name:'B',gains:4,ovr:35};
 const s={academyEvolution:{history:[{season:3,players:[x,y]}]},academy:{promotions:[{season:2},{season:3}]}};
 assert.deepEqual(H.generations(s),[{season:3,count:2,promoted:1,gains:6,best:y}]);
 assert.equal(s.academyEvolution.history[0].players[0],x);
});
