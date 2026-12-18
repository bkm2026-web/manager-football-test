import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import C from '../js/r23-career.js';
import T from '../js/r24-market.js';
import Z from '../js/r24-save-codec.js';

const make=()=>C.createCurrent({country:'ROU',manager:'QA',name:'Campus QA',seed:42,color:'#15803d',globalCapitalVersion:1,globalEconomyVersion:1,inauguralWorldVersion:1,nationalBlockVersion:5});
const go=C.commandCurrent, step=s=>go(s,C.simulationStep(s).action);
const policy=(enabled,listReserves)=>({type:'management-delegate',task:'transfers',enabled,...(listReserves===undefined?{}:{listReserves})});
const auto=policy(true,true),manual=policy(false),assisted=policy(true);
const reload=s=>C.unpack(Z.expand(Z.compress(C.pack(s))));
const listed=()=>{
 let s=make();
 for(const task of ['lineup','training','contracts','transfers','academy'])
  s=go(s,task==='transfers'?auto:{type:'management-delegate',task,...(task==='contracts'?{mode:'auto'}:{enabled:true})});
 for(let i=0;i<34&&!s.marketBasic.assistantListing;i++)s=step(s);
 assert.equal(s.round,13);
 assert.ok(s.marketBasic.assistantListing);
 return reload(s);
};
let cached;
const fixture=()=>structuredClone(cached??=listed());

test('MGMT11 assisted saves stay assisted and only explicit automatic policy permits reserve listing',()=>{
 const s=go(make(),assisted);
 const raw=C.pack(s);
 assert.ok(!C.unpack(raw).managementBasic.autoListing);
 assert.equal(C.unchangedSelection(s,auto),false);
 assert.equal(C.unchangedSelection(go(s,auto),assisted),false);
 assert.throws(()=>go(s,policy(false,true)));
 assert.throws(()=>go(s,policy(true,1)));
 const n=go(s,auto);
 assert.ok(n.managementBasic.autoListing);
 assert.equal(n.marketBasic.assistantListing,undefined);
 assert.ok(!C.pack(go(n,assisted)).includes('60-listing1'));
 assert.equal(C.pack(s),raw);
});
test('MGMT11 lists then settles the highest eligible bid on the following round with one sale per window',()=>{
 const s=fixture(),id=s.marketBasic.assistantListing;
 assert.ok(T.saleListed(s,id)&&!s.lineup.includes(id));
 assert.ok(C.user(s).players.find(p=>p.id===id).age>22);
 const noAuto=go(s,manual),comparison=step(step(noAuto));
 const bids=C.market(go(comparison,{type:'market-list-sale',id,listed:true})).sales.find(o=>o.player.id===id);
 const sold=reload(step(step(s))),d=sold.marketBasic.deals.at(-1);
 assert.ok(d.delegated&&d.kind==='sale'&&d.out.id===id);
 assert.equal(d.amount,Math.max(...bids.competitors.map(o=>o.price)));
 assert.equal(d.amount,sold.finance.balance-comparison.finance.balance);
 assert.ok(T.rosterOk(C.user(sold).players)&&C.user(sold).players.length>=20);
 assert.ok(!T.saleListed(sold,id)&&!sold.marketBasic.assistantListing);
 assert.equal(step(step(sold)).marketBasic.deals.length,sold.marketBasic.deals.length);
});
test('MGMT11 withdrawing prevents relisting across reload and policy switches until window closes',()=>{
 const s=fixture(),id=s.marketBasic.assistantListing;
 let n=reload(go(s,{type:'market-list-sale',id,listed:false}));
 n=go(reload(go(n,manual)),auto);
 assert.ok(n.marketBasic.saleVeto.includes(id));
 for(let k=0;k<14&&n.marketBasic.saleVeto;k++){
  assert.ok(!T.saleListed(n,id));
  n=step(n);
 }
 assert.equal(n.marketBasic.saleVeto,undefined);
 assert.ok(C.user(n).players.some(p=>p.id===id));
});
test('MGMT11 protects new captain and preserves manual listings when disabling automation',()=>{
 const s=fixture(),id=s.marketBasic.assistantListing;
 const cap=go(s,{type:'management-captain',id});
 assert.notEqual(C.transferPlan(cap)?.out,id);
 const after=step(step(cap));
 assert.ok(!T.saleListed(after,id)&&C.user(after).players.some(p=>p.id===id));
 const other=s.lineup[0];
 const off=go(go(s,{type:'market-list-sale',id:other,listed:true}),assisted);
 assert.deepEqual(off.marketBasic.saleList,[other]);
 assert.equal(off.marketBasic.assistantListing,undefined);
 for(const x of [{assistantListing:other},{saleVeto:[id]},{saleVeto:['unknown']}]){
  const n=structuredClone(s);Object.assign(n.marketBasic,x);assert.throws(()=>C.validate(n));
 }
});
test('MGMT11 RO and EN expose exactly three transfer policy settings and show who listed a player',()=>{
 const ui=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
 const body=ui.slice(ui.indexOf('function transferControl('),ui.indexOf('function managerTools('))+ui.slice(ui.indexOf('function trxListingAction('),ui.indexOf('function trxQuickAccept('));
 const render=new Function('tr','q','s','p',`
 const esc=String,notice=String,button=()=>'';${body}
 return transferControl(q,'')+trxListingAction(s,{saleListable:[p.id]},{listed:true,player:p});
 `);
 const s=fixture(),p={id:s.marketBasic.assistantListing};
 for(const lang of [0,1]){
  const h=render((...x)=>x[lang],s.managementBasic,s,p);
  assert.equal((h.match(/<option /g)||[]).length,3);
  assert.ok(h.includes('value="auto" selected')&&h.includes(['Listat de asistent','Listed by assistant'][lang]));
 }
});
