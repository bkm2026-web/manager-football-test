import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const ui=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
const between=(a,b)=>{const start=ui.indexOf(a),end=ui.indexOf(b,start+1);assert.ok(start>=0&&end>start);return ui.slice(start,end);};
const qa=new Function(between('function trxSortedRecords(','const trxOfferColumns=')+between('function inboxSortRecord(','function mountInboxColumns(')+';return {trxSortedRecords,inboxSortRecord,inboxCounts};')();
const records=[
 {id:'a',data:qa.inboxSortRecord(367,'Zeta',false)},
 {id:'b',data:qa.inboxSortRecord(365,'Alpha',true)},
 {id:'c',data:qa.inboxSortRecord(367,'Beta',true)},
 {id:'d',data:qa.inboxSortRecord(null,'Other',false)}
];
test('UCX-03 messages use recorded days and preserve canonical order on ties',()=>{
 const ids=(field,direction)=>qa.trxSortedRecords(records,field,direction).map(r=>r.id);
 assert.deepEqual(ids('date','desc'),['a','c','b','d']);
 assert.deepEqual(ids('date','asc'),['b','a','c','d']);
 assert.deepEqual(ids('message','asc'),['b','c','d','a']);
 assert.deepEqual(ids('message','desc'),['a','d','c','b']);
 assert.equal(qa.inboxSortRecord('367','Text',false).date,null);
});
test('UCX-03 unread/read counts follow actual flags, including an empty inbox',()=>{
 assert.deepEqual(qa.inboxCounts(records.map(r=>r.data)),{all:4,unread:2,read:2});
 assert.deepEqual(qa.inboxCounts([]),{all:0,unread:0,read:0});
 assert.deepEqual(qa.inboxCounts([qa.inboxSortRecord(1,'X',true)]),{all:1,unread:0,read:1});
});
test('UCX-03 sorting status never mutates message read flags, dates or previews',()=>{
 const raw=JSON.stringify(records);
 assert.deepEqual(qa.trxSortedRecords(records,'status','asc').map(r=>r.id),['a','d','b','c']);
 assert.deepEqual(qa.trxSortedRecords(records,'status','desc').map(r=>r.id),['b','c','a','d']);
 assert.equal(JSON.stringify(records),raw);
});
