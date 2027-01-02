import {test} from 'node:test';
import assert from 'node:assert/strict';
import {bands,knockout,rivalryStats,classify} from '../scripts/bal-21-report.mjs';
import H from '../js/mfw-champions.js';

const stateFor=orders=>({competitionBasic:{seasons:orders.map((order,i)=>({season:i+1,
  divisions:[{tier:1,table:order.map((id,j)=>({id,name:id,pts:75-j}))}]}))}});

test('BAL-21 · două sezoane pe podium formează o singură pereche, cu pauze și reveniri',()=>{
  const one=stateFor(['abc','abd','abe','abf','abg','hij','abk','abl'].map(s=>[...s]));
  assert.deepEqual(rivalryStats(one),{formed:1,strong:1,historic:1,active:1,returned:1});
  assert.equal(rivalryStats(stateFor([['a','b','c'],['a','d','e']])).formed,0);
});

test('BAL-21 · surprizele exclud rivalele active, promovatele și anul fără reper',()=>{
  const ids=Array.from({length:20},(_,i)=>'club'+i);
  const podium=(...top)=>[...top,...ids.filter(id=>!top.includes(id))];
  const [a,b,c]=ids;
  const s=stateFor([ids,podium(a,b,c),podium(c,a,b),podium(ids[9]),podium(ids[19])]);
  const rows=H.history(s);
  assert.deepEqual(rows.map(r=>r.type),['unknown','defence','rival','moderate','major']);
  const totals=classify([...rows,{type:'promoted'}]);
  assert.equal(totals.known,5);
  assert.equal(totals.moderate,1);
  assert.equal(totals.promoted,1);
  assert.throws(()=>classify([{type:'other'}]));
});

test('BAL-21 · forța ligii este fixată la start, egalitățile păstrează aceeași categorie',()=>{
  const ratings=new Map([['A',75],['B',60],['C',50],['D',45]]);
  const teams=['A','A','A','B','B','C','D','D'].map(country=>({country}));
  assert.deepEqual(bands(teams,ratings),[0,0,0,1,1,2,3,3]);
  assert.throws(()=>bands([{country:'X'}],ratings));
});

test('BAL-21 · tur preliminar, acces direct, eliminare și câștigătoare unică',()=>{
  const game=(home,away)=>({home,away,winner:home});
  const cup={entrants:Array.from({length:10},(_,i)=>({id:i+1})),winner:1,rounds:[
    [game(7,9),game(8,10)],[game(1,8),game(2,7),game(3,6),game(4,5)],
    [game(1,4),game(2,3)],[game(1,2)]]};
  assert.deepEqual([...knockout(cup).values()],[5,4,3,3,2,2,2,2,1,1]);
  assert.throws(()=>knockout({...cup,winner:2}));
  const invalid=structuredClone(cup);
  invalid.rounds[1][0].away=9;
  assert.throws(()=>knockout(invalid));
});
