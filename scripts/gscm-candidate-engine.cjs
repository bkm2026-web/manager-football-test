'use strict';
// Test-only loader: inject exactly two opening allocation hooks into an isolated
// instance of the ACTUAL current engine. Never expose candidate saves to slots,
// Google Drive, a normal runtime or an earlier release. No file writes.
const fs=require('node:fs'),path=require('node:path');
const {buildModel}=require('./gscm-v1.cjs');
const names=['r23-match','r23-catalog','r24-calendar','r24-club','r24-finance','r24-squad','r24-market','r24-competition','r23-career'];
function loadEngines(root=path.resolve(__dirname,'..'),options={}){
 const source=Object.fromEntries(names.map(n=>[n,fs.readFileSync(path.join(root,'js',n+'.js'),'utf8')]));
 return fromSources(source,options);
}
function fromSources(source,{extension}={}){
 const exact=(s,a,b)=>{if(!s.includes(a)||s.indexOf(a)!==s.lastIndexOf(a))throw Error('gscmHookDrift: '+a.slice(0,90));return s.replace(a,b);};
 function instance(candidate,transform,ECON){
  const cache=new Map();let model;
  function load(n){
   if(cache.has(n))return cache.get(n).exports;
   if(!Object.hasOwn(source,n)||!names.includes(n))throw Error('gscmModule '+n);
   const m={exports:{}};cache.set(n,m);let code=source[n];if(transform)code=transform(n,code);
   if(candidate&&n==='r23-career')code=exact(code,
    'function openingBudget(s){return s.journey?s.journey.budget:Math.max(20000,allocation(s.tier));}',
    'function openingBudget(s){if(s.basicEdition===1&&!s.journey)return GSCM.founder(s.country).capital;return s.journey?s.journey.budget:Math.max(20000,allocation(s.tier));}');
   if(candidate&&n==='r24-market'){
    const legacy='function aiFunds(s){return Object.fromEntries(domesticCatalog(s).map(t=>[t.id,{opening:allocation(t),annualGrant:annualGrant(t,s),balance:allocation(t)}]));}';
    if(code.includes(legacy))code=exact(code,legacy,
     'function aiFunds(s){return Object.fromEntries(domesticCatalog(s).map(t=>{const opening=s.basicEdition===1?GSCM.existing(s.country,t.id).capital:allocation(t);return [t.id,{opening,annualGrant:annualGrant(t,s),balance:opening}];}));}');
    else code=exact(code,
     'function openingAllocation(t,s){return s.globalCapitalVersion===1?globalOpeningCapital(s.country,t.id,s):allocation(t);}',
     'function openingAllocation(t,s){return s.basicEdition===1?GSCM.existing(s.country,t.id).capital:allocation(t);}');
   }
   new Function('module','exports','require','GSCM','ECON',code)(m,m.exports,p=>load(p.replace(/^\.\//,'').replace(/\.js$/,'')),model,ECON);
   return m.exports;
  }
  const Catalog=load('r23-catalog'),F=load('r24-finance'),Q=load('r24-squad');
  model=buildModel(Catalog,F,Q);
  return {C:load('r23-career'),M:load('r23-match'),Catalog,F,Q,model};
 }
 const baseline=instance(false),candidate=instance(true);if(!extension)return {baseline,candidate};
 const {transform,policy}=extension(baseline);
 // Once the calibrated recurring policy is in the real engine, the same
 // test harness drives that exact runtime, not a second production engine.
 if(source['r23-career'].includes('globalEconomyVersion===1')){
  const actual=instance(false),activate=s=>({...s,globalEconomyVersion:1});
  const C=Object.freeze({...actual.C,createCurrent:opts=>actual.C.createCurrent({...opts,globalCapitalVersion:1,globalEconomyVersion:1})});
  const F=Object.freeze({...actual.F,leagueTerms:(tier,clubs,upkeep=0,s)=>actual.F.leagueTerms(tier,clubs,upkeep,s?.country?activate(s):s)});
  return {baseline,candidate,ecosystem:{...actual,C,F},policy};
 }
 return {baseline,candidate,ecosystem:instance(true,transform,policy),policy};
}
module.exports={loadEngines,fromSources};
