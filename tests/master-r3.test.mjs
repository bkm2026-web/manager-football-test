import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createEngineContext} from '../scripts/engine-harness.mjs';
const c=createEngineContext(fs.readFileSync(new URL('../js/engine.js',import.meta.url),'utf8'));c.assert=assert;
const run=s=>vm.runInContext(s,c);
test('capped receipts preview does not mutate input and allocates exact cents',()=>run(`{const f={tv:10.12,sponsor:20.33,tickets:2};const b=JSON.stringify(f);const o=masterCapPreview21(f,90,105);assert.equal(JSON.stringify(o),JSON.stringify({tv:10.12,sponsor:4.88,tickets:0}));assert.equal(JSON.stringify(f),b);}`));
test('country data rejects invalid measurements and unknown future dates',()=>run(`{const S={};masterRefreshCountry21(S,{season:1,countrySPI:{ROU:100}});assert.ok(masterCountryValid21(S.masterCountry21,1));S.masterCountry21.rows.ROU.values.SPI=-1;assert.equal(masterCountryValid21(S.masterCountry21,1),false);S.masterCountry21.rows.ROU.values.SPI=100;S.masterCountry21.rows.ROU.measuredSeason.SPI=2;assert.equal(masterCountryValid21(S.masterCountry21,1),false);}`));
test('reject duplicate season history',()=>run(`{const r={season:1,budgetCents:0,leagues:[],staff:[]};assert.ok(masterSeasonHistoryValid21({schema:1,reports:[r]},2));assert.equal(masterSeasonHistoryValid21({schema:1,reports:[r,r]},2),false);}`));
test('invalid journal rejects real receipt without changing cash or domestic allocation',()=>run(`{startSyntheticCareer({name:'Master Test',country:'România',difficulty:'accesibil',seed:2917,takeover:false});state.club.deleg241.economyMF31='balanced';state.masterProfile21='master';state.masterCash21={schema:1,count:1,events:[]};const b=state.club.budget,a=JSON.stringify(account176());assert.throws(()=>logFin('TV',{tv:100}));assert.equal(state.club.budget,b);assert.equal(JSON.stringify(account176()),a);delete state.masterCash21;logFin('TV',{tv:100});assert.ok(masterCashValid21(state.masterCash21));assert.ok(masterUserDomesticValid21(state.club.financeYear.masterDomestic21));validateSave(state);}`));

test('staff strategy changes ranking only in Master and retains essential priority',()=>run(`{state={club:{staff:{},deleg241:{economyMF31:'balanced'},masterStrategy21:'academy'},squad:[]};const legacy=governHireScore7('academie',0,2);state.masterProfile21='master';assert.equal(governHireScore7('academie',0,2),legacy+24);assert.ok(governHireScore7('medic',0,2)>governHireScore7('academie',0,2));state.masterProfile21='rc8';assert.equal(governHireScore7('academie',0,2),legacy);}`));
