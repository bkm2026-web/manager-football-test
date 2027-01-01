import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import B from '../js/r24-calendar.js';
import L from '../js/r24-local-session.js';
import Catalog from '../js/r23-catalog.js';

const opts={country:'AND',manager:'QA',name:'National Split QA',color:'#15803d',globalCapitalVersion:1,globalEconomyVersion:1,inauguralWorldVersion:1,nationalBlockVersion:2};
test('WLIVE-12B.3: three separated national cup windows fit all catalog divisions',()=>{
 let cases=0;
 for(const year of [1,2,4])for(const c of Catalog.countries)for(const d of c.divisions)for(const n of [d.clubs.length,d.clubs.length+1]){
  const len=2*(n+n%2-1),cut=B.nationalInterleaveCuts(len),s={nationalBlockFromSeason:1,nationalInterleaveFromSeason:1,journey:{season:year},schedule:{length:len}};
  const league=Array.from({length:len},(_,i)=>B.leagueDate(s,i,year,len)),cup=[0,1,2].map(i=>B.cupDate(s,'national',i,0,year));
  assert.deepEqual(cup,[209,237,265].map(d=>d+(year-1)*365));
  assert.ok(cut.every((r,i)=>league[r-1]<cup[i]&&cup[i]<league[r]));
  assert.equal(league.at(-1),(year-1)*365+289);assert.equal(B.leagueDate(s,len,year,len),league.at(-1));
  const days=[...league,...cup,...Array.from({length:7},(_,i)=>B.cupDate(s,'elite',i,0,year)),B.cupDate(s,'super',0,0,year),...Array.from({length:3},(_,i)=>B.cupDate(s,'intercontinental',i,0,year)),...(year===4?Array.from({length:7},(_,i)=>B.cupDate(s,'club-world',i,0,year)):[])].sort((a,b)=>a-b);
  assert.ok(days.every((d,i)=>!i||d-days[i-1]>=3));cases++;
 }
 assert.equal(cases,1044);
});

for(const [seed,expectedOwn] of [[42,3],[43,1]])test('WLIVE-12B.3: saved full season, '+(expectedOwn===3?'finalist':'early elimination')+', seed '+seed,()=>{
 const map=new Map(),adapter={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 let store=L.forCurrentSlot(adapter,1),saved=store.commit(null,C.createCurrent({...opts,seed}));
 assert.equal(JSON.parse(saved.raw).format,'mf-r25.10.45-nationalinterleave2');
 let cf=0,lf=0,managed=0,closed=false,opened=[],checkpoints=0;
 const ids=new Set();
 for(let i=0;i<145;i++){
  const s=saved.state,c=s.world?.current,p=s.world?.pendingNational,due=C.nationalBlockDue(s);
  const a=c&&c.status!=='complete'?c.status==='ready'?{type:'cup-kickoff',mode:'full'}:c.status==='report'?{type:'cup-next'}:{type:'cup-advance',mode:'full'}:s.phase==='ready'?{type:C.fixture(s)?'kickoff':'bye',mode:'full'}:s.phase==='report'?{type:'next'}:C.worldNavigation(s).next.length?{type:'cup-open',kind:C.worldNavigation(s).next[0]}:{type:'season'};
  if(due)opened.push((p?.rounds.length||0)+1);
  saved=store.apply(saved.raw,a);const n=saved.state;
  assert.ok(B.clock(n).day>=B.clock(s).day);assert.equal(n.finance.throughDay,B.clock(n).day);
  for(const f of saved.facts.filter(f=>f.type==='fixture.finalized')){
   const key=JSON.stringify(f.fixture);assert.ok(!ids.has(key));ids.add(key);
   const data=JSON.parse(f.fixture.id);if(data[0]===1){if(data[1]==='cup:national'){cf++;if([f.result.home,f.result.away].includes(C.USER))managed++;}else if(data[1].startsWith('league:'))lf++;}
  }
  if(n.world?.pendingNational&&n.world.pendingNational.rounds.length!==p?.rounds.length){
   const v=C.competitionWorldCups(n,'national',1)[0];assert.equal(v.rounds.length,n.world.pendingNational.rounds.length);
   assert.equal(v.winner,null);assert.equal(n.world.current,null);
   assert.ok(n.world.pendingNational.stats.flat().every(q=>Object.keys(q).length===4));
   store=L.forCurrentSlot(adapter,1);saved=store.read();assert.equal(C.pack(saved.state),saved.raw);checkpoints++;
  }
  if(a.type==='season'){
   assert.equal(C.seasonNumber(n),2);assert.equal(cf,7);assert.equal(lf,s.schedule.flat().length);
   assert.equal(managed,expectedOwn);assert.equal(n.world.history.find(h=>h.kind==='national'&&h.season===1).played,expectedOwn);
   assert.deepEqual(C.competitionWorldCups(n,'national',1)[0].days,[209,237,265]);closed=true;break;
  }
 }
 assert.ok(closed);assert.deepEqual(opened,[1,2,3]);assert.equal(checkpoints,2);
});
