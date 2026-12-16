import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import C from '../js/r23-career.js';
import M from '../js/r23-match.js';
const ui=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
const src=ui.slice(ui.indexOf('function cpxSquadAnalysis('),ui.indexOf('// CPX-01: one read-only next step,'));
const {cpxSquadAnalysis,cpxRecruitmentChoices}=new Function('C','M',src+';return {cpxSquadAnalysis,cpxRecruitmentChoices};')(C,M);
test('CPX-03: actual founder offers and academy eligibility, exact OVR and no career write',()=>{
 for(const country of ['AND','ROU','CAN','NGA','ENG']){
  const s=C.createCurrent({country,manager:'QA',name:'CPX QA',seed:42,color:'#15803d',globalCapitalVersion:1,globalEconomyVersion:1});
  const raw=C.pack(s),a=cpxSquadAnalysis(s,C.user(s).players,id=>C.availability(s,id)),y=C.academy(s),v=C.market(s),f=C.finance(s),out=C.financeOutlook(s,true),p=cpxRecruitmentChoices(a,y,v,f,out,q=>M.positionQuality(q,a.focus.role));
  assert.ok(p.length<=3);assert.equal(new Set(p.map(x=>x.source)).size,p.length);
  for(const x of p){
   const o=x.source==='academy'?y.players.find(q=>q.player.id===x.id):v.offers.find(q=>q.player.id===x.id);
   assert.ok(o);assert.equal(x.ovr,M.positionQuality(o.player,a.focus.role));assert.equal(x.wage,o.wage);assert.ok(out.low-x.projectedCost>=f.reserve);
   if(x.source==='academy')assert.equal(o.canPromote,true);else{assert.ok(v.open&&o.canBuy);assert.equal(x.fee,o.cost);assert.ok(x.fee<=v.budget);}
  }
  assert.equal(C.pack(s),raw);
 }
});
test('CPX-03: synthetic eligibility, budget, internal priority and no mutation',()=>{
 const p=(id,q)=>({id,name:id,role:'MID',q}),a={focus:{role:'MID',kind:'quality',weak:{id:'s',ovr:50}}},y={active:true,players:[{player:p('y',53),wage:5,canPromote:true},{player:p('blocked',99),wage:1,canPromote:false}]},v={basicMarket:true,open:true,budget:100,canExpand:true,offers:[{player:p('f',55),cost:0,wage:6,canBuy:true},{player:p('t',60),cost:20,wage:7,canBuy:true,clubId:'c'},{player:p('expensive',99),cost:90,wage:50,canBuy:true,clubId:'c'}]},f={balance:100,reserve:20},o={low:100,dues:4,shortfall:0};
 const raw=JSON.stringify([a,y,v,f,o]),choose=(aa=a,yy=y,vv=v,ff=f,oo=o)=>cpxRecruitmentChoices(aa,yy,vv,ff,oo,p=>p.q);
 assert.deepEqual(choose().map(x=>x.id),['y','f','t']);assert.deepEqual(choose(a,y,{...v,open:false}).map(x=>x.id),['y']);assert.deepEqual(choose(a,y,v,{...f,wageArrears:1}),[]);assert.deepEqual(choose({focus:{...a.focus,kind:'selection'}}),[]);assert.deepEqual(choose({focus:{...a.focus,kind:'depth'}},y,{...v,canExpand:false}).map(x=>x.id),['y']);assert.equal(JSON.stringify([a,y,v,f,o]),raw);
 assert.ok(ui.includes("contextLink(c.source==='academy'?'academy-player':'offer'"));assert.ok(ui.includes("'academy-player':'club'"));
});
