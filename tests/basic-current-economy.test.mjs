import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import C from '../js/r23-career.js';
import T from '../js/r24-market.js';
import Q from '../js/r24-squad.js';
import F from '../js/r24-finance.js';
import H from '../js/r24-club.js';
import Z from '../js/r24-save-codec.js';
const opts={country:'GIB',seed:2026,manager:'QA',name:'FC Pricing QA',color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1};
const make=()=>C.create(opts),go=(s,type,args={})=>C.command(s,{type,...args});
const verify=s=>{const raw=C.pack(s);assert.equal(C.pack(C.unpack(raw)),raw);assert.equal(Z.expand(Z.compress(raw)),raw);};
test('Same OVR: public expected growth premium and age depreciation, progressive bounded wage, no hidden potential leak',()=>{const s=make(),young={ability:69,age:23},old={ability:69,age:34};assert.equal(T.value(young,s),21250);assert.equal(T.value(old,s),9750);assert.equal(T.value(young,s,1),17700);assert.equal(T.value(old,s,1),17700);assert.equal(T.salePrice(young,s),10625);assert.equal(T.loanFee(young,s),2125);assert.equal(T.value({...young,potential:95},s),T.value({...young,potential:69},s));assert.equal(Q.wage(young,s),40);assert.equal(Q.wage(young,s,1),35);assert.equal(Q.wage({ability:95},s),48);assert.equal(Q.wage({ability:15},s),10);assert.ok(Q.wage({ability:60},s)>Q.wage({ability:60},s,1));});
test('New quote and transaction reconcile price, payroll agreement, counterparty and reserve; stale pricing or changed receipt rejected',()=>{const s=make(),o=C.market(s).offers.find(o=>o.clubId&&o.canBuy),raw=C.pack(s);assert.equal(o.cost,T.value(o.player,s));assert.equal(o.wage,Q.wage(o.player,s));assert.throws(()=>go(s,'market-buy',{mode:'expand',id:o.player.id,quote:JSON.stringify(JSON.parse(o.quote).slice(0,7)),years:3}),/offerExpired/);assert.equal(C.pack(s),raw);const n=go(s,'market-buy',{mode:'expand',id:o.player.id,quote:o.quote,years:3}),d=n.marketBasic.deals.at(-1);assert.equal(d.pricingVersion,2);assert.equal(d.amount,-o.cost);assert.equal(d.terms.wage,o.wage);assert.equal(n.squad.players[o.player.id].wage,o.wage);assert.equal(n.finance.balance,s.finance.balance-o.cost);assert.equal(n.marketBasic.aiFunds[o.clubId].balance,s.marketBasic.aiFunds[o.clubId].balance+o.cost);const bad=structuredClone(n);bad.marketBasic.deals.at(-1).pricingVersion=1;assert.throws(()=>C.validate(bad),/marketState/);verify(n);});
test('Prior current-Basic receipt and active wages load unchanged; a new deal uses revision 2 without rewriting earlier entries',()=>{const raw=readFileSync(new URL('./fixtures/r24105-pricing-prior.json',import.meta.url),'utf8'),s=C.unpack(raw);assert.equal(C.pack(s),raw);assert.equal(s.marketBasic.deals.length,2);assert.ok(s.rosterBasic.aiDeals.length);assert.ok(s.marketBasic.deals.every(d=>d.pricingVersion===undefined));const old=structuredClone(s.marketBasic.deals),ai=structuredClone(s.rosterBasic.aiDeals),contracts=structuredClone(s.squad.players),fin=structuredClone(s.finance.entries);const o=C.market(s).offers.find(o=>!o.clubId);const n=go(s,'market-free',{mode:'expand',id:o.player.id,quote:o.quote,years:3});assert.deepEqual(n.marketBasic.deals.slice(0,2),old);assert.deepEqual(n.rosterBasic.aiDeals,ai);assert.deepEqual(n.finance.entries,fin);for(const [id,p] of Object.entries(contracts)){assert.equal(n.squad.players[id].wage,p.wage);assert.equal(n.squad.players[id].expires,p.expires);}assert.equal(n.marketBasic.deals.at(-1).pricingVersion,2);verify(n);});
test('Full cash is spendable; reserve and arrears remain advisory; investment cannot exceed cash',()=>{const s=make();s.squad.arrears=5000;assert.equal(F.available(s),s.finance.balance);assert.equal(F.view(s).reserve,F.view(s).periodExpense+5000);assert.equal(H.spendable({finance:{balance:4500},basicEdition:1,squad:{arrears:5000}}),4500);assert.equal(H.spendable({finance:{balance:4500}}),4500);s.finance.balance=3999;assert.throws(()=>H.command(s,{type:'club-invest',target:'stadium'}),/budget/);assert.equal(s.squad.arrears,5000);});
test('Investment can consume the last 1500 EUR without negative cash and survives save roundtrip',()=>{const s=make();s.finance.openingCash=s.finance.balance=4000;const n=go(s,'club-invest',{target:'stadium'});assert.equal(n.finance.balance,0);assert.ok(F.view(n).reserve>1500);verify(n);assert.throws(()=>go(n,'club-invest',{target:'academy'}),/budget/);});
test('Stadium projection uses capacity, current league/cup demand and fixed ticket only; it is read-only and not guaranteed payback',()=>{const s=make(),raw=C.pack(s),v=C.clubBasic(s);assert.deepEqual(v.stadiumProjection,{leagueGain:0,cupGain:0,leagueMatches:null});assert.deepEqual(H.stadiumProjection(500,800,2,4000),{leagueGain:600,cupGain:1000,leagueMatches:7});assert.equal(C.pack(s),raw);});

