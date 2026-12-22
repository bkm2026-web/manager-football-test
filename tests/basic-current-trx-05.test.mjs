import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import C from '../js/r23-career.js';
import K from '../js/r24-core.js';
const ui=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
const compare=new Function(ui.slice(ui.indexOf('function trxSortedRecords('),ui.indexOf('const trxOfferColumns='))+';return trxSortedRecords;')();
const make=()=>C.createCurrent({country:'ROU',manager:'QA',name:'TRX QA',seed:42,color:'#15803d'});
const market=s=>C.market(s);
const own=s=>C.user(s).players.map(p=>p.id).sort();
const purchase=(s,o)=>({type:'market-buy',mode:'expand',id:o.player.id,out:null,quote:o.quote,years:2,negotiation:{version:1,feePercent:100,wagePercent:100}});
const sale=o=>({type:'market-sell',mode:'reduce',id:null,out:o.player.id,clubId:o.clubId,quote:o.quote,negotiation:{version:1,feePercent:100,wagePercent:null}});
test('TRX-05 raw values, missing-last both directions, stable ties and locale-aware columns',()=>{
 const rows=[{id:'a',data:{age:30,fee:20000,name:'Ștefan',club:'FC 10',ovr:60,gain:2,role:'MID'}},{id:'b',data:{age:19,fee:4500,name:'Andrei',club:'FC 2',ovr:70,gain:15,role:'DEF'}},{id:'c',data:{age:19,fee:null,name:'Bogdan',club:'FC 2',ovr:40,gain:-3,role:'GK'}},{id:'d',data:{age:22,fee:0,name:'Cezar',club:'FC 1',ovr:50,gain:0,role:'FWD'}}];
 const before=JSON.stringify(rows),ids=(field,direction)=>compare(rows,field,direction,'ro').map(r=>r.id);
 assert.deepEqual(ids('age','asc'),['b','c','d','a']);assert.deepEqual(ids('age','desc'),['a','d','b','c']);
 assert.deepEqual(ids('fee','asc'),['d','b','a','c']);assert.deepEqual(ids('fee','desc'),['a','b','d','c']);
 assert.deepEqual(ids('ovr','desc'),['b','a','d','c']);assert.deepEqual(ids('gain','asc'),['c','d','a','b']);
 assert.deepEqual(ids('club','asc'),['d','b','c','a']);assert.deepEqual(ids('name','asc'),['b','c','d','a']);
 assert.deepEqual(ids('role','asc'),['b','d','c','a']);assert.equal(JSON.stringify(rows),before);
});
test('TRX-05 direct buy and sell are identical to one-round agreed transactions with one revision',()=>{
 const s=make(),v=market(s),o=v.offers.find(x=>x.clubId&&x.canBuy&&x.cost<=v.budget&&x.player.role==='MID'),p=purchase(s,o);
 const before=JSON.stringify(s),a=C.commandCurrent(s,{type:'market-accept',proposal:p});
 const proposed=C.commandCurrent(s,{type:'market-propose',proposal:p}),agreed=market(proposed).evolution.threads[0];
 assert.ok(agreed.agreed);
 const b=C.commandCurrent(proposed,{type:'market-confirm',threadId:agreed.id});
 assert.deepEqual({...a,rev:b.rev},b);assert.equal(a.rev,s.rev+1);assert.equal(JSON.stringify(s),before);
 assert.equal(C.finance(a).balance,C.finance(s).balance-o.cost);
 assert.ok(own(a).includes(o.player.id));assert.equal(market(a).deals[0].evolution.rounds,1);
 assert.equal(market(a).evolution.threads.length,0);assert.deepEqual(C.unpack(C.pack(a)),a);
 assert.throws(()=>C.commandCurrent(a,{type:'market-accept',proposal:p}));
 const bid=market(a).sales.find(x=>x.canReduce),q=sale(bid),sold=C.commandCurrent(a,{type:'market-accept',proposal:q});
 assert.equal(sold.rev,a.rev+1);assert.ok(!own(sold).includes(bid.player.id));assert.equal(C.finance(sold).balance,C.finance(a).balance+bid.price);
 assert.equal(market(sold).deals[0].evolution.rounds,1);assert.equal(K.commandDomain('market-accept'),'market');
});
test('TRX-05 quick offer rejects altered terms, invalid quotes and roster floor, without mutation',()=>{
 const s=make(),v=market(s),o=v.offers.find(x=>x.clubId&&x.canBuy&&x.cost<=v.budget),p=purchase(s,o),raw=JSON.stringify(s);
 for(const q of [{...p,years:1},{...p,quote:'bad'},{...p,negotiation:{...p.negotiation,feePercent:85}},{...sale(v.sales[0]),quote:'bad'}]){
  assert.throws(()=>C.commandCurrent(s,{type:'market-accept',proposal:q}));assert.equal(JSON.stringify(s),raw);
 }
 const free=v.offers.find(x=>!x.clubId&&x.canBuy),sign={...purchase(s,free),type:'market-free'};
 const a=C.commandCurrent(s,{type:'market-accept',proposal:sign});
 assert.equal(C.finance(a).balance,C.finance(s).balance);assert.ok(own(a).includes(free.player.id));
 assert.equal(market(a).deals[0].kind,'free');
});
