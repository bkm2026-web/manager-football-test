// R16 -> R16.1 exact-archive migration + deterministic sporting parity for two profiles.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {createEngineContext} from './engine-harness.mjs';
if(!process.argv[2])throw Error('Usage: node scripts/check-r161-baseline.mjs /path/to/R16/js/engine.js');
const oldSource=readFileSync(process.argv[2],'utf8'),newSource=readFileSync(new URL('../js/engine.js',import.meta.url),'utf8');
assert.equal(createHash('sha256').update(oldSource).digest('hex'),'e04fef9d36eef3c50b0cdfe7cc63af1f836e57e76697ba0fd431b9922c6898dd','Exact R16 engine required');
const run=(ctx,code)=>vm.runInContext(code,ctx,{timeout:150000});
const hash=s=>createHash('sha256').update(s).digest('hex');
const gameplay=`s=>{const {marketHistory25,marketYear25,marketPartial25,marketGlobalPartial161,...rest}=s;return rest;}`;
function make(source,profile){const c=createEngineContext(source);c.profile=profile;run(c,`selectedChallenge='zero';startSyntheticCareer({name:'R16.1 QA',country:'Canada',difficulty:'accesibil',seed:2917,takeover:false});state.masterProfile21=profile;if(profile==='master')state.club.deleg241.economyMF31='balanced';validateSave(state);`);return c;}
for(const profile of ['rc8','master']){
 const old=make(oldSource,profile),now=make(newSource,profile);
 // Both engines run exactly the same seeded gameplay, including transfers.
 for(const c of [old,now])run(c,'runStep();validateSave(state);');
 const before=hash(run(old,`JSON.stringify((${gameplay})(state))`));
 assert.equal(hash(run(now,`JSON.stringify((${gameplay})(state))`)),before,'Sporting/financial state differs after same seeded match');
 console.log('PASS seeded gameplay parity: '+profile+'; Canada, seed 2917, first step; excludes monitoring fields only');
 // Deliberately synthetic historical observation: verifies preservation, not reconstruction.
 run(old,`state.marketHistory25=[{season:0,partial:false,rows:{'ENG|1':{n:3,transferPremium298:1,price80:13650000,n80prime:3}}}];`);
 const fixture=run(old,'JSON.stringify(packState177(state,nationFor177(state)))');
 const fresh=createEngineContext(newSource),reference=createEngineContext(oldSource);
 for(const c of [fresh,reference]){c.fixture=fixture;run(c,`restoreSyntheticRng(2917);uidCounter=1_700_000_000_000;state=parseCareer177(fixture);noSave=true;migrate();validateSave(state);`);}
 assert.equal(run(fresh,'state.marketGlobalPartial161'),true);
 assert.equal(run(fresh,'JSON.stringify(state.marketHistory25)'),run(old,'JSON.stringify(state.marketHistory25)'));
 assert.equal(run(fresh,'JSON.stringify(state.marketYear25??{})'),run(old,'JSON.stringify(state.marketYear25??{})'));
 // Compare gameplay after legacy migration to the same migration in the baseline.
 // Both reference and candidate load the exact same serialized fixture before migration.
 assert.equal(hash(run(fresh,`JSON.stringify((${gameplay})(state))`)),hash(run(reference,`JSON.stringify((${gameplay})(state))`)));
 run(fresh,`state=parseCareer177(JSON.stringify(packState177(state,nationFor177(state))));noSave=true;migrate();validateSave(state);`);
 assert.equal(run(fresh,'state.marketGlobalPartial161'),true);
 assert.equal(run(fresh,'JSON.stringify(state.marketHistory25)'),run(old,'JSON.stringify(state.marketHistory25)'));
 console.log('PASS exact R16 -> R16.1 migration: '+profile+'; preserved gameplay, existing market history, transfer buckets, partial marker through codec/reload');
}
