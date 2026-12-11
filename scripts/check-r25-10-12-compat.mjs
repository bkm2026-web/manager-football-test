// Reproduce with the exact R25.10.11 archive extracted to PREVIOUS_ROOT.
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {performance} from 'node:perf_hooks';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import Z from '../js/r24-save-codec.js';
const require=createRequire(import.meta.url),base=process.argv[2];if(!base)throw Error('Usage: node scripts/check-r25-10-12-compat.mjs PREVIOUS_ROOT');
const O=require(resolve(base,'js/r23-career.js')),OZ=require(resolve(base,'js/r24-save-codec.js'));
const opts={country:'AND',seed:42,manager:'QA',name:'MFW Migration QA',color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1,advancedDefaults:true};
const act=(C,s,type,p={})=>C.command(s,{type,...p}),round=(C,s)=>act(C,C.fixture(s)?act(C,s,'kickoff',{mode:'full'}):act(C,s,'bye'),'next');
const proof={status:'PASS',source:'exact supplied R25.10.11 archive',restores:[],migrations:[],sizes:[],benchmarks:[]};
const format=s=>JSON.parse(C.pack(s)).format,median=a=>a.sort((x,y)=>x-y)[Math.floor(a.length/2)];
function probe(country,label,s){const raw=O.pack(s),n=C.unpack(raw);assert.equal(C.pack(n),raw);assert.equal(C.pack(C.unpack(Z.expand(OZ.compress(raw)))),raw);proof.restores.push({country,label,format:format(n),standard:true,compact:true,bytes:raw.length});const u=C.prepareAdvanced(n),eligible=n.phase==='ready'&&!n.world?.current;if(eligible){assert.equal(format(u),'mf-r25.10.12');assert.throws(()=>O.unpack(C.pack(u)),/save/);const v=structuredClone(u);delete v.marketEvolution;v.rev=n.rev;assert.deepEqual(v,n);assert.equal(C.prepareAdvanced(u),u);proof.migrations.push({country,label,eligible,oldReaderRejects:true,exactOtherFields:true});}else{assert.equal(u,n);proof.migrations.push({country,label,eligible,unchanged:true});}return u;}
for(const country of ['AND','ROU']){
 let old=O.create({...opts,country}),initial=probe(country,'opening',old),s=initial;const oldRaw=O.pack(old),newRaw=C.pack(initial);const samples=[];for(let i=0;i<5;i++){const t=performance.now();C.prepareAdvanced(C.unpack(oldRaw));samples.push(performance.now()-t);}proof.benchmarks.push({country,operation:'unpack + migrate (5 samples)',medianMs:+median(samples).toFixed(2)});
 for(const o of C.market(s).offers.filter(o=>o.canBuy).slice(0,8)){const proposal={type:o.clubId?'market-buy':'market-free',id:o.player.id,out:null,mode:'expand',quote:o.quote,years:1,negotiation:{version:1,feePercent:o.clubId?85:100,wagePercent:90}};s=act(C,s,'market-propose',{proposal});}
 assert.equal(s.marketEvolution.threads.length,8);const pending=C.pack(s);assert.equal(C.pack(C.unpack(Z.expand(Z.compress(pending)))),pending);proof.sizes.push({country,old:{standard:oldRaw.length,compact:OZ.compress(oldRaw).length},newEmpty:{standard:newRaw.length,compact:Z.compress(newRaw).length},eightThreads:{standard:pending.length,compact:Z.compress(pending).length}});
 while(!O.fixture(old))old=round(O,old);let live=act(O,old,'kickoff',{mode:'live'});probe(country,'live',live);while(live.phase!=='report')live=act(O,live,'advance',{mode:'live'});probe(country,'report',live);old=act(O,live,'next');if(old.phase==='ready')probe(country,'next-ready',old);while(old.phase==='ready'&&old.round<Math.floor(old.schedule.length/2))old=round(O,old);probe(country,'midseason',old);while(old.phase!=='complete')old=round(O,old);probe(country,'league-complete',old);
}
console.log(JSON.stringify(proof,null,2));
