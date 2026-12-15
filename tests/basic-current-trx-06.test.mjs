import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const ui=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
const source=ui.slice(ui.indexOf('function trxSortedRecords('),ui.indexOf('function trxHeaderKey('));
const qa=new Function('tr','playerColumnLabel',source+';return {trxSortedRecords,trxOfferOrder,trxOfferOrderValue,trxOfferSortOptions};')((ro,en)=>en,f=>f);
test('TRX-06 header and native picker share all 14 exact order values',()=>{
 const fields=['name','role','age','ovr','gain','fee','club'];
 for(const field of fields)for(const direction of ['asc','desc']){
  const order={field,direction},value=qa.trxOfferOrderValue(order);
  assert.deepEqual(qa.trxOfferOrder(value),order);
 }
 const opts=qa.trxOfferSortOptions();assert.equal(opts.length,14);
 assert.equal(new Set(opts.map(o=>o[0])).size,14);
 assert.equal(qa.trxOfferOrder('unknown'),null);
 assert.equal(qa.trxOfferOrder('constructor'),null);
 assert.deepEqual(qa.trxOfferOrder('quality'),{field:'ovr',direction:'desc'});
});
test('TRX-06 buyer sorting ignores listed prefix and missing buyers remain last',()=>{
 const rows=[{id:'a',data:{club:'Listed · FC 10',sortClub:'FC 10'}},{id:'b',data:{club:'No bid',sortClub:null}},{id:'c',data:{club:'FC 2',sortClub:'FC 2'}},{id:'d',data:{club:'FC 1'}}];
 assert.deepEqual(qa.trxSortedRecords(rows,'club','asc').map(x=>x.id),['d','c','a','b']);
 assert.deepEqual(qa.trxSortedRecords(rows,'club','desc').map(x=>x.id),['a','c','d','b']);
});
