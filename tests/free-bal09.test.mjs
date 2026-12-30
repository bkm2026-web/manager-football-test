import test from 'node:test';
import assert from 'node:assert/strict';
import {analyse,report,summary} from '../scripts/bal-d1-report.mjs';

function run(ranks,country='ROU',seed=2) {
  let tier=5;
  const rows=ranks.map((rank,i)=>{
    const points=rank===1?80:rank===2?74:rank===3?73:30;
    const podium=[80,74,73].map((pts,n)=>({id:tier===1&&n+1===rank?'r23:club':'t'+n,name:'Club '+n,pts}));
    const to=rank<=2&&tier>1?tier-1:rank>=19&&tier<5?tier+1:tier;
    const row={season:i+1,tier,rank,points,to,podium,external:0,cup:false,via:null,kind:null};
    tier=to;
    return row;
  });
  return {country,seed,mode:'staff',rows};
}
const data=(...runs)=>({schema:'BAL-09',limit:4,runs});

test('BAL-09 · o promovare în ultimul an deschide zece ani întregi, fără a număra titlurile din ligile mici',()=>{
  const r=run([1,1,1,1, 1,2,3,7, 8,2,3,1,6,9]);
  Object.assign(r.rows[2],{cup:true,via:'nationalCup',kind:'federation'});
  Object.assign(r.rows[4],{cup:true,via:'league',kind:'elite'});
  Object.assign(r.rows[10],{cup:true,via:'nationalCup',kind:'federation',external:5});
  const result=report(data(r,run([3,5,4,8],'BRA')));
  assert.equal(result.careers[0].debut,5);
  assert.equal(result.careers[0].stable,4);
  assert.equal(result.careers[1].debut,null);
  assert.deepEqual(summary(result),{starts:2,debut:1,stable:1,relegations:0,early:2,late:2,
    titles:2,earlyTitles:1,champions:1,byLeague:1,byCup:1,matches:5});
  assert.equal(summary(result,3).late,1);
  assert.equal(summary(result,114).late,3);
  assert.equal(result.careers[0].path[2].via,'nationalCup');
});

test('BAL-09 · retrogradarea întrerupe stabilizarea, iar anii în D2 rămân în primul deceniu',()=>{
  const r=run([2,2,2,2, 6,8,7,19, 1,8,9,10,7,3]);
  const c=analyse(r,4);
  assert.equal(c.stable,9);
  assert.equal(c.path[8].year,5);
  assert.equal(c.path[8].gap,null);
  const a=summary({careers:[c]});
  assert.deepEqual([a.relegations,a.stable,a.titles],[1,0,0]);
});

test('BAL-09 · departajarea la egalitate și limitele datelor raportate',()=>{
  const r=run([1,1,1,1, 2,7,7,7, 7,7,7,7,7,7]);
  r.rows[4].podium[0].pts=74;
  const a=summary(report(data(r)));
  assert.equal(a.early,1);
  assert.equal(a.titles,0);
  assert.throws(()=>report(data(r,r)),/duplicat/);
  assert.throws(()=>report(data(r,run([6,7,8,9],'ENG',7))),/lipsă/);
  assert.throws(()=>report(data({...r,error:'Întrerupt'})),/Întrerupt/);
  for(const n of [4,13])assert.throws(()=>analyse({...r,rows:r.rows.slice(0,n)},4),/incomplet/);
  for(const patch of [{via:'nationalCup',kind:'regional'},{to:2},{season:6},{points:81},{tier:2}]){
    const broken=structuredClone(r);
    Object.assign(broken.rows[4],patch);
    assert.throws(()=>analyse(broken,4),/invalide/);
  }
});
