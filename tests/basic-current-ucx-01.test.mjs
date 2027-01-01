import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const ui=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
const source=ui.slice(ui.indexOf('function ax06LedgerRecords('),ui.indexOf('function cx3FinanceLedger('));
const qa=new Function(source+';return {ax06LedgerRecords,ax06LedgerPage};')();
const fixture={openingCash:500,entries:[
 {id:'a',day:2,kind:'ticket',amount:120},
 {id:'b',day:2,kind:'wage',amount:-80},
 {id:'c',day:28,kind:'support',amount:300},
 {id:'d',day:367,kind:'ticket',amount:90},
 {id:'e',day:368,kind:'wage',amount:-40},
 {id:'f',day:369,kind:'ticket',amount:110}
]};
test('UCX-01 full selected ledger sorted before pagination, not within the page',()=>{
 const r=qa.ax06LedgerRecords(fixture);
 const first=qa.ax06LedgerPage(r,'all','all',0,2,{field:'amount',direction:'asc'});
 const second=qa.ax06LedgerPage(r,'all','all',1,2,{field:'amount',direction:'asc'});
 const third=qa.ax06LedgerPage(r,'all','all',2,2,{field:'amount',direction:'asc'});
 assert.deepEqual([...first.rows,...second.rows,...third.rows].map(x=>x.id),['b','e','d','f','a','c']);
 assert.equal(first.pages,3);
 assert.deepEqual(qa.ax06LedgerPage(r,'all','all',0,3,{field:'date',direction:'desc'}).rows.map(x=>x.id),['f','e','d']);
 assert.deepEqual(qa.ax06LedgerPage(r,'all','all',0,3,{field:'date',direction:'asc'}).rows.map(x=>x.id),['b','a','c']);
});
test('UCX-01 historical balance and period totals remain unchanged under all sort orders',()=>{
 const r=qa.ax06LedgerRecords(fixture),raw=JSON.stringify(r),base=qa.ax06LedgerPage(r,'all','all',0,12);
 const balances=Object.fromEntries(r.map(x=>[x.id,x.balance]));
 for(const field of ['date','amount','balance','kind'])for(const direction of ['asc','desc']){
  const v=qa.ax06LedgerPage(r,'all','all',0,12,{field,direction});
  assert.equal(v.income,base.income);assert.equal(v.expense,base.expense);assert.equal(v.net,base.net);
  assert.equal(v.rows.length,r.length);
  assert.ok(v.rows.every(x=>x.balance===balances[x.id]));
 }
 assert.equal(JSON.stringify(r),raw);
 assert.deepEqual(base.rows.map(x=>x.id),['f','e','d','c','b','a']);
});
test('UCX-01 actual filters and displayed translated transaction names remain authoritative',()=>{
 const r=qa.ax06LedgerRecords(fixture);
 const v=qa.ax06LedgerPage(r,'2','income',0,12,{field:'amount',direction:'desc'});
 assert.deepEqual(v.rows.map(x=>x.id),['f','d']);assert.equal(v.total,3);assert.equal(v.count,2);assert.equal(v.income,200);assert.equal(v.expense,40);
 const label=e=>({ticket:'Bilete',wage:'Salarii',support:'Distribuție'})[e.kind];
 assert.deepEqual(qa.ax06LedgerPage(r,'all','all',0,12,{field:'kind',direction:'asc'},'ro',label).rows.map(x=>x.id),['f','d','a','c','e','b']);
 assert.equal(qa.ax06LedgerPage(r,'99','all',7,12,{field:'date',direction:'asc'}).rows.length,0);
});
