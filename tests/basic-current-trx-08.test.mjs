import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const ui=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
const calendar=readFileSync(new URL('../js/r24-calendar.js',import.meta.url),'utf8');
const between=(a,b)=>{const start=ui.indexOf(a),end=ui.indexOf(b,start+1);assert.ok(start>=0&&end>start);return ui.slice(start,end);};
const sporting=ui.match(/^function sportingDate\(day\)\{.*\}$/m)?.[0];
assert.ok(sporting);
const days=Number(calendar.match(/\bSEASON_DAYS=(\d+)/)?.[1]);
assert.ok(Number.isSafeInteger(days)&&days>0);
const sources=[
 sporting,
 between('function trxSortedRecords(','const trxOfferColumns='),
 between('const trxOfferColumns=','function trxHeaderKey('),
 between('function trxDefaultOrder(','function trxMountHeader('),
 between('function trxDealDate(','function trxHistoryRow(')
].join('\n');
const make=(locale,marketSort='gain')=>new Function('tr','root','marketSort','playerColumnLabel',sources+';return {sportingDate,trxDealDate,trxDealDateLabel,trxSortedRecords,trxDefaultOrder};')((ro,en)=>locale==='ro'?ro:en,{MFWCalendar:{SEASON_DAYS:days}},marketSort,k=>k);
test('TRX-08 stored sporting day labels are exact across season boundaries in both languages',()=>{
 for(const lang of ['en','ro']){
  const q=make(lang),word=lang==='en'?'Day':'Ziua';
  for(const [day,expected] of [[1,'S1 · '+word+' 1'],[days,'S1 · '+word+' '+days],[days+1,'S2 · '+word+' 1'],[2*days+6,'S3 · '+word+' 6']]){
   assert.equal(q.trxDealDate({day}),day);
   assert.equal(q.trxDealDateLabel({day}),expected);
  }
  assert.equal(q.trxDealDateLabel({day:days+1,season:99,round:99}),'S2 · '+word+' 1');
 }
});
test('TRX-08 old records preserve known season and round without inventing an exact day',()=>{
 for(const lang of ['en','ro']){
  const q=make(lang),round=lang==='en'?'R':'E';
  for(const day of [undefined,null,0,-1,1.5,'366',NaN,Infinity]){
   assert.equal(q.trxDealDate({day,season:3,round:4}),null);
   assert.equal(q.trxDealDateLabel({day,season:3,round:4}),'S3 · '+round+'5');
  }
  for(const record of [{},{season:3},{round:0},{season:0,round:0},{season:3,round:-1},{season:'3',round:0}])assert.equal(q.trxDealDateLabel(record),'—');
 }
});
test('TRX-08 chronological sorting crosses seasons, keeps equal days stable, and puts unknown dates last in both directions',()=>{
 const q=make('en'),rows=[
  {id:'legacy',data:{date:null}},
  {id:'new-a',data:{date:2*days+1}},
  {id:'old',data:{date:days}},
  {id:'new-b',data:{date:2*days+1}},
  {id:'unknown',data:{}},
  {id:'middle',data:{date:days+1}}
 ];
 const before=JSON.stringify(rows);
 assert.deepEqual(q.trxSortedRecords(rows,'date','asc').map(r=>r.id),['old','middle','new-a','new-b','legacy','unknown']);
 assert.deepEqual(q.trxSortedRecords(rows,'date','desc').map(r=>r.id),['new-a','new-b','middle','old','legacy','unknown']);
 assert.equal(JSON.stringify(rows),before);
});
test('TRX-08 own and AI history start newest first without changing offer defaults',()=>{
 const q=make('en');
 assert.deepEqual(q.trxDefaultOrder('history'),{field:'date',direction:'desc'});
 assert.deepEqual(q.trxDefaultOrder('ai-history'),{field:'date',direction:'desc'});
 assert.deepEqual(q.trxDefaultOrder('offer'),{field:'gain',direction:'desc'});
 assert.deepEqual(make('en','age').trxDefaultOrder('offer'),{field:'age',direction:'asc'});
 assert.equal(q.trxDefaultOrder('sale'),null);
});
