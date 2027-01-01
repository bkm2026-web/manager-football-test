import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import T from '../js/r24-market.js';
import H from '../js/r24-club.js';
import Catalog from '../js/r23-catalog.js';

const make=()=>C.createCurrent({country:'ROU',manager:'QA',name:'QA',seed:42,color:'#15803d',
 inauguralWorldVersion:1,nationalBlockVersion:5,globalCapitalVersion:1,globalEconomyVersion:1,
 pyramidVersion:1,recruitmentVersion:1,clubAppealVersion:1});

test('OPT-02 · campusul păstrează ordinea investițiilor și data la care devin taxabile',()=>{
 const s=make(),events=[
  {club:'a',target:'training',day:30,to:2},
  {club:'b',target:'coach',day:30,to:2},
  {club:'a',target:'academy',day:30,to:4},
  {club:'a',target:'training',day:30,to:3},
  {club:'a',target:'coach',day:31,to:1}
 ];
 s.marketBasic.campusEvents=events;
 const index=new Map(['a','b'].map(id=>[id,events.filter(e=>e.club===id)]));
 for(const day of [29,30,31,60])for(const id of ['a','b','c']){
  assert.deepEqual(H.campusLevels(s,id,day,index),H.campusLevels(s,id,day));
  assert.equal(H.campusUpkeep(s,id,day,index),H.campusUpkeep(s,id,day));
 }
 assert.deepEqual(H.campusLevels(s,'a',30,index),{coach:0,training:3});
 assert.deepEqual(H.campusLevels(s,'a',31,index),{coach:1,training:3});
});

test('OPT-02 · fiecare lună și sold se verifică din nou și la aceeași revizie',()=>{
 let s=make();
 for(let i=0;i<32&&s.marketBasic.aiAccounts.months.length<3;i++)
  s=C.commandCurrent(s,C.simulationStep(s).action||C.progression(s).action);
 const raw=C.pack(s),months=s.marketBasic.aiAccounts.months;
 assert.ok(months.length>=3);
 for(const month of months){
  const row=month.rows[0];
  row[2]++;
  assert.throws(()=>C.validate(s),/marketState/);
  row[2]--;
 }
 const account=Object.values(s.marketBasic.aiFunds)[0];
 account.balance++;
 assert.throws(()=>C.validate(s),/marketState/);
 account.balance--;
 assert.ok(C.pack(s)===raw);
});

test('OPT-02 · loturile externe rămân independente când proiecția nu este reținută',()=>{
 const s=make(),country=Catalog.forCareer(s).find(c=>c.code==='ITA');
 const club=country.divisions[0].clubs[0];
 const fresh=T.projectedRoster(s,club,country,2,false);
 const saved=T.projectedRoster(s,club,country,2);
 assert.deepEqual(fresh,saved);
 fresh[0].name='changed';saved[0].name='changed elsewhere';
 const actual=T.projectedRoster(s,club,country,2,false);
 assert.notEqual(actual[0].name,fresh[0].name);
 assert.notEqual(actual[0].name,saved[0].name);
 assert.deepEqual(actual,T.projectedRoster(s,club,country,2));
});
