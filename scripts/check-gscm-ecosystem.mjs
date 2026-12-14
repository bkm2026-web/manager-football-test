import {writeFileSync,mkdirSync} from 'node:fs';
import {dirname} from 'node:path';
import Loader from './gscm-candidate-engine.cjs';
import Runner from './gscm-long-runner.cjs';
import Extension from './gscm-ecosystem.cjs';
const [country='AND',seedText='42',policy='steady',yearsText='10',out='/tmp/gscm/paired.json']=process.argv.slice(2);
const seed=Number(seedText),years=Number(yearsText);
if(!Number.isInteger(years)||years<1||years>10||!Number.isInteger(seed)||seed<1||seed>4294967295)throw Error('invalid arguments');
const engines=Loader.loadEngines(undefined,{extension:Extension.extension}),pair=Runner.pair({baseline:engines.candidate,candidate:engines.ecosystem},country,seed,policy);
const result={schema:1,version:'GSCM-03',baselinePolicy:'opening-only',candidatePolicy:'opening-and-recurring',country,seed,policy,years,status:'RUNNING',opening:{baseline:pair.baseline.opening,candidate:pair.candidate.opening},rows:[]};
mkdirSync(dirname(out),{recursive:true});const write=()=>writeFileSync(out,JSON.stringify(result,null,2)+'\n');
write();
try{for(let y=1;y<=years;y++){
 const baseline=pair.baseline.season(),candidate=pair.candidate.season();
 const row={season:y,baseline,candidate,delta:{cash:candidate.cash-baseline.cash,aiDebt:candidate.aiDebt-baseline.aiDebt,points:candidate.points-baseline.points,ovr:Math.round(10*(candidate.avgOVR-baseline.avgOVR))/10}};
 result.rows.push(row);write();console.log(JSON.stringify(row));
}result.status='PASS';write();}catch(e){result.status='FAIL';result.error=String(e.stack||e);write();throw e;}
