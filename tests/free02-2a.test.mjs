import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import {readFileSync} from 'node:fs';
const fresh=()=>C.createCurrent({country:'ROU',manager:'Ana',name:'Club Test',color:'#208060',seed:42,globalCapitalVersion:1,globalEconomyVersion:1,inauguralWorldVersion:1,nationalBlockVersion:5});
const act=C.commandCurrent,restore=s=>C.unpack(C.pack(s));
const list=id=>({type:'market-list-sale',id,listed:true});
function sale(o,b){
 return {type:'market-sell',id:o.replacements[0].player.id,out:o.player.id,clubId:b.clubId,years:2,quote:b.quote,negotiation:{version:1,wagePercent:null,feePercent:b.bidPercent}};
}
for(const kind of ['injury','league','national','international'])test('Listing and domestic sale preserve '+kind,()=>{
 let s=fresh();
 const id='r23:club:p9',day=C.calendarClock(s).day;
 const a={until:0,league:0,national:0,international:0};
 if(kind==='injury')a.until=day+12;else a[kind]=1;
 s.basic.availability[id]=a;
 s=restore(act(s,list(id)));
 const m=C.market(s),o=m.sales.find(x=>x.player.id===id);
 assert.ok(m.saleList.includes(id));
 assert.equal(m.saleStatus[id].days,kind==='injury'?12:0);
 assert.deepEqual(m.saleStatus[id].bans,kind==='injury'?[]:[kind]);
 const b=o.competitors.find(x=>x.clubId.startsWith('ROU:4:'));
 assert.ok(b);
 const next=restore(act(s,sale(o,b)));
 assert.ok(!C.user(next).players.some(p=>p.id===id));
 assert.equal(next.teams.find(t=>t.id===b.clubId).players.filter(p=>p.id===id).length,1);
 assert.deepEqual(next.basic.availability[id],a);
 assert.equal(C.availability(next,id,day,kind==='injury'?'league':kind).eligible,false);
 assert.ok(!C.market(next).saleList.includes(id));
});
test('Borrowed player cannot be listed or sold',()=>{
 let s=fresh();
 const o=C.market(s).offers.find(v=>v.clubId&&v.releases.some(r=>r.loanEligible));
 const id=o.player.id;
 s=restore(act(s,{type:'market-loan',id,out:o.releases.find(r=>r.loanEligible).id,quote:o.quote}));
 const m=C.market(s);
 assert.ok(m.saleStatus[id].borrowed);
 assert.ok(!m.saleListable.includes(id)&&!m.sales.some(v=>v.player.id===id));
 assert.throws(()=>act(s,list(id)),/marketOffer/);
 assert.throws(()=>act(s,{type:'market-sell',out:id,id:null,mode:'reduce'}),/rosterSize/);
});
test('Foreign sale without replacement retains medical record and removes seller registration',()=>{
 let s=fresh();
 const id='r23:club:p9';
 s=act(s,{type:'academy-promote',id:s.academy.players.find(v=>v.player.role==='MID').player.id});
 s.basic.availability[id]={until:13,league:0,national:0,international:0};
 s=act(s,list(id));
 const o=C.market(s).sales.find(o=>o.player.id===id);
 const b=o.competitors.find(b=>!b.clubId.startsWith('ROU:'));
 const proposal={...sale(o,b),id:null,mode:'reduce'};
 delete proposal.years;
 const next=restore(act(s,{type:'market-accept',proposal}));
 assert.equal(next.marketBasic.deals.at(-1).abroad.id,id);
 assert.equal(C.availability(next,id).injuryDays,12);
 assert.ok(Object.values(next.registrationBasic.lists).every(ids=>!ids.includes(id)));
});
test('Conflicting buyer is excluded without blocking all other clubs',()=>{
 let s=fresh();
 const id='r23:club:p9';
 const hurt={until:13,league:0,national:0,international:0};
 s.basic.availability[id]=hurt;
 s=act(s,list(id));
 const o=C.market(s).sales.find(o=>o.player.id===id);
 const b=o.competitors.find(b=>b.clubId.startsWith('ROU:4:'));
 const peer=s.teams.find(t=>t.id===b.clubId).players.find(p=>p.role===o.player.role);
 s.basic.availability[peer.id]={...hurt};
 const bids=C.market(restore(s)).sales.find(o=>o.player.id===id).competitors;
 assert.ok(bids.length&&!bids.some(v=>v.clubId===b.clubId));
 assert.throws(()=>act(s,sale(o,b)),/marketOffer/);
});
test('RO/EN status distinguishes playing bans from ownership',()=>{
 const src=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
 for(const en of [true,false]){
  const render=new Function('tr',src.slice(src.indexOf('function saleCondition('),src.indexOf('function trxListingAction('))+';return saleCondition')((ro,eng)=>en?eng:ro);
  assert.match(render({borrowed:true,bans:[],days:0}),en?/cannot be sold/:/nu poate fi vândut/);
  assert.match(render({borrowed:false,bans:['national'],days:12}),en?/12 days.*cup/:/12 zile.*cupă/);
 }
});
test('Deferred ban stays on the domestic register after a replacement sale',()=>{
 let s=fresh();
 const id='r23:club:p9';
 s.registrationBasic.deferred[id]={league:0,national:1,international:0};
 s=act(s,list(id));
 const m=C.market(s),o=m.sales.find(v=>v.player.id===id);
 assert.deepEqual(m.saleStatus[id].bans,['national']);
 assert.ok(o.competitors.every(b=>b.clubId.startsWith('ROU:')));
 const next=restore(act(s,sale(o,o.competitors[0])));
 assert.deepEqual(next.registrationBasic.deferred[id],s.registrationBasic.deferred[id]);
});
test('Suspended reserve can be sold through the negotiation desk after reload',()=>{
 let s=fresh();
 const id='r23:club:p9';
 s.basic.availability[id]={until:0,national:1,league:0,international:0};
 s=act(s,list(id));
 const o=C.market(s).sales.find(v=>v.player.id===id);
 const proposal=sale(o,o.competitors.find(b=>b.clubId.startsWith('ROU:4:')));
 s=restore(act(s,{type:'market-propose',proposal}));
 for(let i=0;i<6&&!C.market(s).evolution.threads[0].agreed;i++)
  s=act(s,{type:'market-counter',threadId:C.market(s).evolution.threads[0].id});
 const t=C.market(s).evolution.threads[0];
 assert.ok(t.agreed);
 s=restore(act(s,{type:'market-confirm',threadId:t.id}));
 assert.equal(s.basic.availability[id].national,1);
 assert.equal(s.marketBasic.deals.at(-1).out.id,id);
});
