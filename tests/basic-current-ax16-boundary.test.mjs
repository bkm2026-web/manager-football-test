import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import C from '../js/r23-career.js';
import K from '../js/r24-core.js';
import L from '../js/r24-local-session.js';
import S from '../js/r23-slots.js';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const archiveKey='mf.entitlements.demo.v1';
const archived=JSON.stringify({schema:1,mode:'demo',edition:'complete',products:['editor','kits','badges','stadiums']});
function storage(initial=[]){
 const m=new Map(initial);let writes=0;
 return {m,getItem:k=>m.get(k)??null,setItem:(k,v)=>{writes++;m.set(k,v);},removeItem:k=>{writes++;m.delete(k);},writes:()=>writes};
}
function loadCatalog(mode){
 const localStorage=storage([[archiveKey,archived]]);
 const sandbox=vm.createContext({localStorage,document:{querySelector:()=>mode?{content:mode}:null}});
 vm.runInContext(read('js/mf-challenges.js'),sandbox);
 vm.runInContext(read('js/mf-store.js'),sandbox);
 return {api:sandbox.MFStudio,localStorage};
}
test('AX16: catalog-only blocks previous demo grants without deleting archive',()=>{
 const {api,localStorage}=loadCatalog('catalog');
 assert.equal(api.catalogOnly,true);assert.equal(api.hasAdvanced(),false);assert.equal(api.hasEditor(),false);assert.equal(api.hasPro(),false);
 for(const id of ['editor','kits','badges','stadiums','identity','road','capital0'])assert.equal(api.hasProduct(id),false);
 const q=api.entitlementSnapshot();assert.equal(q.mode,'catalog');assert.equal(q.edition,'free');assert.equal(q.products.length,0);assert.equal(q.paymentEnabled,false);
 assert.equal(JSON.stringify(api.snapshotDemo()),archived);
 for(const fn of [()=>api.grant('kits'),()=>api.setDemo('complete'),()=>api.restoreDemo(archived)])assert.throws(fn,/suspendate/);
 assert.equal(localStorage.getItem(archiveKey),archived);assert.equal(localStorage.writes(),0);
 assert.equal(api.product('editor').price,13999);
 for(const id of ['kits','badges','stadiums'])assert.equal(api.product(id).price,499);
});
test('AX16: historical demo harness remains separate; both shipped HTML entries stay catalog-only',()=>{
 const {api}=loadCatalog(null);
 assert.equal(api.catalogOnly,false);assert.equal(api.hasEditor(),true);assert.equal(api.hasAdvanced(),true);assert.equal(api.entitlementSnapshot().paymentEnabled,false);
 for(const p of ['index.html','start.html'])assert.match(read(p),/<meta name="mf-store-mode" content="catalog">/);
 const legacy=read('js/world-editor.js');
 assert.match(legacy,/function allowed\(scope='editor'\)\{if\(MFStudio\.catalogOnly\)throw/);
 assert.match(legacy,/if\(MFStudio\.catalogOnly\)\{globalThis\.mfOpenStore/);
 const engine=read('js/engine.js');
 assert.match(engine,/if\(n<=3\|\|!creating\)return true;/); // Existing historical slots remain readable.
 assert.match(read('js/cloud-save.js'),/get\('recovery'\)!=='1'\)return/);
});
test('AX16: current-career command boundary rejects Store, editor and cross-world intents without touching any slot',()=>{
 const mem=storage(),one=L.forCurrentSlot(mem,1),two=L.forCurrentSlot(mem,2);
 const make=()=>C.createCurrent({country:'AND',manager:'QA',name:'Boundary QA',seed:3434,color:'#15803d'});
 const a=one.commit(null,make()),b=two.commit(null,make()),before=mem.writes();
 for(const type of ['store-grant','editor-finance','editor-player','capital-purchase','multiplayer-join'])assert.throws(()=>K.intent(one.worldId,a.state.rev,'blocked:'+type,{type}),/command/);
 const q=C.management(a.state),action={type:'management-delegate',task:'training',enabled:!q.autoTraining};
 const i=K.intent(one.worldId,a.state.rev,'ax16:one',action),other=K.intent(two.worldId,a.state.rev,'ax16:other',action);
 assert.throws(()=>one.submit(a.raw,other),/scope/);
 assert.throws(()=>K.executeCurrent(a.state,i,K.legacyAuthority(one.worldId).publicContext()),/authority/);
 assert.throws(()=>K.executeCurrent(a.state,{...i,expectedRevision:a.state.rev+1},one.context),/conflict/);
 assert.throws(()=>K.query(a.state,{worldId:one.worldId,view:'squad'},K.legacyAuthority(one.worldId).publicContext()),/authority/);
 assert.equal(mem.writes(),before);assert.equal(mem.getItem(S.key(1)),a.raw);assert.equal(mem.getItem(S.key(2)),b.raw);
 const expected=C.pack(C.commandCurrent(a.state,action)),result=one.submit(a.raw,i);
 assert.equal(S.portable(result.raw),expected);assert.equal(mem.getItem(S.key(2)),b.raw);
 const count=mem.writes(),again=one.submit(a.raw,i);assert.equal(again.replayed,true);assert.equal(again.raw,result.raw);assert.equal(mem.writes(),count);
 assert.throws(()=>one.submit(result.raw,{...i,payload:{...i.payload,enabled:!action.enabled}}),/command/);
 assert.equal(mem.getItem(S.key(1)),result.raw);assert.equal(mem.getItem(S.key(2)),b.raw);
});
