import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {hash,loadCheckpoint,context} from './master-checkpoint.mjs';
const source=fs.readFileSync(new URL('../js/engine.js',import.meta.url),'utf8');
const p=loadCheckpoint(process.argv[2],hash(source));
const c=context(source,p.config,p.snapshot);c.assert=assert;
const result=vm.runInContext(`(()=>{
const out={fixture:'copy of active S5; synthetic capital and debt stress, direct lifecycle calls, no matches',tests:[]};
const record=(name,fn)=>{try{out.tests.push({name,status:'PASS',...fn()});}catch(e){out.tests.push({name,status:'FAIL',error:String(e.stack)});}};
state.seasonOver=false;
record('training insufficient capital rejection',()=>{state.club.budget=0;const before=JSON.stringify([state.club,state.projects,state.masterCash21]);assert.equal(beginProject('training'),false);assert.equal(JSON.stringify([state.club,state.projects,state.masterCash21]),before);return {};});
record('training funded construction and duplicate rejection',()=>{state.club.budget=5000000;delete state.masterCash21;const f=facilitySpecs(state.club).find(x=>x.key==='training'),opening=state.club.budget;assert.equal(beginProject('training'),true);assert.equal(state.club.budget,opening-f.cost);assert.equal(beginProject('training'),false);const level=state.club.trainingLvl;for(let i=1;i<f.duration;i++){progressProjects();assert.equal(state.club.trainingLvl,level);}progressProjects();assert.equal(state.club.trainingLvl,level+1);assert.equal(state.projects.some(x=>x.key==='training'),false);progressProjects();assert.equal(state.club.trainingLvl,level+1);assert.ok(masterCashValid21(state.masterCash21));return {cost:f.cost,duration:f.duration,opening,closing:state.club.budget,levelBefore:level,levelAfter:state.club.trainingLvl};});
record('debt survives low-surplus annual settlement',()=>{state.club.budget=0;state.club.debt=100000;state.club.stadiumDebt178=0;state.club.c1StadiumArrears=0;delete state.masterCash21;state.seasonOver=true;financialYearEnd();assert.equal(state.club.debt,100000);assert.equal(state.financeYears.at(-1).debt27,100000);return {debt:state.club.debt,budget:state.club.budget,season:state.season};});
record('persistent debt and training survive actual save codec',()=>{const copy=parseCareer177(JSON.stringify(packState177(state,nationFor177(state))));validateSave(copy);assert.equal(copy.club.debt,state.club.debt);assert.equal(copy.club.trainingLvl,state.club.trainingLvl);return {debt:copy.club.debt,training:copy.club.trainingLvl};});
return JSON.stringify(out);})()`,c,{timeout:120000});
console.log(result);if(JSON.parse(result).tests.some(t=>t.status==='FAIL'))process.exitCode=1;
