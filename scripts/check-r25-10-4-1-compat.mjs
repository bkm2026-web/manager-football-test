// Actual previous-release runtime, extracted from the R25.10.4 archive.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve,join} from 'node:path';
import C from '../js/r23-career.js';
import Z from '../js/r24-save-codec.js';
const require=createRequire(import.meta.url),base=resolve(process.argv[2]),O=require(join(base,'js/r23-career.js'));
let s=O.create({country:'ROU',manager:'QA',name:'FC Unity Legacy',seed:42,color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1,advancedDefaults:true});let commands=0;
let n=C.unpack(O.pack(s));const step=(type,p={})=>{const action={type,...p};s=O.command(s,action);n=C.command(n,action);assert.equal(C.pack(n),O.pack(s));commands++;};
while(O.calendarClock(s).day<65){if(O.fixture(s)){step('start');step('advance',{mode:'period'});}else step('bye');step('next');}
while(!O.fixture(s)){step('bye');step('next');}step('kickoff');assert.equal(C.prepareAdvanced(n),n);while(s.phase!=='report'){step('advance',{mode:'period'});assert.equal(C.prepareAdvanced(n),n);}step('next');const legacy=O.pack(s),updated=C.prepareAdvanced(n);assert.equal(C.pack(n),legacy);assert.deepEqual(updated.marketBasic.aiFunds,n.marketBasic.aiFunds);assert.deepEqual(updated.marketBasic.aiAccounts.months,n.marketBasic.aiAccounts.months);assert.deepEqual(updated.marketBasic.aiAccounts.contracts,n.marketBasic.aiAccounts.contracts);assert.deepEqual(updated.finance,n.finance);assert.deepEqual(updated.results,n.results);assert.equal(updated.rev,n.rev+1);assert.throws(()=>O.unpack(C.pack(updated)),/save/);assert.equal(C.pack(C.unpack(Z.expand(Z.compress(C.pack(updated))))),C.pack(updated));console.log(JSON.stringify({status:'PASS',base:'R25.10.4 exact archive runtime',identicalCommands:commands,oldMonths:n.marketBasic.aiAccounts.months.length,marker:updated.marketBasic.aiAccounts.unifiedFromDay,oldReaderRejectsNew:true,roundTrip:true}));
