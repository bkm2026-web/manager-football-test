import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import L from '../js/r24-local-session.js';

const start=()=>C.createCurrent({country:'ROU',manager:'QA',name:'Campus QA',seed:42,color:'#15803d',globalCapitalVersion:1,globalEconomyVersion:1,inauguralWorldVersion:1,nationalBlockVersion:5});
const go=(s,a)=>C.commandCurrent(s,a);
const report=()=>{const s=start();return go(s,C.simulationStep(s).action)};
const move=(s,marketDays)=>go(s,{type:'next',marketDays});
const buy=s=>{
 const o=C.market(s).offers.filter(o=>o.scope==='global').sort((a,b)=>a.cost-b.cost)[0];
 return {type:'market-buy',mode:'expand',id:o.player.id,out:null,quote:o.quote,years:2,negotiation:{version:1,feePercent:100,wagePercent:100}};
};

test('transfer days persist in local slots without playing or duplicating the fixture',()=>{
 const data=new Map(),l=L.forCurrentSlot({getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)},1);
 const r=report(),raw=l.restore(C.pack(r),true).raw;
 const n=l.apply(raw,{type:'next',marketDays:1});
 const s=l.read().state;assert.equal(n.raw,l.raw());
 assert.equal(C.calendarClock(s).day,2);
 assert.equal(s.rev,r.rev+1);
 assert.equal(s.round,r.round);
 assert.deepEqual(s.results,r.results);
 assert.throws(()=>go(s,{type:'kickoff',mode:'full'}));
 for(const day of [1,13,1.5,'3'])assert.throws(()=>C.validate({...s,marketDay:day}));
 for(const d of [0,2,8,'7',null])assert.throws(()=>move(s,d));
 const w=move(s,7);
 assert.equal(w.marketDay,9);
 assert.equal(C.calendarClock(move(w,7)).day,13);
});
test('day-by-day reaches the same payroll, training and results as normal Next',()=>{
 let a=report(),b=a;
 for(let i=0;i<3;i++){
  a=go(a,{type:'next'});
  while(C.marketTime(b))b=move(b,1);
  assert.equal(b.marketDay,undefined);
  assert.deepEqual(b.finance,a.finance);
  assert.deepEqual(b.squad,a.squad);
  assert.deepEqual(b.marketBasic,a.marketBasic);
  assert.deepEqual(b.teams,a.teams);
  a=go(a,C.simulationStep(a).action);b=go(b,C.simulationStep(b).action);
  assert.deepEqual(b.results,a.results);
 }
});
test('an active negotiation blocks time, signing in the gap survives reload and match day',()=>{
 let s=move(report(),1);
 const proposal=buy(s);
 s=go(s,{type:'market-propose',proposal});
 assert.equal(C.marketTime(s).pending,1);
 assert.throws(()=>move(s,'match'),/marketTime/);
 s=go(s,{type:'market-confirm',threadId:1});
 assert.equal(s.marketBasic.deals.at(-1).day,2);
 s=C.unpack(C.pack(move(s,'match')));
 assert.ok(C.user(s).players.some(p=>p.id===proposal.id));
});
test('a scouting report stops a jump and old quotes expire',()=>{
 let s=move(report(),1);
 const proposal=buy(s);
 s=go(s,{type:'scout-order',id:proposal.id,mode:'initial'});
 const due=s.scoutingAdvanced.assignments.at(-1).dueDay;
 while(due>C.marketTime(s).match){s=move(s,'match');s=go(s,C.simulationStep(s).action);}
 s=move(s,'match');
 assert.equal(C.calendarClock(s).day,due);
 assert.equal(C.market(s).scouting.assignments[0].status,'complete');
 assert.throws(()=>go(s,{type:'market-accept',proposal}));
});

test('both transfer windows and cup boundaries survive a full season with intermediate saves',()=>{
 let s=start();
 const windows=new Set();
 for(let i=0;i<180&&C.seasonNumber(s)===1;i++){
  const t=C.marketTime(s);
  if(t){
   s=move(s,s.phase==='report'?1:'match');
   windows.add(C.market(s).window);
   s=C.unpack(C.pack(s));
  }else s=go(s,C.progression(s).action);
 }
 assert.equal(C.seasonNumber(s),2);
 assert.deepEqual([...windows],[0,1]);
 assert.equal(s.marketDay,undefined);
});

test('listed dates are stable on reread and unsolicited bids rotate on a new day',()=>{
 const s=move(report(),1);
 const bids=x=>C.market(x).sales.map(o=>[o.player.id,...o.competitors.map(b=>b.clubId)]);
 assert.deepEqual(bids(s),bids(C.unpack(C.pack(s))));
 assert.notDeepEqual(bids(s),bids(move(s,1)));
});

test('RO/EN time chooser previews capped dates and routes pending decisions to talks',()=>{
 const ui=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
 const fn=ui.slice(ui.indexOf('function marketTimeDialog('),ui.indexOf('async function advanceMarketTime('));
 const render=new Function('v','tr',`
  const esc=String,sportingDate=d=>'D'+d,button=(action,label,primary,attrs='')=>'<button '+attrs+'>'+label+'</button>';
  ${fn}
  return marketTimeDialog(v);`);
 const v=C.marketTime(report());
 for(const lang of [0,1]){
  const tr=(...args)=>args[lang], html=render(v,tr);
  assert.deepEqual([...html.matchAll(/data-market-days="(.*?)"/g)].map(m=>m[1]),['1','7','match']);
  assert.ok(html.includes(['Până la meci','To match day'][lang]));
  assert.ok(html.includes('D2')&&html.includes('D8')&&html.includes('D13'));
  const pending=render({...v,pending:1},tr);
  assert.ok(!pending.includes('data-market-days')&&pending.includes(['Vezi negocierile','Review talks'][lang]));
 }
});
