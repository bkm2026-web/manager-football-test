// Cross-read the exact R20-A and R20-B codec; exercise a real synthetic club's
// existing terms before and after the renewal boundary. No production saves.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createEngineContext} from './engine-harness.mjs';
const base=process.argv[2];if(!base)throw Error('Usage: node scripts/check-r20b-contracts.mjs /path/to/R20-A/js/engine.js [report.json]');
const src=[fs.readFileSync(base,'utf8'),fs.readFileSync(new URL('../js/engine.js',import.meta.url),'utf8')],hash=s=>createHash('sha256').update(s).digest('hex');
assert.equal(hash(src[0]),'c0be1f84c751874f19dcdd89a151217712cf1511f0ae4e22de2e59fc846416d2','Exact R20-A engine required');
const run=(c,s)=>vm.runInContext(s,c,{timeout:120000}),a=createEngineContext(src[0]);
run(a,`Date.now=()=>1700000000000;selectedChallenge='zero';startSyntheticCareer({name:'R20-B migration QA',country:'Canada',difficulty:'accesibil',seed:42,takeover:false});state.masterProfile21='master';state.club.deleg241.economyMF31='balanced';masterCoachSeason21(state);validateSave(state);`);
const target=run(a,`state.foreign.find(t=>t.cc==='AND'&&t.div===1).id`);
for(const c of [a]){c.target=target;run(c,`{const t=state.foreign.find(t=>t.id===target);t.manager.masterWage21=5000;t.manager.age=40;t.manager.until26=state.season+2;validateSave(state);}`);}
const pack=c=>run(c,'JSON.stringify(packState177(state,nationFor177(state)))');
const terms=c=>JSON.parse(run(c,`JSON.stringify(state.foreign.find(t=>t.id===target).manager)`));
const load=(source,raw)=>{const c=createEngineContext(source);c.raw=raw;c.target=target;run(c,'state=parseCareer177(raw);configureCountry(state.country);validateSave(state)');return c;};
const fixture=pack(a),b=load(src[1],fixture);assert.deepEqual(terms(b),terms(a));assert.equal(pack(b),fixture);
const before=terms(b);run(b,`{const t=state.foreign.find(t=>t.id===target);if(masterCoachAnnualPay21(t)!==260000)throw Error("Active terms changed");}`);
// Advance only the isolated annual staff processor to the contract's expiry.
// This is not a full season, and the synthetic career is not published.
for(const c of [b])run(c,`{const t=state.foreign.find(t=>t.id===target);state.season=t.manager.until26;state.foreign=[t];state.teams=state.teams.filter(x=>x.id===0);rng=()=>.99;masterCoachSeason21(state);}`);
const renewed=terms(b);assert.equal(renewed.masterStaffId21,before.masterStaffId21);assert.equal(renewed.until26,before.until26+2);assert.ok(renewed.masterWage21<before.masterWage21);assert.equal(renewed.masterWage21,run(b,'masterCoachNewWage20B(state.foreign[0],state.foreign[0].manager)'));
// Store a renewed contract in a full valid fixture to test backward compatibility.
const full=load(src[1],fixture);full.newWage=renewed.masterWage21;run(full,`{const t=state.foreign.find(t=>t.id===target);t.manager.masterWage21=newWage;validateSave(state);}`);
const post=pack(full),back=load(src[0],post);assert.deepEqual(terms(back),terms(full));assert.equal(pack(back),post);
const result={baselineSha256:hash(src[0]),candidateSha256:hash(src[1]),country:'CAN',seed:42,target,beforeWeekly:before.masterWage21,renewalWeekly:renewed.masterWage21,activeTermsPreserved:true,renewalIdentityPreserved:true,exactCrossReadBothDirections:true,scope:'synthetic full-career codec round trips plus isolated renewal; no historical migration suite or full season'};
console.log(JSON.stringify(result,null,2));if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(result,null,2)+'\n');
