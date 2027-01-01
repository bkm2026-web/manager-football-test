import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const src=readFileSync(new URL('../js/club-hq.js',import.meta.url),'utf8');
function load(value,fail=false){
  const win={};const c={window:win,document:{documentElement:{classList:{add(){}}}},render(){},infoRoute:(tab,section)=>({tab,section}),localStorage:{getItem(){if(fail)throw Error('blocked');return value;}}};
  runInNewContext(src,c);return win.mfClubHQ;
}
const plain=x=>JSON.parse(JSON.stringify(x));
const api=load(null);
test('safe defaults for missing, corrupt and unavailable storage',()=>{
 for(const a of [api,load('{'),load('[]'),load(null,true)])assert.deepEqual(plain(a.favorites()),plain(api.defaults()));
 assert.equal(api.defaults().length,5);
});
test('preferences deduplicate and ignore unknown routes',()=>assert.deepEqual(plain(load('["club/staff","club/staff","unknown","lot/home"]').favorites()),['club/staff','lot/home']));
test('limits favorites to five valid entries',()=>assert.equal(api.normalize([...api.defaults(),'club/staff','meci/tactica']).length,5));
test('allows one favorite and rejects an empty selection',()=>{assert.deepEqual(plain(api.normalize(['club/staff'])),['club/staff']);assert.equal(api.normalize([]).length,5);});
test('order changes only adjacent items, with no mutation',()=>{
 const a=['meci/home','lot/home','club/staff'];assert.deepEqual(plain(api.move(a,'club/staff',-1)),['meci/home','club/staff','lot/home']);assert.deepEqual(a,['meci/home','lot/home','club/staff']);assert.deepEqual(plain(api.move(a,'meci/home',-1)),a);assert.deepEqual(plain(api.move(a,'club/staff',2)),a);
});
test('read-only priority calculation uses actual budget, contracts, squad and sponsor',()=>{
 const s={club:{budget:-1,sponsor:null},squad:[{cy:1,inj:1},{cy:2,ban:1},{cy:1,loanIn:true}],offers:[{}],youth:[{age:17}],press:{}};const before=JSON.stringify(s);const p=api.priorities(s);assert.equal(p[0].title,'Buget negativ');assert.ok(p.some(x=>x.title==='Alege sponsorul sezonului'));assert.ok(p.some(x=>x.title==='1 contract expiră în vară'));assert.ok(p.some(x=>x.title==='Jucători indisponibili'));assert.ok(p.some(x=>x.title==='1 ofertă de transfer'));assert.equal(JSON.stringify(s),before);
});
test('financial constraint and seasonal priority handling',()=>{const s={club:{budget:100,sponsor:true},seasonOver:true,squad:[]};assert.equal(api.priorities(s,{blocked:true})[0].title,'Limita salarială');assert.equal(api.priorities(s).length,0);});
test('meter values stay finite and bounded',()=>{assert.equal(api.percent(-4),0);assert.equal(api.percent(120),100);assert.equal(api.percent(undefined),0);assert.equal(api.percent(72),72);});

test('UX-01: every actionable item is unique and routine tactic reminders are not repeated',()=>{
 const s={club:{budget:100,sponsor:true},squad:[{cy:1},{cy:1},{cy:1,loanIn:true},{cy:2}],offers:[{},{}],youth:[]};
 const before=JSON.stringify(s),rows=plain(api.priorities(s));
 assert.deepEqual(rows.map(x=>x.key),['contracts','offers']);assert.equal(rows[0].title,'2 contracte expiră în vară');assert.equal(rows[1].title,'2 oferte de transfer');assert.equal(JSON.stringify(s),before);
 assert.equal(api.priorities({club:{budget:100,sponsor:true},squad:[],offers:[],youth:[]}).length,0);
});
test('UX-01: pending staff decisions only when current and requiring approval, not lost behind other alerts',()=>{
 const s={stepN:4,club:{budget:-1,sponsor:null,deleg241:{modes:{tactic:'approval',buy:'auto'},pending:[{step:4,minute:null,task:'tactic'},{step:3,minute:null,task:'tactic'},{step:4,minute:null,task:'buy'},{step:4,minute:12,task:'tactic'}]}},squad:[{cy:1,inj:1}],offers:[{}],press:{},youth:[{age:17}]};
 const before=JSON.stringify(s),rows=plain(api.priorities(s,{blocked:true}));
 assert.deepEqual(rows.map(x=>x.key),['budget','sponsor','staff','press','squad','contracts','offers','academy']);assert.equal(rows[2].title,'1 propunere staff de aprobat');assert.equal(rows[2].v,'actiuni');assert.equal(JSON.stringify(s),before);
});
test('UX-01: existing lineup advice and unavailable players use one actionable row',()=>{
 const s={club:{budget:100,sponsor:true},squad:[{cy:2,inj:1},{cy:2,ban:1}]};
 const advice=[{t:'lot',v:'jucatori',level:0,title:'Verifică primul 11',reason:'10/11 titulari, 1 indisponibil.'}];const rows=plain(api.priorities(s,{},advice));
 assert.equal(rows.length,1);assert.equal(rows[0].key,'squad');assert.equal(rows[0].kind,'urgent');assert.match(rows[0].detail,/1 accidentați · 1 suspendați/);assert.match(rows[0].detail,/10\/11 titulari/);
});
