// Run identical real career commands in exact old/new runtimes, comparing every serialized state.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve,join} from 'node:path';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const require=createRequire(import.meta.url),[baseline,candidate='.',fixture=join(candidate,'docs/r25-10-5-qa/fixtures/and-50-input.json')]=process.argv.slice(2);
const engines=[baseline,candidate].map(p=>require(join(resolve(p),'js/r23-career.js'))),codecs=[baseline,candidate].map(p=>require(join(resolve(p),'js/r24-save-codec.js'))),C=engines[0];
let s,commands=0,leagueMatches=0,cupMatches=0;
function equal(){assert.equal(JSON.stringify(s[0]),JSON.stringify(s[1]));}
function go(type,fields={}){s=s.map((v,i)=>engines[i].command(v,{type,...fields}));equal();commands++;}
function season(){if(!C.clubBasic(s[0]).sponsor)go('club-sponsor',{plan:'local'});while(s[0].phase!=='complete'){if(C.fixture(s[0])){go('start');go('advance',{mode:'period'});leagueMatches++;}else go('bye');go('next');}while(C.worldView(s[0]).next.length){go('cup-open',{kind:C.worldView(s[0]).next[0]});while(s[0].world.current.status!=='complete'){const phase=s[0].world.current.status;if(phase==='report'&&s[0].world.current.match)cupMatches++;go(phase==='ready'?'cup-kickoff':phase==='live'?'cup-advance':'cup-next',phase==='live'?{mode:'period'}:{});}}go('season');const raw=s.map((v,i)=>engines[i].pack(v));assert.equal(raw[0],raw[1]);const compact=raw.map((v,i)=>codecs[i].compress(v));assert.equal(compact[0],compact[1]);s=compact.map((v,i)=>engines[i].unpack(codecs[i].expand(v)));equal();console.log(JSON.stringify({season:C.seasonNumber(s[0])-1,commands,leagueMatches,cupMatches,cash:s[0].finance.balance,sha256:createHash('sha256').update(raw[0]).digest('hex')}));}
s=engines.map(E=>E.create({country:'AND',seed:42,manager:'QA',name:'FC RC',color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1,advancedDefaults:true}));equal();season();season();const raw=readFileSync(fixture,'utf8');s=engines.map(E=>E.prepareAdvanced(E.unpack(raw)));equal();season();console.log(JSON.stringify({status:'PASS',commands,leagueMatches,cupMatches,seasons:3,scope:'two fresh seasons and season 51; exact state per command and standard/compact bytes per year'}));
