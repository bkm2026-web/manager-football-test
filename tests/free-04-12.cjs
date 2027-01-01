const assert=require('node:assert/strict'),C=require('../js/r23-career'),L=require('../js/r24-local-session');
const db=new Map(),storage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)};
const slot=()=>L.forCurrentSlot(storage,1);
const store=slot();
const initial=C.createCurrent({country:'ROU',manager:'Test',name:'Test Club',color:'#114433',seed:42,inauguralWorldVersion:1,nationalBlockVersion:5,globalCapitalVersion:1,globalEconomyVersion:1});
let v=store.commit(null,initial);
function apply(type,payload={}){v=store.apply(v.raw,{type,...payload});return v.state}
const s=apply('management-read-all');
assert.equal(C.management(s).unread,0);
const jobs=()=>C.managerJobs(v.state);
const ui=require('node:fs').readFileSync(__dirname+'/../js/r23-manager-ui.js','utf8');
const render=Function('C','tr','button','esc','notice','navIcon','euro','crest',ui.slice(ui.indexOf('function homeTileContent'),ui.indexOf('let abroadOffers'))+';return clubHome');
for(const abroad of [false,true]){
 db.clear();v=slot().commit(null,s);
 const offer=jobs().offers.find(o=>!!o.country===abroad);
 apply('manager-sign',{club:offer.id});
 for(const en of [false,true]){
  const home=render(C,(ro,eng)=>en?eng:ro,a=>a,String,String,String,String,String);
  const check=()=>{
   const state=v.state,html=home(state),market=C.managerMarket(state,true);
   assert.equal(market.direct.length,0);
   assert.equal(html.match(/data-mfw-home-tile=/g).length,9);
   assert.ok(html.includes('data-home-club="'+offer.id+'"'));
   assert.ok(html.includes(offer.name));
   assert.ok(html.includes('job-open')&&html.includes('office-open')&&html.includes('job-live-start'));
   assert.ok(home(state,'finance').includes(String(market.balance)));
   assert.ok(home(state,'league').includes(offer.name));
   assert.ok(home(state,'inbox').includes(offer.name));
   assert.doesNotMatch(html,/data-r23-tab=|data-r24121-context=|NaN|undefined/);
  };
  check();
  if(!en){
   const o=C.managerMarket(v.state).direct.find(o=>!o.buy);
   apply('manager-trade',{club:offer.id,other:o.other,player:o.player.id,fee:o.fee,buy:false,direct:true});
   v=slot().read();check();
   assert.ok(home(v.state,'inbox').includes(o.player.name));
  }
 }
 apply('manager-resign');apply('manager-return');
 assert.equal(jobs().current.club,C.USER);
}
console.log('FREE-04.12: 9 tiles, active league, transfers, finance, inbox and reload OK');
