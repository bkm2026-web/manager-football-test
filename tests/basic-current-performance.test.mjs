// Targeted contracts for the current Basic hot paths. No historical migration suite.
import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import K from '../js/r24-core.js';
import T from '../js/r24-market.js';
const p=id=>({id}),own=C.USER,club='AND:1:1',other='AND:1:2';
test('Scoped registration index preserves transfers, AI swaps, loan expiry and chronological order',()=>{
 // A helper-level fixture, deliberately not a full career or an economic simulation.
 const a=club+':a',b=own+':b',c=club+':c',d=own+':d',e=club+':e',f=own+':f',g=other+':g',h=club+':h',i=club+':i',r1=club+':r1',r2=club+':r2',r3=club+':r3';
 const s={clubId:own,marketBasic:{openingSeason:1,deals:[
  {id:'1:0:1',day:1,season:1,kind:'purchase',clubId:club,in:p(a),out:p(b),aiReplacement:p(r1)},
  {id:'1:1:2',day:8,season:1,kind:'loan',clubId:club,in:p(c),out:p(d)},
  {id:'1:2:3',day:15,season:1,kind:'loan',mode:'expand',clubId:club,in:p(e),out:null,aiReplacement:p(r2)},
  {id:'1:3:4',day:22,season:1,kind:'loan',mode:'outbound',clubId:club,in:null,out:p(f),aiReplacement:p(r3)},
  {id:'2:0:5',day:366,season:2,kind:'sale',clubId:other,in:null,out:p(a)}
 ]},rosterBasic:{aiDeals:[{id:'ai:1:1',day:8,season:1,buyer:club,seller:other,in:p(g),out:p(h)}]}};
 const lookup=T.registrationLookup(s);
 for(const [id,y,yes,no] of [[a,1,own,club],[a,2,other,own],[c,1,own,club],[c,2,club,own],[d,1,club,own],[d,2,own,club],[e,1,own,club],[e,2,club,own],[f,1,club,own],[f,2,own,club],[g,1,club,other],[h,1,other,club],[r1,1,club,own],[r2,1,club,own],[r3,2,club,own],[i,1,club,own]]){assert.equal(lookup(yes,id,y),true);assert.equal(lookup(no,id,y),false);}
 assert.equal(lookup(club,r3,1),false);assert.equal(lookup(club,r2,2),false);assert.equal(lookup(club,a,0),true);assert.equal(lookup(own,b,1),false);
 for(const id of [a,b,c,d,e,f,g,h,i,r1,r2,r3])for(const year of [0,1,2,3])for(const idClub of [own,club,other])assert.equal(lookup(idClub,id,year),T.registeredFor(s,idClub,id,year));
 // A fresh pass must see a subsequent transaction; no global or revision-keyed cache.
 s.marketBasic.deals.push({id:'3:0:6',day:731,season:3,kind:'purchase',clubId:other,in:p(a),out:null,aiReplacement:p(other+':r')});
 assert.equal(T.registrationLookup(s)(own,a,3),true);
});
test('Club projection uses the same cash, reserve, arrears and market budget without mutating state',()=>{
 let s=C.create({country:'AND',seed:2026,manager:'QA',name:'FC Performance QA',color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1});
 const worldId='local:slot:1',context=K.legacyAuthority(worldId).context(K.FOUNDER);
 function check(){const raw=C.pack(s),market=C.market(s),q=K.query(s,{worldId,view:'club'},context);assert.deepEqual(q.budget,{budget:market.budget,initial:market.initial});assert.deepEqual(q.finance,C.finance(s));q.finance.balance=-1;assert.equal(C.pack(s),raw);}
 check();const offer=C.market(s).offers.find(o=>o.clubId&&o.canBuy&&o.cost<=C.market(s).budget);assert.ok(offer);s=C.command(s,{type:'market-buy',mode:'expand',id:offer.player.id,quote:offer.quote,years:2});check();
});

test('Owned read snapshot returns the same projections, detaches results and retains per-request authority',()=>{
 const s=C.create({country:'AND',seed:42,manager:'QA',name:'FC Snapshot',color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1,advancedDefaults:true});
 const worldId='local:slot:1',context=K.legacyAuthority(worldId).context(K.FOUNDER),raw=C.pack(s),reader=K.snapshotReader(s,context);
 for(const view of ['public','club','squad','market','academy','briefing','management','match','competition']){const request={worldId,view},expected=K.query(s,request,context);assert.deepEqual(reader(request),expected);const result=reader(request);result.revision=-99;assert.deepEqual(reader(request),expected);}
 assert.throws(()=>reader({worldId:'local:slot:2',view:'club'}),/scope/);assert.throws(()=>reader({worldId,view:'unknown'}),/query/);
 const club=reader({worldId,view:'club'});s.finance.balance=-1;assert.deepEqual(reader({worldId,view:'club'}),club);assert.throws(()=>K.query(s,{worldId,view:'club'},context));assert.throws(()=>K.snapshotReader(s,context));
 assert.equal(C.pack(C.unpack(raw)),raw);
});
