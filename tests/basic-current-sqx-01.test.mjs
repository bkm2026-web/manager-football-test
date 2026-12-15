import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const ui=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
const between=(a,b)=>{const start=ui.indexOf(a),end=ui.indexOf(b,start+1);assert.ok(start>=0&&end>start);return ui.slice(start,end);};
const source=[between('function playerRowView(','function playerColumnLabel('),between('function trxSortedRecords(','function trxMountHeader(')].join('\n');
const make=(squadSort='position',basicEdition=1,marketView='all')=>new Function('current','squadSort','marketSort','slotId','marketView','tr','playerColumnLabel',source+';return {playerRowColumns,trxSortedRecords,trxHeaderKey,trxDefaultOrder};')({state:{basicEdition}},squadSort,'gain',1,marketView,(ro,en)=>en,k=>k);
test('SQX-01 current contracts always include age and preserve legacy shape',()=>{
 assert.deepEqual(make().playerRowColumns({kind:'squad'}),['name','role','age','ovr','energy','status']);
 assert.deepEqual(make('contract').playerRowColumns({kind:'squad'}),['name','role','age','ovr','expires','wage','status']);
 assert.deepEqual(make('contract',0).playerRowColumns({kind:'squad'}),['name','role','expires','ovr','wage','status']);
});
test('SQX-01 sort state is independent of Market and separated by Squad view',()=>{
 assert.equal(make('position',1,'all').trxHeaderKey('squad'),make('position',1,'sell').trxHeaderKey('squad'));
 assert.notEqual(make('position').trxHeaderKey('squad'),make('contract').trxHeaderKey('squad'));
 assert.notEqual(make().trxHeaderKey('squad'),make().trxHeaderKey('offer'));
 assert.deepEqual(make('contract').trxDefaultOrder('squad'),{field:'expires',direction:'asc'});
 assert.deepEqual(make('quality').trxDefaultOrder('squad'),{field:'ovr',direction:'desc'});
 assert.equal(make().trxDefaultOrder('squad'),null);
});
test('SQX-01 raw numeric values sort correctly with unknown values last, no mutation',()=>{
 const rows=[{id:'a',data:{age:19,energy:100,wage:900,expires:4}},{id:'b',data:{age:30,energy:70,wage:1200,expires:2}},{id:'c',data:{age:22,energy:90,wage:null,expires:null}}];
 const raw=JSON.stringify(rows),q=make();
 for(const [field,asc,desc] of [['age',['a','c','b'],['b','c','a']],['energy',['b','c','a'],['a','c','b']],['wage',['a','b','c'],['b','a','c']],['expires',['b','a','c'],['a','b','c']]]){
  assert.deepEqual(q.trxSortedRecords(rows,field,'asc').map(x=>x.id),asc);
  assert.deepEqual(q.trxSortedRecords(rows,field,'desc').map(x=>x.id),desc);
 }
 assert.equal(JSON.stringify(rows),raw);
});
