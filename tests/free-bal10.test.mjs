import test from 'node:test';
import assert from 'node:assert/strict';
import R from '../js/mfw-rivalries.js';

const club='r23:club', a='GIB:1:2', b='GIB:1:3', c='GIB:1:4';
const team=(id,pts)=>({id,name:id===club?'Club':'FC Local',pts});
const season=(year,ids=[club,a,b])=>({season:year,divisions:[{tier:1,table:ids.map((id,i)=>team(id,80-6*i))}]});
const cup=(season,home,away,kind='elite')=>({season,kind,entrants:[team(home),team(away)],
  rounds:[[{home,away,h:1,a:1,pen:{h:3,a:4},winner:away}]]});
const hit=(season,final=false)=>({season,events:[{final}]});

test('BAL-10 · pragurile 2, 3 și 5, pauză, stingere și revenire',()=>{
  const first=[1,2,3,4,5].map(n=>hit(n));
  assert.deepEqual(first.map((_,i)=>R.trace(first.slice(0,i+1),i+1).level),[0,1,2,2,3]);
  assert.equal(R.trace(first,6).status,'quiet');
  assert.equal(R.trace(first,7).status,'dormant');
  assert.equal(R.trace([...first,hit(8)],8).status,'rebuilding');
  const comeback=R.trace([...first,hit(8,true)],8);
  assert.equal(comeback.level,1);
  assert.equal(comeback.peak,5);
  assert.equal(comeback.revivals,1);
  assert.deepEqual(comeback.milestones.map(m=>m.season),[2,3,5,8]);
  assert.equal(R.trace([...first,hit(8),hit(9)],9).revivals,1);
  assert.equal(R.trace([hit(1),hit(3,true)],3).formed,null);
  assert.throws(()=>R.trace([hit(1),hit(1)],2));
});

test('BAL-10 · podium și finală în același an contează o dată, inclusiv pentru AI și nume identice',()=>{
  const s={competitionBasic:{seasons:[season(1),season(2,[b,a,c])]},
    world:{history:[cup(1,club,a,'national')],continentalRecords:[cup(2,a,club)]}};
  const before=JSON.stringify(s);
  const own=R.forClub(s,club);
  assert.equal(own.rivals.length,1);
  assert.equal(own.rivals[0].other,a);
  assert.equal(own.rivals[0].peak,2);
  assert.equal(own.rivals[0].seasons[0].events.length,2);
  assert.equal(own.rivals[0].seasons[1].events[0].winner,club);
  assert.equal(own.rivals[0].seasons[1].events[0].external,true);
  assert.deepEqual(R.forClub(s,a).rivals.find(r=>r.other===club).seasons,own.rivals[0].seasons);
  const twoAI=R.forClub(s,b).rivals;
  assert.equal(twoAI.length,1);
  assert.equal(twoAI[0].other,a);
  assert.equal(twoAI[0].seasons[0].events[0].close,false);
  assert.equal(JSON.stringify(s),before);
});

test('BAL-10 · nu dublează arhivele și nu anticipează o finală neîncheiată',()=>{
  const foreign='ENG:1:2',final=cup(1,foreign,club),next=cup(2,club,foreign,'club-world');
  next.rounds.unshift(...Array.from({length:3},()=>cup(2,club,foreign).rounds[0]));
  const s={competitionBasic:{seasons:[season(1),season(2)]},
    world:{history:[final],continentalRecords:[final],globalRecords:[next],current:cup(3,foreign,club)}};
  assert.deepEqual(R.forClub({},club),{until:0,rivals:[]});
  const r=R.forClub(s,club).rivals.find(r=>r.other===foreign);
  assert.deepEqual(r.seasons.map(y=>y.events.length),[1,1]);
  assert.equal(r.last,2);
  assert.equal(r.seasons[1].events[0].pen.a,4);
  assert.equal(r.seasons[0].events[0].final,true);
  assert.ok(!R.forClub(s,c).rivals.length);
});

test('BAL-10 · două podiumuri la rând nu înseamnă automat două curse strânse',async()=>{
  const {titleRaces}=await import('../scripts/bal-rivals-report.mjs');
  const podium=(...ids)=>({podium:ids.map((k,i)=>team(k,80-6*i))});
  const rows=[podium(a,b,c),podium(club,a,b),podium(club,a,b),podium(b,c,club),podium(club,b,a)];
  assert.deepEqual(titleRaces([{rows}]),{titles:3,defended:1,repeatPodium:2,closeRepeat:1});
});
