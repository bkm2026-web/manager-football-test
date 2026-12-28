import test from 'node:test';
import assert from 'node:assert/strict';
import {career, planFor} from '../scripts/bal-promotion.mjs';
import {firstPromotion, promotionReport, divisionReport, pairedReport} from '../scripts/bal-promotion-report.mjs';

const path = (...levels) => levels.slice(1).map((to,i)=>({season:i+1,tier:levels[i],to}));
const sample = {country:'ROU',seed:7,mode:'staff',seasons:1};

test('BAL-08 · revenirea și retrogradarea nu rescriu prima perioadă într-o ligă',()=>{
  const rows = path(5,5,4,5,4,3);
  assert.deepEqual(firstPromotion(rows,5),{outcome:'up',years:2});
  assert.deepEqual(firstPromotion(rows,4),{outcome:'down',years:1});
  assert.deepEqual(firstPromotion(rows,3),{outcome:'unreached'});
  assert.deepEqual(firstPromotion(path(5,5,5),5),{outcome:'open',years:2});
});

test('BAL-08 · o eroare nu e un sezon ratat, promovarea târzie nu e o carieră deschisă',()=>{
  const rows = [[5,4,4,4,4],[5,5,4,4,4],[5,5,5,4,5],[5,5,5,5,4],[5,5,5,5,5]];
  const runs=rows.map((r,seed)=>({...sample,seed,rows:path(...r)}));
  runs.push({...sample,rows:path(5,4),error:'incomplet'});
  assert.deepEqual(promotionReport(runs,4),[{country:'ROU',mode:'staff',S1:1,S2:1,S3:1,later:1,open:1,relegations:1,errors:1}]);
  assert.deepEqual([-3,-2,2,3].map(planFor),['attack','base','base','defend']);
});

test('BAL-08 · profilul tactic accelerat reproduce comenzile publice și separă ligile de fundal',()=>{
  const job = {...sample,mode:'adaptive'};
  const run = career({...job,annual:true});
  if (process.env.BAL_LEGACY==='1') return assert.ok(run.error);
  assert.equal(run.error,undefined);
  assert.deepEqual(run,career({...job,annual:false}));
  const row=run.rows[0];
  assert.equal(Object.values(row.decisions).reduce((a,b)=>a+b,0),38);
  assert.ok(row.headToHead>=0 && row.headToHead<=12);
  const groups=divisionReport({runs:[run],seasons:1});
  assert.equal(groups.length,5);
  assert.equal(groups.find(g=>g.tier===5).active[0].clubs,19);
  assert.equal(groups.flatMap(g=>g.background).reduce((n,b)=>n+b.clubs,0),80);
  row.ai[1].id=row.ai[0].id;
  assert.throws(()=>divisionReport({runs:[run],seasons:1}),/duplicate/);
});

test('BAL-08 · comparația folosește doar serii complete cu aceeași valoare a primului 11 și același buget',()=>{
  const runs=['staff','adaptive','bal06'].map((mode,i)=>({...sample,mode,rows:[{
    tier:5,to:i===1?4:5,points:[51,65,57][i],second:64,xi:32,budget:7000,
    signings:i===1?[45,49]:[]
  }]}));
  const report=()=>pairedReport({runs,seasons:1});
  const [pair]=report();
  assert.equal(pair.profiles.adaptive.quality,47);
  assert.equal(pair.profiles.staff.quality,null);
  assert.equal(pair.profiles.adaptive.promotion,1);
  assert.equal(pair.profiles.staff.promotion,null);
  assert.equal(pair.pointsFromPlan,14);
  assert.equal(pair.pointsFromRetention,-6);
  runs[2].rows[0].budget++;
  assert.throws(report,/Starturi diferite/);
  runs[2].error='incomplet';
  assert.deepEqual(report(),[]);
});
