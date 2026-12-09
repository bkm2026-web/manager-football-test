import {test} from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import K from '../js/r24-core.js';
import L from '../js/r24-local-session.js';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const world='QA:integration',auth=K.legacyAuthority(world),context=auth.context(K.FOUNDER);
const make=(opts={})=>C.create({country:'AND',seed:2026,manager:'QA',name:'FC Basic QA',color:'#15803d',clubBasic:true,...opts});
const view=s=>K.query(s,{worldId:world,view:'briefing'},context);
const command=(s,type,extra={})=>C.command(s,{type,...extra});
function memory(){const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};}
function round(s){if(C.fixture(s)){s=command(s,'start');s=command(s,'finish',{plan:s.match[C.userSide(s)].plan});}else s=command(s,'bye');return command(s,'next');}
function complete(s){while(s.phase!=='complete')s=round(s);return s;}
function cup(s){s=command(s,'cup-open',{kind:C.worldView(s).next[0]});while(s.world.current.status!=='complete')s=command(s,s.world.current.status==='ready'?'cup-kickoff':s.world.current.status==='live'?'cup-advance':'cup-next',{mode:'period'});return s;}
test('briefing is deterministic, detached, owner scoped, no clock/RNG or money mutation',()=>{
 const s=make(),raw=C.pack(s),a=view(s),b=view(s);assert.deepEqual(a,b);assert.ok(a.messages.some(x=>x.kind==='market'));assert.ok(a.messages.some(x=>x.kind==='sponsor'));assert.equal(new Set(a.messages.map(x=>x.id)).size,a.messages.length);a.messages.length=0;assert.deepEqual(view(s),b);assert.equal(C.pack(s),raw);assert.throws(()=>K.query(s,{worldId:world,view:'briefing'},auth.publicContext()),/authority/);assert.throws(()=>K.query(s,{worldId:'B',view:'briefing'},context),/scope/);assert.ok(!('rng' in b)&&!('seed' in b));
});
test('sponsor alert clears after authorized signing; financial and market actions reconcile via same session',()=>{
 const local=L.forSlot(memory(),1),r=local.commit(null,make()),a=local.apply(r.raw,{type:'club-sponsor',plan:'local'});assert.equal(C.pack(a.state),a.raw);assert.ok(!local.view(a.state,'briefing').messages.some(x=>x.kind==='sponsor'));assert.equal(a.state.finance.balance,r.state.finance.balance);const market=C.market(a.state),o=market.offers.find(x=>x.clubId&&x.canBuy&&x.releases.length&&x.cost<=market.budget);assert.ok(o);const t=local.apply(a.raw,{type:'market-buy',id:o.player.id,out:o.releases[0].id});assert.equal(t.state.finance.balance,a.state.finance.balance-o.cost);assert.equal(t.state.marketBasic.aiFunds[o.clubId].balance,a.state.marketBasic.aiFunds[o.clubId].balance+o.cost);assert.equal(C.pack(C.unpack(t.raw)),t.raw);
});
test('availability, expiring contracts and upcoming dues are facts; no unconfirmed economic effects',()=>{
 const s=make(),p=C.user(s).players[0];s.basic.availability[p.id]={until:15,league:0,international:0};s.squad.players[p.id].expires=1;s.finance.openingCash=0;s.finance.balance=0;
 // Increase valid wages in this synthetic opening-state fixture to exercise a forecast.
 for(const v of Object.values(s.squad.players))v.wage=48;
 const raw=C.pack(s),q=view(s),a=q.messages.find(x=>x.kind==='availability'),c=q.messages.find(x=>x.kind==='contracts'),d=q.messages.find(x=>x.kind==='next-due');assert.equal(a.playerId,p.id);assert.equal(a.injuryDays,14);assert.equal(a.recoveryDay,15);assert.equal(c.deadline,'season-rollover');assert.equal(c.count,1);assert.equal(d.amount,364);assert.equal(d.dueDay,30);assert.equal(C.pack(s),raw);
});
test('assistant training recommendation applies only via explicit existing command, no money or player attribute change',()=>{
 const s=make();for(const p of C.user(s).players)p.energy=65;const raw=C.pack(s),a=view(s).training;assert.equal(a.focus,'recovery');assert.equal(a.averageEnergy,65);assert.equal(a.tired,18);assert.equal(C.pack(s),raw);const local=L.forSlot(memory(),1);local.commit(null,s);const r=local.apply(raw,a.action);assert.equal(r.state.squad.teamFocus,'recovery');assert.equal(r.state.finance.balance,s.finance.balance);assert.equal(r.state.rng,s.rng);assert.deepEqual(C.user(r.state).players,C.user(s).players);assert.equal(view(r.state).training,null);const manual=local.apply(r.raw,{type:'squad-training',focus:'defence'});assert.equal(manual.state.squad.teamFocus,'defence');assert.equal(view(manual.state).training.focus,'recovery');assert.equal(manual.state.squad.teamFocus,'defence');
});
test('training recommendation respects active matches, healthy manual plans, individual focus',()=>{
 let s=make();s=command(s,'squad-training',{focus:'attack'});assert.equal(view(s).training,null);s=command(s,'squad-training',{focus:'recovery'});assert.equal(view(s).training.focus,'balanced');s=command(s,'player-training',{id:C.user(s).players[0].id,focus:'defence'});const x=command(s,'squad-training',{focus:'balanced'});assert.equal(x.squad.players[C.user(s).players[0].id].focus,'defence');while(!C.fixture(s))s=round(s);s=command(s,'kickoff');assert.equal(view(s).training,null);
});
test('cup result alert uses actual winner and does not recreate a result; next-season alert disappears',()=>{
 let s=cup(complete(make())),q=view(s),m=q.messages.find(x=>x.kind==='cup-result'),winner=s.world.current.rounds.at(-1)[0].winner;assert.equal(m.winner,winner);assert.equal(m.won,winner===C.USER);assert.equal(m.domain,'competition');const raw=C.pack(s);assert.deepEqual(view(C.unpack(raw)),q);assert.equal(C.pack(s),raw);s=command(s,'season');assert.ok(!view(s).messages.some(x=>x.kind==='cup-result'));
});
test('actual failed save cannot apply assistant suggestion; retry applies exactly once',()=>{
 const m=memory(),good=L.forSlot(m,1),s=make();for(const p of C.user(s).players)p.energy=65;const base=good.commit(null,s),i=K.intent(good.worldId,0,'advice',view(s).training.action);let fail=true;const bad=L.forSlot({...m,setItem(k,v){if(fail)throw Error('quota');m.setItem(k,v);}},1);assert.throws(()=>bad.submit(base.raw,i),/quota/);assert.equal(good.raw(),base.raw);fail=false;const r=bad.submit(base.raw,i);assert.equal(r.revision,1);assert.equal(bad.submit(base.raw,i).raw,r.raw);assert.equal(good.raw(),r.raw);
});
test('Node and browser-global briefing parity, including legacy saves',()=>{
 const ctx=vm.createContext({});for(const f of ['r23-catalog.js','r23-match.js','r24-calendar.js','r24-club.js','r24-finance.js','r24-squad.js','r24-market.js','r24-competition.js','r23-career.js','r24-core.js'])vm.runInContext(readFileSync(new URL('../js/'+f,import.meta.url),'utf8'),ctx,{filename:f});
 for(const s of [make(),C.create({country:'AND',seed:2026,manager:'QA',name:'FC Legacy',color:'#15803d'})]){ctx.raw=C.pack(s);ctx.w=world;const actual=vm.runInContext(`JSON.stringify(MFWCore.query(MFR23Career.unpack(raw),{worldId:w,view:'briefing'},MFWCore.legacyAuthority(w).context(MFWCore.FOUNDER)))`,ctx);assert.deepEqual(JSON.parse(actual),view(s));}
});
test('academy youth identity survives training, official matches, sale and historical contribution',()=>{
 let s=make({seed:1});s=command(command(s,'club-invest',{target:'academy'}),'club-invest',{target:'academy'});const old=C.user(s).players.find(p=>p.role==='MID');old.age=36;s.squad.players[old.id].potential=95;const beforeIds=new Set(C.user(s).players.map(p=>p.id));s=complete(s);while(C.worldView(s).next.length)s=cup(s);s=command(s,'season');const junior=C.user(s).players.find(p=>p.role==='MID'&&!beforeIds.has(p.id));assert.ok(junior&&junior.age===17);const id=junior.id,finish=junior.finish;s=command(s,'player-training',{id,focus:'attack'});if(!s.lineup.includes(id)){const xi=s.lineup.slice(),i=xi.findIndex(x=>C.user(s).players.find(p=>p.id===x).role===junior.role);xi[i]=id;s=command(s,'lineup',{xi});}
 while(s.round<Math.floor(s.schedule.length/2))s=round(s);
 const p=C.user(s).players.find(p=>p.id===id);assert.ok(p.minutes>0&&p.finish>finish&&s.squad.players[id].gains>0);const offer=C.market(s).sales.find(o=>o.player.id===id);assert.ok(offer);const cash=s.finance.balance,aiCash=s.marketBasic.aiFunds[offer.clubId].balance;s=command(s,'market-sell',{id:offer.replacements[0].player.id,out:id,clubId:offer.clubId});assert.equal(s.finance.balance,cash+offer.price);assert.equal(s.marketBasic.aiFunds[offer.clubId].balance,aiCash-offer.price);assert.equal(C.user(s).players.some(p=>p.id===id),false);assert.equal(s.teams.find(t=>t.id===offer.clubId).players.find(p=>p.id===id).name,p.name);assert.equal(C.seasonPlayers(s).find(x=>x.id===id).minutes,p.minutes);assert.equal(C.pack(C.unpack(C.pack(s))),C.pack(s));s=complete(s);while(C.worldView(s).next.length)s=cup(s);s=command(s,'season');assert.equal(s.journey.history.at(-1).players.find(x=>x.id===id).minutes,p.minutes);assert.equal(C.pack(C.unpack(C.pack(s))),C.pack(s));
});
test('full Club Basic: rapid and detailed play settle exactly the same financial, sporting and club effects',()=>{
 let s=command(make(),'club-sponsor',{plan:'performance'});while(!C.fixture(s))s=round(s);let a=command(s,'start');a=command(a,'finish',{plan:a.match[C.userSide(a)].plan});let b=command(s,'kickoff');while(['live','half'].includes(b.phase))b=command(b,'advance',{mode:'step'});for(const x of [a,b]){delete x.rev;delete x.sportVersion;if(x.match)delete x.match.minute;}assert.deepEqual(a,b);
});
