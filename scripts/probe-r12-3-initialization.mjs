import fs from 'node:fs';
import vm from 'node:vm';
import {context} from './master-checkpoint.mjs';
const config={name:'Master Resume QA',country:'România',difficulty:'accesibil',seed:2917,takeover:false};
const c=context(fs.readFileSync(new URL('../js/engine.js',import.meta.url),'utf8'),config,null,60000);
console.log(vm.runInContext('JSON.stringify({budget:state.club.budget,seasonStart:state.club.seasonStart,financeYear:state.club.financeYear,finLog:state.finLog,cashJournal:state.cashJournal,masterCash21:state.masterCash21,step:state.stepN})',c));
