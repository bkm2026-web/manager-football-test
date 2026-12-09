// One natural current Basic season per selected country; no old-engine control or fixture edits.
import {spawnSync} from 'node:child_process';
import {mkdtempSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const dir=mkdtempSync(join(tmpdir(),'mfw-basic-season-'));
const cases=process.argv.slice(2).length?process.argv.slice(2):['AND'];
for(const country of cases){
  const file=join(dir,`${country}.json`);
  const child=spawnSync(process.execPath,['scripts/check-r2483-long.mjs',file,country,'2026','1','calibrated','active','terms'],{env:{...process.env,MFW_UNIFIED:'1'},stdio:'inherit'});
  assert.equal(child.status,0,`${country}: natural season failed`);
  const report=JSON.parse(readFileSync(file,'utf8'));
  assert.equal(report.status,'PASS');assert.equal(report.unified,true);assert.equal(report.seasons.length,1);
  console.log(`${country}: unified season PASS (${report.commands} commands, ${report.minuteChecks} live restorations)`);
}
console.log(`Reports: ${dir}`);
