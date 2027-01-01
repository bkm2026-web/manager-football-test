import {test} from 'node:test';
import assert from 'node:assert/strict';
import {summarizeCohort} from '../scripts/summarize-economy-cohort.mjs';
const hash='a'.repeat(64),keys=Array.from({length:174},(_,i)=>'C'+(i%79)+'|'+(1+Math.floor(i/79)));
function fixture(profile,seed,seasons=1,{completed=seasons,status='PASS',country='CAN',start='lowest',difficulty='accesibil'}={}){
 const rows=Object.fromEntries(keys.map((k,i)=>{const clubs=i<154?15:14;return [k,{clubCount161:clubs,clubs,wageOver:i===0&&profile==='master'?4:0,debtSample161:clubs,debtClubs161:i===1?4:0,cashSample161:clubs,negativeCash161:0,rosterCount298:300,ageSample161:300,u21Count161:60,n:i===0?3:0,nominal:i===0?1000:0,transferPartial161:false,medianWageRevenue161:.5,transferPremium298:i===0?1.1:null,medianRating298:55,medianAge161:25}];}));
 const count=Object.values(rows).reduce((n,r)=>n+r.clubCount161,0);assert.equal(count,2590);
 const coverage={associations:79,divisions:174,clubs:count,financeSample:count,wageOver:profile==='master'?4:0,debtClubs:4,negativeCash:0,rosterSample:174*300,paidTransfers:3,paidFees:1000,compactBytes:10000};
 return {schema:1,engineSha256:hash,config:{country,profile,start,difficulty,seed,seasons},scope:{associations:79,divisions:174,clubs:count,keys:[...keys]},status,stop:null,seasons:Array.from({length:completed},(_,i)=>({season:i+1,completed:true,errors:{},warnings:{},coverage:structuredClone(coverage),rows:structuredClone(rows),matches:16,aiMatches:40000}))};
}
test('matches profiles and seeds at common completed horizon, not unequal latest seasons',()=>{
 const runs=[fixture('original',1,3),fixture('master',1,3),fixture('original',2,2),fixture('master',2,1)];
 const out=summarizeCohort(runs,hash);assert.equal(out.totals.seasons,9);assert.equal(out.comparisons[0].commonHorizon,1);assert.deepEqual(out.comparisons[0].matchedSeeds,[{seed:1,horizon:3},{seed:2,horizon:1}]);assert.ok(out.comparisons[0].signals.some(s=>s.profile==='master'&&s.metric==='wageOver70'));assert.ok(!out.gate.readyForCalibrationReview);
});
test('rejects mixed engine and duplicate trajectory even if requested horizon differs',()=>{
 const a=fixture('original',1);assert.throws(()=>summarizeCohort([{...a,engineSha256:'b'.repeat(64)}],hash),/Mixed/);assert.throws(()=>summarizeCohort([a,fixture('original',1,2)],hash),/Duplicate/);
});
test('rejects forged PASS, gaps and missing division data',()=>{
 assert.throws(()=>summarizeCohort([fixture('original',1,3,{completed:1})],hash),/False PASS/);const a=fixture('original',1,2);a.seasons[1].season=3;assert.throws(()=>summarizeCohort([a],hash),/Non-contiguous/);const b=fixture('original',1);delete b.seasons[0].rows[keys[0]];assert.throws(()=>summarizeCohort([b],hash),/Incomplete division/);
});
test('missing payroll samples stay unavailable and do not produce a recurrent division flag',()=>{
 const runs=[fixture('original',1),fixture('master',1),fixture('original',2),fixture('master',2)];const s=runs[3].seasons[0];s.rows[keys[0]].clubs=0;s.rows[keys[0]].wageOver=0;s.rows[keys[0]].medianWageRevenue161=null;s.coverage.financeSample-=15;s.coverage.wageOver=0;const out=summarizeCohort(runs,hash);assert.ok(!out.comparisons[0].signals.some(r=>r.profile==='master'&&r.metric==='wageOver70'));
 assert.equal(out.runs[3].completed[0].financeSample,2575);assert.equal(out.runs[3].completed[0].wageRate,0);
});
test('distinguishes blocked, dismissal and structural failures; warnings do not count as errors',()=>{
 const a=fixture('original',1,3,{completed:1,status:'STOPPED'});a.seasons.push({completed:false,fired:true,errors:{},warnings:{}});const b=fixture('master',1,3,{completed:1,status:'BLOCKED'});b.seasons[0].warnings={risk:3};const out=summarizeCohort([a,b],hash);assert.equal(out.totals.seasons,2);assert.equal(out.gate.structuralErrors,false);assert.equal(out.gate.incomplete,true);assert.equal(out.runs[1].warnings.risk,3);const bad={...a,status:'FAIL'};assert.equal(summarizeCohort([bad,b],hash).gate.structuralErrors,true);
});
test('checks count invariants and distinguishes divisions with fewer than three transfers',()=>{
 const a=fixture('original',1);a.seasons[0].coverage.debtClubs=5;assert.throws(()=>summarizeCohort([a],hash),/Coverage mismatch/);const b=fixture('original',1);b.seasons[0].rows[keys[2]].transferPremium298=1;assert.throws(()=>summarizeCohort([b],hash),/Invalid transfer sample/);const c=fixture('original',1);assert.equal(summarizeCohort([c],hash).runs[0].completed[0].transferPremiumMedian,1.1);
});
test('does not equate one 25-season trajectory with a representative calibration gate',()=>{
 const runs=[fixture('original',1,25),fixture('master',1,25),fixture('original',2,10),fixture('master',2,10)];const a=summarizeCohort(runs,hash);assert.ok(a.gate.paired10AtLeastTwoSeeds&&a.gate.paired25AtLeastOneSeed);assert.equal(a.gate.readyForCalibrationReview,false);runs.push(fixture('original',3,10,{country:'ROU'}),fixture('master',3,10,{country:'ROU'}));assert.equal(summarizeCohort(runs,hash).gate.readyForCalibrationReview,true);runs[5].status='BLOCKED';assert.equal(summarizeCohort(runs,hash).gate.readyForCalibrationReview,false);
});

