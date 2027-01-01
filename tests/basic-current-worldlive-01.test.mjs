import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import Catalog from '../js/r23-catalog.js';

const opts={country:'ROU',seed:42,name:'World Live QA',manager:'QA',color:'#15803d'};
function replay(v) {
 const lookup=new Map(v.rows.map(r=>[r.id,{p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0}]));
 for(const round of v.rounds.filter(r=>r.status==='played'))for(const f of round.fixtures) {
  assert.ok(Number.isInteger(f.h)&&Number.isInteger(f.a));
  const h=lookup.get(f.home),a=lookup.get(f.away);assert.ok(h&&a);
  h.p++;a.p++;h.gf+=f.h;h.ga+=f.a;a.gf+=f.a;a.ga+=f.h;
  if(f.h>f.a){h.w++;a.l++;h.pts+=3;}else if(f.h<f.a){a.w++;h.l++;a.pts+=3;}else {h.d++;a.d++;h.pts++;a.pts++;}
 }
 for(const r of v.rows)assert.deepEqual((({p,w,d,l,gf,ga,pts})=>({p,w,d,l,gf,ga,pts}))(r),lookup.get(r.id));
}
test('WLIVE-01 S1 D1 through lower tiers: all countries have scheduled matches and tables on day one',()=>{
 const s=C.createCurrent(opts),raw=C.pack(s);assert.equal(C.seasonNumber(s),1);
 let n=0;for(const c of Catalog.countries)for(const d of c.divisions){
  const v=C.competitionWorldLeague(s,c.code,1,d.tier);
  assert.ok(v?.rows?.length&&v?.rounds?.length,c.code+' D'+d.tier);
  assert.equal(v.rows.length,d.clubs.length+(c.code===s.country&&d.tier===s.tier?1:0));
  assert.equal(v.rounds[0].day,1,c.code+' D'+d.tier);
  assert.ok(v.rounds.every(r=>r.status==='scheduled'&&r.fixtures.every(f=>!Object.hasOwn(f,'h'))));
  assert.ok(v.rows.every(r=>r.p===0&&r.pts===0),c.code+' D'+d.tier);
  assert.equal(v.qualifications.length>0,d.tier===1);
  n++;
 }
 assert.equal(n,Catalog.countries.reduce((sum,c)=>sum+c.divisions.length,0));
 assert.ok(n>=170);
 assert.ok(C.competitionTimeline(s,1).some(r=>r.kind==='league'&&r.seasonDay===1));
 assert.equal(C.pack(s),raw);
});
test('WLIVE-01 results remain read-only and follow the current sport day',()=>{
 let s=C.createCurrent(opts),before=C.pack(s);
 for(const code of ['ROU','ENG','BRA']){const v=C.competitionWorldLeague(s,code,1,1);assert.equal(v.playedRounds,0);replay(v);}
 assert.equal(C.pack(s),before);
 s=C.commandCurrent(s,{type:'kickoff',mode:'full'});C.validate(s);
 // The manager's match is committed to the season ledger by Next, not Kickoff.
 // Background rounds should advance with that same sporting clock.
 s=C.commandCurrent(s,{type:'next'});C.validate(s);
 for(const code of ['ROU','ENG','BRA']){
  const v=C.competitionWorldLeague(s,code,1,1);
  assert.ok(v.playedRounds>=1,code);
  assert.ok(v.rounds.filter(r=>r.status==='played').every(r=>r.day<=C.calendarClock(s).day));
  replay(v);
 }
 assert.equal(C.pack(C.unpack(before)),before);
});
