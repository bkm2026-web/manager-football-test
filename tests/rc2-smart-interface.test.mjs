import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createEngineContext} from '../scripts/engine-harness.mjs';
const source=fs.readFileSync(new URL('../js/engine.js',import.meta.url),'utf8');
const run=code=>{const c=createEngineContext(source);c.assert=assert;return vm.runInContext(code,c,{timeout:10000});};
test('history builds only five records, newest first; page and search preserve source',()=>run(`
 const input=Array.from({length:125},(_,i)=>({season:i+1,winner:i===12?'Șurdești':'Club '+i})),before=JSON.stringify(input);let generated=0;
 const draw=()=>smartHistoryRC2('test',input,h=>{generated++;return esc(h.winner)},h=>esc(h.season),h=>h.winner);
 let html=draw();assert.equal(generated,5);assert.match(html,/S125/);assert.doesNotMatch(html,/>S120</);assert.ok(html.includes('1 / 25'));
 pages173['smart-history-test']=1;generated=0;html=draw();assert.equal(generated,5);assert.match(html,/>S120</);assert.doesNotMatch(html,/>S125</);
 smartHistoryFiltersRC2.test={club:'surdesti'};pages173['smart-history-test']=0;html=draw();assert.match(html,/Șurdești/);assert.match(html,/>S13</);assert.doesNotMatch(html,/value="undefined"/);
 smartHistoryFiltersRC2.test={season:'10'};html=draw();assert.match(html,/>S10</);assert.doesNotMatch(html,/>S11</);assert.equal(JSON.stringify(input),before);
`));
test('history filters escape data, empty result is explicit',()=>run(`
 const rows=[{season:3,winner:'<script>'}];let html=smartHistoryRC2('cup',rows,h=>esc(h.winner),h=>esc(h.winner),h=>h.winner);assert.match(html,/&lt;script&gt;/);assert.doesNotMatch(html,/<script>/);
 smartHistoryFiltersRC2.cup={club:'not found'};html=smartHistoryRC2('cup',rows,h=>esc(h.winner),h=>esc(h.winner),h=>h.winner);assert.match(html,/Nicio înregistrare/);
`));
test('player search ignores accent and case and is separate by list',()=>run(`
 smartPlayerFiltersRC2.market='babic';assert.equal(smartPlayerFilterRC2('market',{name:'Marko Babić'}),true);assert.equal(smartPlayerFilterRC2('market',{name:'Paul Vogel'}),false);assert.equal(smartPlayerFilterRC2('contracts',{name:'Paul Vogel'}),true);assert.match(smartPlayerSearchRC2('market'),/babic/);
`));
test('coefficient reads exactly last five entries and breaks ties by recent results independent of active association',()=>run(`
 state={coef:{hist:{'România':[99,1,1,1,1,6],Anglia:[2,2,2,2,2],Germania:[1,1,1,1,6]}}};
 assert.equal(coefTotal('România'),10);assert.equal(coefTotal('Anglia'),10);assert.ok(coefCompareRC2('România','Anglia')<0);assert.ok(coefCompareRC2('Anglia','România')>0);
 const a=coefCompareRC2('România','Germania');assert.notEqual(a,0);assert.equal(a,-coefCompareRC2('Germania','România'));
 assert.equal(new Set(coefRanking()).size,coefRanking().length);
`));
test('qualifier nominal strength is identical for identical squads, independent of nationality and morale',()=>run(`
 const sq=[...['P','F','F','F','F','M','M','M','M','A','A'].map(pos=>({pos,ovr:80,fit:1,mor:1}))];
 state={squad:sq,club:{formation:'4-4-2'},teams:[{id:0,country:'România'},{id:1,country:'România',str:60,sq:sq.map(p=>({...p,fit:100,mor:100})),manager:{formation:'4-4-2'}}],foreign:[{id:100,country:'Anglia',str:99,sq:sq.map(p=>({...p})),manager:{formation:'4-4-2'}}]};
 assert.equal(qualifyingStrengthRC2(0),80);assert.equal(qualifyingStrengthRC2(1),80);assert.equal(qualifyingStrengthRC2(100),80);
 state.foreign[0].sq.forEach(p=>p.ovr=90);assert.equal(qualifyingStrengthRC2(100),90);
`));
test('European history reports recorded appearances and wins and does not invent other results',()=>run(`
 state={honours:[{season:124,eu:{CL:{final:{w:'Winner',h:'Winner',a:'Other',gh:2,ga:0},ro:[{name:'My club',me:true,stage:'l'}]}}},{season:123,eu:{CL:{final:null,ro:[{name:'My club',me:true,stage:'w'}]}}},{season:122,eu:{CL:{final:null,ro:[]}}}]};
 const before=JSON.stringify(state);const html=euroHistory('CL');assert.match(html,/Participări înregistrate ale clubului gestionat: 2 · Trofee: 1/);assert.equal(JSON.stringify(state),before);
`));
test('table rendering builds only eight sorted rows per page, with existing actions',()=>run(`
 const list=Array.from({length:25},(_,i)=>({id:i,name:'P'+String(i).padStart(2,'0'),rating:i}));tableSort176['smartfixture']={i:0,d:-1};let called=0;
 const draw=()=>table176('smartfixture',[['OVR',p=>p.rating]],list,p=>{called++;return '<td><button data-action="pcard" data-id="'+p.id+'">'+p.name+'</button></td>'});
 let html=draw();assert.equal(called,8);assert.match(html,/data-id="24"/);assert.doesNotMatch(html,/data-id="16"/);pages173['smart-table-smartfixture']=1;called=0;html=draw();assert.equal(called,8);assert.match(html,/data-id="16"/);assert.doesNotMatch(html,/data-id="24"/);
`));
test('actual Romanian new career qualifies 108 unique teams across the three cups',()=>{
 const c=createEngineContext(source);c.assert=assert;
 vm.runInContext(`startSyntheticCareer({name:'FC Test RC2',country:'România',difficulty:'accesibil',seed:2917,takeover:false});
 assert.equal(state.teams.length+state.foreign.length,2590);
 const ids=EU_KEYS.flatMap(k=>{assert.equal(state.euro.comps[k].teams.length,36);return state.euro.comps[k].teams;});assert.equal(new Set(ids).size,108);assert.equal(coefficientAudit296().length,0);
 const historyBefore=JSON.stringify(state.coef.hist);const table=coefTable();assert.match(table,/Coeficient pentru clasament/);assert.equal(JSON.stringify(state.coef.hist),historyBefore);
 const market=oldMarket173();assert.ok((market.match(/class="ovr"/g)||[]).length<=7);assert.ok(market.includes('market-list'));
 const squad=oldSquad173();assert.ok(squad.includes('Lotul'));`,c,{timeout:30000});
});