test('closed season details observe exact age bands and distinguish annual expenses from current contracts',async()=>{
 const {describeSeason20}=await import('../scripts/audit-season-details.mjs');
 const S={season:1,seasonOver:true,masterProfile21:'master',teams:[{id:0,cc:'CAN',div:1},{id:2,cc:'CAN',div:1,revenue:100000,payroll:80000,operating:-10000,sq:[{age:30,ovr:81,wage:100}],manager:{masterWage21:50},masterSpecialists21:{medic:{level:1,masterWage21:50}}}],foreign:[],squad:[{age:21,ovr:60,wage:50},{age:22,ovr:61,wage:50}],honours:[{season:1,nat:{Canada:'Club A'}}],competitionArchive292:{entries:{x:{season:1,kind:'clubWorld',region:'Mondial',winner:'Club B'}}},lastSeason:{move:null}};
 const before=JSON.stringify(S),out=describeSeason20(S,{total:{matches:3,aiMatches:4,w:2,d:0,l:1},rows:[{division:1,position:2}],archiveEntries:1});
 assert.equal(JSON.stringify(S),before);assert.equal(out.roster.players,3);assert.equal(out.roster.under22,1);assert.equal(out.roster.age22to29,1);assert.equal(out.roster.age30plus,1);assert.equal(out.roster.rating80plus,1);assert.equal(out.staff.specialists,1);assert.equal(out.finance.above70,1);assert.equal(out.finance.negativeOperating,1);assert.equal(out.finance.currentContractPayroll,10400);assert.equal(out.finance.currentSpecialistPayroll,2600);assert.equal(out.sport.internationalTitles[0].winner,'Club B');
 assert.throws(()=>describeSeason20({...S,seasonOver:false},{}),/closed season/);assert.equal(describeSeason20({...S,masterProfile21:'rc8'},{}).staff,null);
});

test('settlement split counts staff threshold crossings only with reconciled booked payroll',async()=>{
 const {summarizeSettlement20}=await import('../scripts/audit-season-details.mjs');
 const out=summarizeSettlement20([{key:'AND|1',revenue:100,pay:80,player:60,coach:15,specialist:5},{key:'AND|1',revenue:100,pay:80,player:75,coach:5,specialist:0},{key:'AND|1',revenue:100,pay:80,player:60,coach:5,specialist:0},{key:'AND|2',revenue:0,pay:0,player:0,coach:0,specialist:0}]);
 assert.equal(out.observed,4);assert.equal(out.reconciled,2);assert.equal(out.unreconciled,2);assert.equal(out.above70,3);assert.equal(out.above70Reconciled,2);assert.equal(out.playerOnlyAbove70,1);assert.equal(out.staffThresholdCrossings,1);assert.equal(out.settledPayroll,160);assert.equal(out.groups['AND|1'].reconciled,2);
});

test('requires identical division universe across reports even if counts match',()=>{
 const a=fixture('original',1),b=fixture('master',1);const old=b.scope.keys[0],other='C0|9';b.scope.keys[0]=other;b.seasons[0].rows[other]=b.seasons[0].rows[old];delete b.seasons[0].rows[old];assert.throws(()=>summarizeCohort([a,b],hash),/Mismatched division universe/);
});
