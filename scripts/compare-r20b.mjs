import {legacyOpeningCash20C} from './audit-opening-cash-r20c.mjs';
// A/B comparison, not a pooled cohort: each side must be a complete trajectory
// on the exact respective engine and have identical scenario and world scope.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
export const BASE='c0be1f84c751874f19dcdd89a151217712cf1511f0ae4e22de2e59fc846416d2';
const finite=x=>typeof x==='number'&&Number.isFinite(x);
export function compareR20B(a,b,candidateSha){
 assert.equal(a.engineSha256,BASE,'Exact R20-A baseline required');
 assert.equal(b.engineSha256,candidateSha,'Exact candidate required');
 assert.notEqual(a.engineSha256,b.engineSha256);
 for(const r of [a,b]){
  assert.equal(r.status,'PASS');assert.equal(r.seasons.length,r.config.seasons);assert.ok(r.seasons.length>0);
  assert.equal(r.scope.associations,79);assert.equal(r.scope.divisions,174);assert.equal(r.scope.clubs,2590);
  assert.equal(r.scope.keys.length,174);assert.equal(new Set(r.scope.keys).size,174);
  for(const [i,s] of r.seasons.entries()){
   assert.equal(s.season,i+1);assert.equal(s.completed,true);assert.equal(Object.keys(s.errors).length,0);
   assert.equal(s.coverage.associations,79);assert.equal(s.coverage.divisions,174);assert.equal(s.coverage.clubs,2590);
   assert.equal(s.coverage.financeSample,2590);
   assert.deepEqual(Object.keys(s.rows).sort(),[...r.scope.keys].sort());
   assert.equal(Object.values(s.rows).reduce((n,x)=>n+x.clubCount161,0),2590);
   for(const k of ['wageOver','debtClubs','negativeCash','paidTransfers','paidFees','compactBytes'])assert.ok(finite(s.coverage[k])&&s.coverage[k]>=0,k);
  }
 }
 for(const k of ['country','profile','seed','start','difficulty','seasons'])assert.equal(a.config[k],b.config[k],k);
 assert.deepEqual([...a.scope.keys].sort(),[...b.scope.keys].sort());
 assert.equal(a.scope.userDivision,b.scope.userDivision);
 const groups=['AND|1','AND|2','SMR|1','ENG|1','ESP|1','GER|1','ITA|1','FRA|1','JPN|3'];
 const seasonRows=a.seasons.map((x,i)=>{
  const y=b.seasons[i];
  const row={season:x.season,exactRows:JSON.stringify(x.rows)===JSON.stringify(y.rows),exactUser:JSON.stringify(x.user)===JSON.stringify(y.user),exactMatches:x.matches===y.matches&&x.aiMatches===y.aiMatches,exactCoverage:JSON.stringify(x.coverage)===JSON.stringify(y.coverage)};
  for(const k of ['wageOver','debtClubs','negativeCash','paidTransfers','paidFees','compactBytes'])row[k]={baseline:x.coverage[k],candidate:y.coverage[k],delta:y.coverage[k]-x.coverage[k]};
  row.groups=Object.fromEntries(groups.map(k=>[k,{clubs:x.rows[k].clubCount161,wageOver:{baseline:x.rows[k].wageOver,candidate:y.rows[k].wageOver},debtClubs:{baseline:x.rows[k].debtClubs161,candidate:y.rows[k].debtClubs161},coachPayroll:{baseline:x.settlement20?.groups[k]?.coachPayroll??null,candidate:y.settlement20?.groups[k]?.coachPayroll??null}}]));
  row.settlement={observed:y.settlement20?.observed??null,reconciled:y.settlement20?.reconciled??null,baselineCoachPayroll:x.settlement20?.coachPayroll??null,candidateCoachPayroll:y.settlement20?.coachPayroll??null,playerOnlyAbove70:y.settlement20?.playerOnlyAbove70??null,staffThresholdCrossings:y.settlement20?.staffThresholdCrossings??null};
  return row;
 });
 if(a.config.profile==='original')for(const s of seasonRows)assert.ok(s.exactRows&&s.exactUser&&s.exactMatches&&s.exactCoverage,'Original parity violated in season '+s.season);
 return {config:b.config,baselineSha256:a.engineSha256,candidateSha256:b.engineSha256,seasonRows};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const [out,...pairs]=process.argv.slice(2);const legacy=pairs.at(-1)==='--legacy-opening-cash';if(legacy)pairs.pop();if(!out||!pairs.length||pairs.length%2)throw Error('Usage: node scripts/compare-r20b.mjs out.json old.json new.json [old.json new.json ...] [--legacy-opening-cash]');
 const runtime=fs.readFileSync(new URL('../js/engine.js',import.meta.url),'utf8'),candidateSha=createHash('sha256').update(legacy?legacyOpeningCash20C(runtime):runtime).digest('hex');
 const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));const reports=[];
 for(let i=0;i<pairs.length;i+=2)reports.push(compareR20B(read(pairs[i]),read(pairs[i+1]),candidateSha));
 fs.writeFileSync(out,JSON.stringify({schema:1,reports},null,2)+'\n');console.log('PASS '+reports.length+' exact-scenario A/B comparisons');
}