test('Transfers and inbound loans may use exact available cash; no transaction can spend beyond cash',()=>{
 for(const kind of ['market-buy','market-loan']){
  const s=make(),o=C.market(s).offers.find(o=>o.clubId&&o.canBuy&&o.canLoanIn),cost=kind==='market-buy'?o.cost:o.loanFee,action={mode:'expand',id:o.player.id,quote:o.quote,...(kind==='market-buy'?{years:3}:{})};
  s.finance.openingCash=s.finance.balance=cost-1;const insufficient=C.pack(s);assert.throws(()=>go(s,kind,action),/budget/);assert.equal(C.pack(s),insufficient);
  s.finance.openingCash=s.finance.balance=cost;const before=C.pack(s),n=go(s,kind,action);assert.equal(C.pack(s),before);assert.equal(n.finance.balance,0);assert.equal(C.finance(n).available,0);assert.ok(C.finance(n).reserve>=C.finance(n).periodExpense);verify(n);
 }
});
test('Natural fixture commands accumulate operating and wage arrears after a last-euro investment and repay from later gate revenue',()=>{
 let s=make();s.finance.openingCash=s.finance.balance=616; // synthetic starting cash; every subsequent movement is an actual career command
 const round=()=>{if(C.fixture(s)){s=go(s,'start');s=go(s,'finish',{plan:s.match[C.userSide(s)].plan});}else s=go(s,'bye');s=go(s,'next');};
 while(C.calendarClock(s).day<29)round();assert.equal(s.finance.balance,2200);s=go(s,'club-invest',{target:'medical'});assert.equal(s.finance.balance,0);
 while(C.calendarClock(s).day<36)round();assert.equal(s.finance.balance,0);assert.equal(C.finance(s).operationsArrears,400);assert.equal(s.finance.entries.find(e=>e.id==='support:30').amount,1100);assert.equal(s.finance.entries.find(e=>e.id==='operations:30').amount,-1100);assert.ok(s.squad.arrears>0);verify(s);
 while(C.calendarClock(s).day<92)round();assert.equal(C.finance(s).operationsArrears,1200);assert.equal(s.finance.balance,0);assert.ok(s.squad.arrears>0);verify(s);
 const previousDebt=s.squad.arrears;while(C.calendarClock(s).day<120)round();assert.equal(C.finance(s).operationsArrears,0);assert.equal(s.finance.entries.find(e=>e.id==='operations:120').amount,-2700);assert.ok(s.squad.arrears<previousDebt);assert.ok(s.finance.balance>=0);verify(s);
 const bad=structuredClone(s);bad.finance.entries.find(e=>e.id==='operations:120').amount--;bad.finance.balance--;assert.throws(()=>C.validate(bad),/financeState/);
});

test('Current R24.11.2 save with prior monthly rescue income opens byte-for-byte; only future periods use the new policy',()=>{
 const raw=readFileSync(new URL('./fixtures/r24112-finance-periods.json',import.meta.url),'utf8');let s=C.unpack(raw);assert.equal(C.pack(s),raw);assert.equal(s.finance.entries.find(e=>e.id==='support:90').amount,1500);assert.equal(C.finance(s).operationsArrears,0);const historical=structuredClone(s.finance.entries);
 while(C.calendarClock(s).day<120){if(C.fixture(s)){s=go(s,'start');s=go(s,'finish',{plan:s.match[C.userSide(s)].plan});}else s=go(s,'bye');s=go(s,'next');}
 assert.deepEqual(s.finance.entries.slice(0,historical.length),historical);assert.equal(s.finance.entries.find(e=>e.id==='support:120').amount,1100);assert.equal(s.finance.entries.find(e=>e.id==='support:120').policy,2);verify(s);
});

test('AI buyer reserves its own net payroll shortfall and arrears, not a fixed 1500 EUR',()=>{
 const s=make(),o=C.market(s).sales[0],a=s.marketBasic.aiAccounts;assert.ok(o);const target=o.clubId;
 // A controlled read-model guard fixture, not a valid historical ledger or an actual money injection.
 for(const fund of Object.values(s.marketBasic.aiFunds))fund.balance=0;
 for(const contract of Object.values(a.contracts))if(contract.clubId===target)contract.wage=48;
 const club=C.team(s,target),due=T.aiPayroll(s)[target],income=Math.max(330,Math.round(club.rating*9+85)),buffer=Math.max(0,due-income),arrears=200;assert.ok(buffer>0);a.arrears[target]=arrears;
 s.marketBasic.aiFunds[target].balance=o.price+arrears+buffer-1;const snapshot=JSON.stringify(s);assert.ok(!C.market(s).sales.some(x=>x.player.id===o.player.id));assert.equal(JSON.stringify(s),snapshot);
 s.marketBasic.aiFunds[target].balance++;assert.equal(C.market(s).sales.find(x=>x.player.id===o.player.id)?.clubId,target);
});
