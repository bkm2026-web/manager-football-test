import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {createEngineContext} from './engine-harness.mjs';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const src=fs.readFileSync(root+'/js/engine.js','utf8');
const store=fs.readFileSync(root+'/js/mf-store.js','utf8'),challenges=fs.readFileSync(root+'/js/mf-challenges.js','utf8');
const a=createEngineContext(src);a.testConfig={name:'FC Orizont',country:'Canada',difficulty:'accesibil',seed:2917,takeover:false};
vm.runInContext('startSyntheticCareer(testConfig);validateSave(state);',a,{timeout:30000});
const fixture=vm.runInContext('({raw:JSON.stringify(state),uid:uidCounter,step:state.stepN,season:state.season})',a);
const c=vm.createContext({});vm.runInContext(challenges,c);vm.runInContext(store,c);const code=c.MFStudio.workerSource();
function launch(raw,uid,plan){const out=[];a.self={postMessage:v=>out.push(v)};vm.runInContext(code,a);a.job={data:{raw,uid,plan}};vm.runInContext('self.onmessage(job)',a,{timeout:120000});const r=out.at(-1);assert.ok(r&&!r.error,r?.error);vm.runInContext('validateSave(state)',a);return r;}
let r=launch(fixture.raw,fixture.uid,{type:'matches',count:1,rollover:false});assert.equal(r.steps,1);assert.equal(JSON.parse(r.raw).stepN,fixture.step+1);console.log('PASS real engine Canada, one match',r.reason);
// Probe a season rollover on a separately prepared, valid, ended-season fixture.
vm.runInContext('while(!state.seasonOver&&!state.fired){runStep();}validateSave(state);',a,{timeout:120000});
const ended=vm.runInContext('state.seasonOver',a);assert.ok(ended,'season not ended');
// A test fixture explicitly resolves/clears decisions, not an operation available in the product.
vm.runInContext('state.offers=[];delegation241().pending=[];validateSave(state);',a);
const rollover=vm.runInContext('({raw:JSON.stringify(state),uid:uidCounter,season:state.season,step:state.stepN})',a);
r=launch(rollover.raw,rollover.uid,{type:'matches',count:1,rollover:true});assert.equal(JSON.parse(r.raw).season,rollover.season+1);assert.equal(r.steps,1);console.log('PASS real engine season rollover + one match',r.reason);
