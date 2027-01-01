// R20-C opening-cash experiment comparator; never merge different engine variants into one cohort.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {isDeepStrictEqual} from 'node:util';
import {createHash} from 'node:crypto';
import {prototypeOpeningCash20C,legacyOpeningCash20C} from './audit-opening-cash-r20c.mjs';
import {instrumentDebt20C} from './audit-debt-r20c.mjs';
export function openingCashProvenance20C(source){
 source=legacyOpeningCash20C(source);
 const sha=s=>createHash('sha256').update(s).digest('hex'),variant=prototypeOpeningCash20C(source);
 return {baseSha:sha(source),variantSha:sha(variant),baseInstrumentedSha:sha(instrumentDebt20C(source)),variantInstrumentedSha:sha(instrumentDebt20C(variant))};
}
export function compareOpeningCash20C(a,b,source,{integrated=false}={}){
 return compareOpeningCashEvidence20C(a,b,openingCashProvenance20C(source),{integrated});
}
export function compareOpeningCashEvidence20C(a,b,provenance,{integrated=false}={}){
 const {baseSha,variantSha,baseInstrumentedSha,variantInstrumentedSha}=provenance;
 if(a.engineSha256!==baseSha||b.engineSha256!==variantSha||a.openingCashExperiment||a.debtInstrumentation?.instrumentedSha256!==baseInstrumentedSha||b.debtInstrumentation?.instrumentedSha256!==variantInstrumentedSha||(integrated?!!b.openingCashExperiment:(b.openingCashExperiment?.variant!=='finer'||b.openingCashExperiment?.baseEngineSha256!==baseSha)))throw Error('Incorrect experiment hashes');
 if(a.status!=='PASS'||b.status!=='PASS'||a.seasons.length!==a.config.seasons||b.seasons.length!==b.config.seasons||!isDeepStrictEqual(a.config,b.config)||!isDeepStrictEqual(a.scope,b.scope))throw Error('Incomplete or unmatched experiment');
 const metrics=['indebted','stadiumClubs','otherBankClubs','arrearsClubs','recoveryClubs','negativeOperating','indebtedNegativeOperating','shortfallClubs','shortfall','closingDebt','stadiumDebt','otherBankDebt','stadiumDue','stadiumPaid','writeoff'];
 const rows=a.seasons.map((s,i)=>{const t=b.seasons[i];if(s.season!==i+1||s.season!==t.season||[s,t].some(x=>!x.completed||Object.keys(x.errors).length||x.debt20?.totals.unreconciled!==0||x.debt20?.totals.outsideSettlementClubs!==0||x.debt20?.totals.clubs!==2589))throw Error('Incomplete or unreconciled season');const result={season:s.season,baseUser:s.user,prototypeUser:t.user,baseWarnings:s.warnings,prototypeWarnings:t.warnings};for(const k of metrics){const x=s.debt20.totals[k],y=t.debt20.totals[k];if(!Number.isFinite(x)||!Number.isFinite(y))throw Error('Invalid metric');result[k]={baseline:x,prototype:y,delta:y-x};}return result;});
 return {schema:1,baseSha,variantSha,config:a.config,rows};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){const [dest,base,experiment,mode]=process.argv.slice(2);if(!dest||!base||!experiment||(mode!==undefined&&mode!=='--integrated'))throw Error('Usage: compare-opening-cash-r20c.mjs output.json baseline.json experiment.json [--integrated]');const source=fs.readFileSync(new URL('../js/engine.js',import.meta.url),'utf8'),read=p=>JSON.parse(fs.readFileSync(p,'utf8'));const result=compareOpeningCash20C(read(base),read(experiment),source,{integrated:mode==='--integrated'});fs.writeFileSync(dest,JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));}
