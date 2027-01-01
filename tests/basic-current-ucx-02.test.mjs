import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const ui=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
const between=(a,b)=>{const start=ui.indexOf(a),end=ui.indexOf(b,start+1);assert.ok(start>=0&&end>start);return ui.slice(start,end);};
const qa=new Function(between('function trxSortedRecords(','const trxOfferColumns=')+between('function competitionSortRecord(','function competitionStandings(')+';return {trxSortedRecords,competitionSortRecord};')();
const fixture=[
 {id:'a',name:'Zeta',p:5,w:4,d:0,l:1,gf:10,ga:5,pts:12,zone:'up'},
 {id:'b',name:'Aris',p:5,w:3,d:1,l:1,gf:6,ga:2,pts:10,zone:'qualify'},
 {id:'c',name:'Beta',p:5,w:3,d:1,l:1,gf:4,ga:2,pts:10,zone:''},
 {id:'d',name:'Dynamo',p:5,w:0,d:1,l:4,gf:1,ga:12,pts:1,zone:'down'}
];
const rows=fixture.map((t,i)=>({id:t.id,zone:t.zone,data:qa.competitionSortRecord(t,i+1)}));
test('UCX-02 standings sort raw numbers and names, stable canonical order on ties',()=>{
 const ids=(field,direction)=>qa.trxSortedRecords(rows,field,direction).map(r=>r.id);
 assert.deepEqual(ids('name','asc'),['b','c','d','a']);
 assert.deepEqual(ids('name','desc'),['a','d','c','b']);
 assert.deepEqual(ids('pts','desc'),['a','b','c','d']);
 assert.deepEqual(ids('pts','asc'),['d','b','c','a']);
 assert.deepEqual(ids('gd','asc'),['d','c','b','a']);
 assert.deepEqual(ids('gf','desc'),['a','b','c','d']);
});
test('UCX-02 rank, points, and qualification zones stay attached to original clubs',()=>{
 const raw=JSON.stringify(rows),actual=Object.fromEntries(rows.map(r=>[r.id,[r.data.rank,r.data.pts,r.zone]]));
 for(const field of ['rank','name','p','w','d','l','gf','ga','gd','pts'])for(const dir of ['asc','desc']){
  const ordered=qa.trxSortedRecords(rows,field,dir);
  for(const r of ordered)assert.deepEqual([r.data.rank,r.data.pts,r.zone],actual[r.id]);
  assert.equal(ordered.length,rows.length);
 }
 assert.equal(JSON.stringify(rows),raw);
});
test('UCX-02 pre-season rank and unavailable goal data are not invented',()=>{
 const a=qa.competitionSortRecord({name:'First',p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0}),b=qa.competitionSortRecord({name:'Unknown'});
 assert.equal(a.rank,null);assert.equal(a.gd,0);assert.equal(b.gd,null);
 const r=[{id:'a',data:a},{id:'b',data:b}];
 for(const dir of ['asc','desc'])assert.deepEqual(qa.trxSortedRecords(r,'rank',dir).map(x=>x.id),['a','b']);
 assert.deepEqual(qa.trxSortedRecords(r,'gd','desc').map(x=>x.id),['a','b']);
});
