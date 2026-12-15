import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import B from '../js/r24-calendar.js';
import L from '../js/r24-local-session.js';
import Catalog from '../js/r23-catalog.js';

const opts={country:'AND',manager:'QA',name:'National Block QA',seed:42,color:'#15803d',globalCapitalVersion:1,globalEconomyVersion:1,inauguralWorldVersion:1,nationalBlockVersion:1};
test('WLIVE-12B.2: executable domestic cup block uses shared dates in all divisions',()=>{
 for(const y of [1,2,4])for(const c of Catalog.countries)for(const d of c.divisions)for(const n of [d.clubs.length,d.clubs.length+1]){
  const len=2*(n+n%2-1),cut=B.nationalBlockCut(len),offset=(y-1)*365;
  const league=Array.from({length:len},(_,i)=>B.nationalBlockLeagueDay(y,len,i));
  assert.ok(cut>=Math.floor(len/2)+3&&cut<len);
  assert.equal(league[0],offset+(y===1?1:6));assert.equal(league.at(-1),offset+289);
  assert.equal(league[cut-1],offset+205);assert.equal(league[cut],offset+221);
  const s={nationalBlockFromSeason:1,journey:{season:y},schedule:{length:len}};
  const cups=[0,1,2].map(i=>B.cupDate(s,'national',i,0,y));
  assert.deepEqual(cups,[209,213,217].map(d=>offset+d));
  const all=[...league,...cups,...Array.from({length:7},(_,i)=>B.cupDate(s,'elite',i,0,y)),B.cupDate(s,'super',0,0,y),...Array.from({length:3},(_,i)=>B.cupDate(s,'intercontinental',i,0,y)),...(y===4?Array.from({length:7},(_,i)=>B.cupDate(s,'club-world',i,0,y)):[])].sort((a,b)=>a-b);
  assert.ok(all.every((d,i)=>d>offset&&d<=offset+365&&(!i||d-all[i-1]>=3)));
 }
});
test('WLIVE-12B.2: real saved career enters the cup, resumes league, archives results and rolls over',()=>{
 const map=new Map(),adapter={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 let store=L.forCurrentSlot(adapter,1),saved=store.commit(null,C.createCurrent(opts)),opened=0,closed=0,cupFacts=0,leagueFacts=0,leagueTotal=0;
 const legacy=C.createCurrent({...opts,nationalBlockVersion:undefined}),legacyRaw=C.pack(legacy);
 assert.equal(legacy.nationalBlockFromSeason,undefined);
 assert.ok(B.cupDate(legacy,'national',0)>B.leagueLastDay(legacy));
 assert.equal(C.pack(C.unpack(legacyRaw)),legacyRaw);
 assert.equal(JSON.parse(saved.raw).format,'mf-r25.10.44-nationalblock1');
 const factIds=new Set(),first=C.seasonNumber(saved.state);
 for(let i=0;i<130;i++){
  const s=saved.state,c=s.world?.current,day=B.clock(s).day,due=C.nationalBlockDue(s),round=s.round;
  const a=c&&c.status!=='complete'?c.status==='ready'?{type:'cup-kickoff',mode:'full'}:c.status==='report'?{type:'cup-next'}:{type:'cup-advance',mode:'full'}:s.phase==='ready'?{type:C.fixture(s)?'kickoff':'bye',mode:'full'}:s.phase==='report'?{type:'next'}:C.worldNavigation(s).next.length?{type:'cup-open',kind:C.worldNavigation(s).next[0]}:{type:'season'};
  if(c?.kind==='national'){assert.equal(s.round,B.nationalBlockCut(s.schedule.length));assert.equal(s.phase,'ready');assert.throws(()=>C.commandCurrent(s,{type:'bye'}));}
  saved=store.apply(saved.raw,a);const after=saved.state,ac=after.world?.current;
  assert.ok(B.clock(after).day>=day);assert.equal(after.finance.throughDay,B.clock(after).day);
  for(const f of saved.facts.filter(f=>f.type==='fixture.finalized')){const key=JSON.stringify(f.fixture);assert.ok(!factIds.has(key),'duplicate fixture');factIds.add(key);const data=JSON.parse(f.fixture.id);if(data[0]===first){if(data[1]==='cup:national')cupFacts++;if(data[1].startsWith('league:'))leagueFacts++;}}
  if(due){opened++;assert.equal(ac.kind,'national');assert.equal(after.round,round);assert.equal(B.clock(after).seasonDay,209);assert.equal(store.view(after,'match').clock.competition,'cup:national');
   store=L.forCurrentSlot(adapter,1);saved=store.read();assert.equal(saved.state.world.current.kind,'national');
  }
  if(c?.kind==='national'&&!ac){closed++;assert.equal(after.round,round);assert.equal(B.clock(after).seasonDay,221);assert.equal(store.view(after,'match').clock.competition,'league:'+after.country+':'+after.tier);
   const archive=after.world.history.find(h=>h.kind==='national'&&h.season===first);assert.equal(archive.rounds.flat().length,7);
   assert.equal(C.competitionWorldCups(after,'national',first)[0].winner,archive.winner);
   assert.equal(C.competitionWorldCups(after,'national',first)[0].days[2],217);
   assert.equal(C.pack(C.unpack(saved.raw)),saved.raw);
   for(const t of c.teams.filter(t=>t.id===C.USER))assert.ok(t.players.every(p=>C.user(after).players.some(q=>q.id===p.id)));
  }
  if(a.type==='season'){leagueTotal=s.schedule.flat().length;break;}
 }
 assert.equal(opened,1);assert.equal(closed,1);assert.equal(cupFacts,7);assert.equal(leagueFacts,leagueTotal);assert.equal(C.seasonNumber(saved.state),2);
 assert.equal(C.competitionWorldCups(saved.state,'national',1)[0].days[0],209);
 assert.equal(C.pack(C.unpack(saved.raw)),saved.raw);
});
