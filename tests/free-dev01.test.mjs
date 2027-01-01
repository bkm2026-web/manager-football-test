import test from 'node:test';
import assert from 'node:assert/strict';
import {startMandate,promise,closeSeason,example} from '../scripts/dev-01-succession.mjs';

const club={id:'a',cash:8000,debt:4000,projects:[{id:'stadium',due:4}],fans:600,honours:['cup']};
const founder={id:'m1',assets:200}, successor={id:'m2',assets:120};
const draft={id:'A',owner:'club',subject:'U21',measure:'leagueMinutes',target:400,due:2};

test('DEV-01 · predarea păstrează patrimoniul și separă promisiunile',()=>{
  let s=promise(startMandate(club,founder),draft);
  s=promise(s,{...draft,id:'B',owner:'manager'});
  const next=closeSeason(s,{season:1,successor,evidence:['finance']});
  assert.deepEqual(next.club,club);
  assert.deepEqual(next.managers.map(m=>m.assets),[200,120]);
  assert.deepEqual(next.managers[1].evidence,[]);
  assert.deepEqual(next.managers[0].evidence,[{season:1,skill:'finance'}]);
  assert.deepEqual(next.promises.map(p=>p.status),['open','ended']);
  assert.equal(s.promises[1].status,'open');
  const result=closeSeason(next,{season:2,observations:[{...draft,value:399}]});
  assert.equal(result.promises[0].status,'missed');
  assert.equal(result.promises[0].author,'m1');
  assert.equal(result.promises[0].responsible,'m2');
  result.club.projects[0].due=9;
  assert.equal(next.club.projects[0].due,4);
});

test('DEV-01 · scadența precedă predarea, datele lipsă nu sunt eșecuri',()=>{
  const s=promise(startMandate(club,founder),{...draft,due:1,owner:'manager'});
  const fact={...draft,value:400};
  for (const observations of [[],[fact,fact],[{...fact,subject:'other'}]])
    assert.throws(()=>closeSeason(s,{season:1,successor,observations}),/Rezultat/);
  const x=closeSeason(s,{season:1,successor,observations:[fact]});
  assert.equal(x.promises[0].status,'kept');
  assert.equal(x.promises[0].responsible,'m1');
  assert.throws(()=>closeSeason(x,{season:1}),/Sezon/);
  assert.throws(()=>promise(x,draft),/Promisiune/);
  assert.throws(()=>closeSeason(x,{season:2,successor:founder}),/Succesor/);
  assert.throws(()=>closeSeason(x,{season:2,evidence:['finance','finance']}),/Dovadă/);
});

test('DEV-01 · 100 de închideri sintetice păstrează cele trei mandate fără dublarea averii',()=>{
  const s=example();
  assert.equal(s.season,101);
  assert.deepEqual(s.managers.map(m=>[m.from,m.to]),[[1,2],[3,50],[51,undefined]]);
  assert.deepEqual(s.promises.map(p=>p.status),['kept','kept']);
  assert.equal(s.club.cash,10000);
  assert.equal(s.club.debt,1200);
  assert.deepEqual(s,JSON.parse(JSON.stringify(s)));
});
