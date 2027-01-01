import test from 'node:test';
import assert from 'node:assert/strict';
import H from '../js/mfw-champions.js';

const ids=Array.from({length:20},(_,i)=>'club'+(i+1));
const team=id=>({id,name:'Same name',pts:50});
function year(season,first=[],second=['new']){
  const order=[...first,...ids.filter(id=>!first.includes(id)&&!second.includes(id))];
  return {season,divisions:[{tier:1,table:order.map(team)},{tier:2,table:second.map(team)}]};
}
const state=(...seasons)=>({competitionBasic:{seasons}});
const [a,b,c,d]=ids;

test('BAL-11 · ordinea oficială la egalitate, praguri și nou-promovate',()=>{
  for(const [id,type] of [[a,'defence'],[b,'runnerUp'],[c,'moderate'],[ids[9],'moderate'],
    [ids[10],'major'],[ids[19],'major'],['new','promoted'],['other','unknown']]){
    const s=state(year(2,[id],[]),year(1)),before=JSON.stringify(s);
    const rows=H.history(s);
    assert.deepEqual(rows.map(r=>r.type),['unknown',type]);
    assert.equal(JSON.stringify(s),before);
  }
  assert.deepEqual(H.history({}),[]);
});

test('BAL-11 · rivalitate existentă înainte de titlu, fără informații viitoare',()=>{
  const past=[year(1),year(2,[c,a,b])];
  assert.equal(H.history(state(...past))[1].type,'moderate');
  const results=H.history(state(...past,year(3,[b,c,a]),year(4)));
  assert.deepEqual(results.map(r=>r.type),['unknown','moderate','rival','rival']);
  const s=state(year(1),year(2),year(3,[d]));
  s.world={history:[1,2].map(season=>({season,kind:'national',rounds:[[{home:a,away:d,winner:a}]]}))};
  assert.equal(H.history(s)[2].type,'moderate','doar cupele nu dovedesc o rivalitate în D1');
});

test('BAL-11 · o singură dinastie, apărare și recâștigare după pauză',()=>{
  const rows=H.history(state(year(1),year(2),year(3),year(4),year(5,[b,c,d]),year(6)));
  const stats=H.summary(rows);
  assert.equal(stats.dynasties,1);
  assert.equal(stats.longest,4);
  assert.equal(stats.defended,3);
  assert.equal(stats.regained,1);
  assert.equal(rows.at(-1).regained,4);
  assert.equal(stats.offPodium,1);
  assert.equal(stats.observed,5);
  assert.equal(rows.at(-1).next,null);
});

test('BAL-11 · urmărim și retrogradările târzii, apoi revenirea în D1',()=>{
  const rows=H.history(state(year(1),year(2,ids.slice(1)),year(3,[c],[a]),year(4,[b]),year(5)));
  assert.deepEqual(rows[2].down,[a]);
  assert.deepEqual(rows[3].up,[a]);
  assert.equal(rows[4].regained,1);
  assert.equal(H.summary(rows).bottom,1);
  assert.equal(H.summary(rows).down,1);
  assert.equal(H.summary(rows).up,1);
});

test('BAL-11 · arhive incomplete, duplicate, fără continuitate inventată',()=>{
  const rows=H.history(state(year(1),year(1),{season:2,divisions:[]},year(3),year(4)));
  assert.deepEqual(rows.map(r=>r.streak),[1,1,2]);
  assert.equal(H.summary(rows).known,1);
  assert.equal(rows[0].next,null);
  assert.equal(rows[1].regained,null);
});
