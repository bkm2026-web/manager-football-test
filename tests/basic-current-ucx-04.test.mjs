import test from 'node:test';
import C from '../js/r23-career.js';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const ui=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
const between=(a,b)=>{const start=ui.indexOf(a),end=ui.indexOf(b,start+1);assert.ok(start>=0&&end>start);return ui.slice(start,end);};
const qa=new Function('C',between('function trxSortedRecords(','const trxOfferColumns=')+between('function academySortRecord(','function mountStaffSort(')+';return {trxSortedRecords,academySortRecord,staffSortRecord};')(C);
test('UCX-04 academy age, OVR and potential use separate raw values',()=>{
 const labels={balanced:'Balanced',fitness:'Fitness'};
 const make=(name,age,ovr,pot,apps,gains,focus)=>({player:{name,role:'MID',age},ovr,potential:pot,youth:{apps,gains,focus}});
 const rows=[make('A',19,50,68,2,1,'balanced'),make('B',17,39,75,1,0,'fitness'),make('C',18,60,62,7,3,'balanced')].map(v=>({data:qa.academySortRecord(v,labels)}));
 const sort=(f,d)=>qa.trxSortedRecords(rows,f,d).map(r=>r.data.name);
 assert.deepEqual(sort('age','asc'),['B','C','A']);assert.deepEqual(sort('ovr','desc'),['C','A','B']);assert.deepEqual(sort('pot','desc'),['B','A','C']);
 assert.deepEqual(sort('apps','desc'),['C','A','B']);assert.equal(rows[1].data.focus,'Fitness');
});
test('UCX-04 staff totals use actual base and specialist wage, unknown costs last',()=>{
 const rows=[qa.staffSortRecord('Coach',2,100,30),qa.staffSortRecord('Scout',0,0,0),qa.staffSortRecord('Physio',1,null,30)].map(data=>({data}));
 assert.equal(rows[0].data.cost,130);assert.equal(rows[2].data.cost,null);
 assert.deepEqual(qa.trxSortedRecords(rows,'cost','asc').map(r=>r.data.name),['Scout','Coach','Physio']);
 assert.deepEqual(qa.trxSortedRecords(rows,'cost','desc').map(r=>r.data.name),['Coach','Scout','Physio']);
});
test('UCX-04 sorting preserves youth and staff records without mutation',()=>{
 const rows=[qa.staffSortRecord('Coach',2,100,30),qa.staffSortRecord('Scout',0,0,0),qa.staffSortRecord('Physio',1,null,30)].map(data=>({data}));
 const raw=JSON.stringify(rows);
 for(const field of ['name','level','cost'])for(const direction of ['asc','desc'])assert.equal(qa.trxSortedRecords(rows,field,direction).length,3);
 assert.equal(JSON.stringify(rows),raw);
});
