import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import M from '../js/r23-match.js';
import T from '../js/r24-market.js';
import Q from '../js/r24-squad.js';
import Z from '../js/r24-save-codec.js';

const make=(version=5)=>C.createCurrent({country:'ROU',manager:'QA',name:'Campus QA',seed:42,color:'#15803d',
 globalCapitalVersion:1,globalEconomyVersion:1,inauguralWorldVersion:1,nationalBlockVersion:version});
const teams=s=>[...s.teams,...s.journey.inactive].filter(t=>t.id!==s.clubId);
const reload=s=>C.unpack(Z.expand(Z.compress(C.pack(s))));
const accounts=s=>s.marketBasic.aiAccounts;

test('MGMT16 natural S2 renewal protects playing time, existing terms, role depth and real U20 identities',()=>{
 let s=make();
 for(let i=0;i<300;i++){
  const a=C.simulationStep(s).action||C.progression(s).action;
  if(a.type==='season'&&C.seasonNumber(s)===2)break;
  s=C.commandCurrent(s,a);
 }
 assert.equal(C.seasonNumber(s),2);
 const n=C.commandCurrent(s,{type:'season'});
 assert.equal(C.pack(reload(n)),C.pack(n));
 const funds=T.aiBudgets(s),terms=new Set();
 let changes=0,example;
 for(const t of teams(s)){
  const after=teams(n).find(v=>v.id===t.id);
  assert.deepEqual(t.players.map(p=>p.role),after.players.map(p=>p.role));
  let voluntary=0;
  for(const [i,p] of t.players.entries()){
   const q=after.players[i],old=accounts(s).contracts[p.id],v=accounts(n).contracts[q.id];
   assert.equal(v.clubId,t.id);
   if(p.age>=36){assert.notEqual(q.id,p.id);continue;}
   if(old.expires>2){
    assert.equal(q.id,p.id);
    assert.deepEqual(v,old);
   }else if(p.id===q.id){
    const years=q.age>=33?1:q.age<30&&(q.age<=23||T.coreAI(after).has(q.id))?3:2;
    assert.equal(v.expires,2+years);
    assert.equal(v.signed,3);
    assert.equal(v.wage,Q.wage(q,n));
    terms.add(years);
   }else{
    changes++;assert.equal(++voluntary,1);
    assert.ok(p.age>=30&&p.minutes<=s.round*45);
    assert.ok(!T.coreAI(t).has(p.id));
    assert.ok(!t.players.some(r=>r.role===p.role&&r.age>=36));
    assert.ok(M.quality(q)>=M.quality(p)+2);
    assert.ok(12*(v.wage-old.wage)<=funds[t.id]);
    assert.ok(n.marketBasic.free.some(r=>r.id===p.id&&r.age===p.age+1&&!r.minutes));
    assert.ok(!accounts(n).contracts[p.id]);
    const junior=s.academyEvolution.ai[t.id].players.find(r=>r.player.id===q.id);
    assert.ok(junior.player.age>=18);
    assert.equal(n.marketBasic.potential[q.id],junior.potential);
    assert.equal(v.expires,5);
    assert.ok(n.academyEvolution.graduates.some(g=>g.id===q.id&&g.club===t.id&&g.season===3));
    if(s.teams.includes(t)&&old.signed===1)example=p.id;
   }
  }
 }
 assert.ok(changes>0&&example);
 assert.deepEqual(terms,new Set([1,2,3]));
 // Replaying the same boundary with a longer valid contract must retain him.
 const copy=structuredClone(s);
 accounts(copy).contracts[example].expires=3;
 const kept=C.commandCurrent(reload(copy),{type:'season'});
 assert.deepEqual(accounts(kept).contracts[example],accounts(copy).contracts[example]);
 assert.ok(!kept.marketBasic.free.some(p=>p.id===example));
});

test('MGMT16 a permanent purchase keeps the highest available quality and splits a tie by age only in current careers',()=>{
 for(const version of [4,5]){
  const s=make(version),g=s.marketBasic.free.filter(p=>p.role==='GK');
  for(const [i,p] of g.entries()){p.save=i===2?50:60;p.age=30-i*5;}
  const o=C.market(s).offers.find(o=>s.teams.some(t=>t.id===o.clubId)&&o.canBuy&&o.player.role==='GK');
  const n=C.commandCurrent(s,{type:'market-accept',proposal:{type:'market-buy',id:o.player.id,out:null,mode:'expand',
   quote:o.quote,years:2,negotiation:{version:1,feePercent:100,wagePercent:100}}});
  const d=n.marketBasic.deals.at(-1),id=g[version===5?1:0].id;
  assert.equal(d.aiReplacement.id,id);
  assert.equal(accounts(n).contracts[id].clubId,o.clubId);
  assert.ok(!n.marketBasic.free.some(p=>p.id===id));
  assert.equal(n.marketBasic.aiFunds[o.clubId].balance-s.marketBasic.aiFunds[o.clubId].balance,o.cost);
  assert.equal(C.pack(reload(n)),C.pack(n));
 }
});

test('MGMT16 equal candidates prioritise the club that lost quality on that role, excluding loans',()=>{
 // Detached selection probe. All outfield lines are equal. Two identical
 // buyers compete for one eligible goalkeeper. No synthetic save is loaded.
 const s=make();s.round=1;
 const rivals=s.teams.filter(t=>t.id!==s.clubId).sort((a,b)=>a.id.localeCompare(b.id));
 const [first,second,seller]=rivals;
 for(const t of rivals){
  let g=0;
  s.marketBasic.aiFunds[t.id].balance=100000;
  for(const p of t.players){
   p.age=25;p.pace=p.pass=p.finish=p.defend=p.save=60;
   accounts(s).contracts[p.id].wage=Q.wage(p,s);
   if(p.role==='GK')p.save=(t===seller?[70,65]:[first,second].includes(t)?[60,58]:[60,50])[g++];
  }
 }
 const select=(kind,role,ability,cover=55)=>{
  const x=structuredClone(s);
  x.marketBasic.deals.push({kind,season:1,clubId:second.id,in:{id:'probe',role,ability},aiReplacement:{id:'cover',ability:cover}});
  T.aiWindow(x);
  return x.rosterBasic.aiDeals.at(-1)?.buyer;
 };
 assert.equal(select('loan','GK',70),first.id);
 assert.equal(select('purchase','DEF',70),first.id);
 assert.equal(select('purchase','GK',60),first.id);
 assert.equal(select('purchase','GK',70,70),first.id);
 assert.equal(select('purchase','GK',70),second.id);
});
