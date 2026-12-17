import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import H from '../js/r24-club.js';

const make=(country='ROU')=>C.createCurrent({country,manager:'QA',name:'Sponsor QA',seed:42,color:'#15803d',inauguralWorldVersion:1,nationalBlockVersion:5,globalCapitalVersion:1,globalEconomyVersion:1});
test('ECON-02 Romanian D4 has distinct safe, attendance and high performance paths',()=>{
 const s=make(),v=C.clubBasic(s),[basic,medium,advanced]=v.sponsors;
 assert.deepEqual(v.sponsors.map(x=>x.example),[3324,3456,4020]);
 assert.equal(advanced.breakEven,8);
 assert.ok(advanced.floor+advanced.win*7<basic.floor);
 assert.ok(advanced.floor+advanced.win*8>basic.floor);
 assert.ok(medium.floor+medium.attendanceCap*12>advanced.example);
 assert.ok(advanced.floor+advanced.win*18>medium.floor+medium.attendanceCap*12);
 assert.ok(advanced.floor<medium.floor&&medium.floor<basic.floor);
});
test('ECON-02 normalizes the annual win scenario across league sizes',()=>{
 const sizes=new Set();
 for(const country of ['AND','ENG','ROU','CAN','BRA','JPN']){
  const s=make(country),v=C.clubBasic(s),[basic,medium,advanced]=v.sponsors;
  sizes.add(v.commercial.games);
  assert.ok(Math.abs(advanced.example/basic.example-1.21)<.01,country);
  assert.ok(Math.abs((medium.floor+medium.attendanceCap*v.commercial.home)/basic.example-1.23)<.01,country);
 }
 assert.ok(sizes.size>1);
});
test('ECON-02 new contracts survive a reload and pay the stated win bonus only on wins',()=>{
 let s=make();const raw=C.pack(s),offer=C.clubBasic(s).sponsors[2];
 s=C.commandCurrent(s,{type:'club-sponsor',plan:'performance'});
 assert.equal(JSON.parse(C.pack(s)).format,'mf-r25.10.50-commercial2');
 const contract=C.clubBasic(s).sponsor;
 assert.equal(contract.win,offer.win);
 assert.equal(contract.period,offer.period);
 let wins=0;
 for(let i=0;i<24;i++){
  s=C.unpack(C.pack(C.commandCurrent(s,C.progression(s).action)));
  assert.deepEqual(C.clubBasic(s).sponsor,contract);
  wins=s.clubBasic.events.filter(e=>e.kind==='match'&&e.gf>e.ga).length;
  assert.equal(s.finance.entries.filter(e=>e.kind==='sponsorWin').reduce((n,e)=>n+e.amount,0),wins*offer.win);
 }
 assert.ok(wins>0);
 assert.equal(C.pack(C.unpack(raw)),raw);
 s.clubBasic.commercialStart=0;assert.throws(()=>H.validate(s));
});
test('ECON-02 domestic wins slow down, international wins and honours still matter',()=>{
 const match={kind:'match',competition:'league'};
 assert.equal(H.sportingReputation(64,65,2,match),64);
 assert.equal(H.sportingReputation(64,65,1,match),65);
 assert.equal(H.sportingReputation(64,67,2,{...match,competition:'international'}),67);
 assert.equal(H.sportingReputation(90,90,2,{kind:'season'}),80);
 assert.equal(H.sportingReputation(90,94,2,{kind:'season'}),84);
});
