import {test} from 'node:test';
import assert from 'node:assert/strict';
import {bills,modes,simulate} from '../scripts/bal-20.mjs';
import {compare} from '../scripts/bal-20-report.mjs';

function run(mode,path){
  let tier=5;
  const rows=path.map((to,i)=>{
    const row={tier,to,season:i+1,points:54,headToHead:3,opening:100,closing:100,available:100,
      low:25,debt:0,maintenance:2,specialists:1,payroll:25,investment:4,fees:10,hires:1,
      academy:2,coach:1,projects:['academy'],graduates:1,minutes:90,recruits:[42],finalStrength:38,
      ai:[1,2,3,4,5].map(t=>({tier:t,count:t===tier?19:20,up:t===1?0:t===tier&&to<tier?1:2}))};
    tier=to;
    return row;
  });
  return {country:'ROU',seed:7,mode,start:'identical',rows};
}
function sample(){
  return {countries:['ROU'],seeds:[7],seasons:5,runs:[
    run('manual',[4,5,4,3,3]),run('staff',[5,5,5,5,5]),run('full',[5,5,5,4,4])]};
}

test('BAL-20 · diferențiază prima urcare, revenirea, retrogradarea și observațiile deschise',()=>{
  const results=compare(sample()).groups[0];
  const [manual,staff,full]=results.profiles;
  assert.deepEqual(manual.first,[1,0,0]);
  assert.deepEqual(manual.reached,[1,1,0,0]);
  assert.equal(manual.relegations,1);
  assert.equal(manual.divisions[1].down,1);
  assert.equal(manual.divisions[1].onTime,0);
  assert.equal(staff.open,1);
  assert.equal(full.late,1);
  assert.equal(full.divisions[1].open,1);
  assert.equal(full.divisions[2].entered,0);
  assert.deepEqual(manual.divisions[0].active,{up:2,total:38});
  assert.deepEqual(manual.divisions[0].background,{up:6,total:60});
  assert.equal(results.manual.higher,1);
  assert.equal(results.projects.higher,1);
  assert.equal(manual.upkeep,10);
  assert.equal(manual.graduates,5);
});

test('BAL-20 · respinge starturi diferite, profiluri lipsă, sezoane sau solduri rupte',()=>{
  for(const change of [r=>r.runs.pop(),r=>r.runs[1].start='other',r=>r.runs[2].mode='manual',
    r=>r.runs[1].rows.pop(),r=>r.runs[0].rows[2].opening++,r=>r.runs[0].rows[2].tier=3]){
    const data=sample();change(data);assert.throws(()=>compare(data));
  }
});

test('BAL-20 · separă salariul temporar de întreținere, fără dublarea plății',()=>{
  const s={clubBasic:{events:[{kind:'staff-contract',day:30,endDay:60,wage:7}]},finance:{balance:45}};
  const entries=[{kind:'operations',day:30,amount:-10},{kind:'operations',day:60,amount:-17},
    {kind:'operations',day:90,amount:-10},{kind:'wages',day:90,amount:-18}];
  const result=bills(s,entries,100);
  assert.equal(result.maintenance,0);
  assert.equal(result.specialists,7);
  assert.equal(result.payroll,18);
  assert.throws(()=>bills(s,entries,99));
});

test('BAL-20 · trei politici pornite din aceeași carieră încheie campionatul și reconciliază soldul',()=>{
  const runs=modes.map(mode=>simulate({country:'ROU',seed:2,mode,seasons:1}));
  const [manual,staff,full]=compare({countries:['ROU'],seeds:[2],seasons:1,runs}).groups[0].profiles;
  assert.ok(manual.projects>0&&manual.signed>0);
  assert.equal(staff.outlay,0);
  assert.ok(full.outlay>0);
});
