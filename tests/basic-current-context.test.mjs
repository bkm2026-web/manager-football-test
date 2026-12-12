import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import C from '../js/r23-career.js';
import M from '../js/r23-match.js';
import B from '../js/r24-calendar.js';
import L from '../js/r24-local-session.js';

// Exercise the real read-only UI projections without a DOM or a simulated season.
// Geometry, focus and native dialog behavior belong to the browser check.
const source=fs.readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
function functionSource(name){
 const start=source.indexOf('function '+name+'(');assert.ok(start>=0,name+' exists');
 const tail=source.slice(start),end=tail.slice(1).search(/\n(?:function|const|let) /);
 return end<0?tail:tail.slice(0,end+1);
}
const constantSource=name=>{const line=source.split('\n').find(x=>x.startsWith('const '+name+'='));assert.ok(line,name+' exists');return line;};
const make=()=>C.create({country:'ROU',seed:2026,manager:'QA',name:'FC Context',color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1});
const memory={getItem:()=>null,setItem:()=>assert.fail('read-only projection wrote storage'),removeItem:()=>assert.fail('read-only projection deleted storage')};
const store=L.forSlot(memory,1);
function ui(language='ro',view=store){
 const sandbox=vm.createContext({C,M,root:{MFWCalendar:B},store:view,language,calendarAll:false});
 vm.runInContext(`const lang=()=>language;const tr=(ro,en)=>lang()==='en'?en:ro;`+
  ['esc','role','button','notice','euroFormats','euro','cupName','sportingDateTag'].map(constantSource).join('\n')+'\n'+
  'let paintReads=null;\n'+['readView','sportingDate','contextLink','briefingContext','briefingLink','playerIdentity','dashLink','growthTrainingAdvice','managerBriefing','calendarPanel','managerInbox','scoutingReports'].map(functionSource).join('\n')+'\n'+
  'globalThis.ui={sportingDate,contextLink,briefingContext,briefingLink,managerBriefing,calendarPanel,managerInbox,scoutingReports};',sandbox);
 return sandbox.ui;
}

test('sporting dates agree across the season boundary in RO and EN',()=>{
 for(const [language,label] of [['ro','Ziua'],['en','Day']]){
  const {sportingDate}=ui(language);
  for(const [day,expected] of [[1,`S1 · ${label} 1`],[365,`S1 · ${label} 365`],[366,`S2 · ${label} 1`],[395,`S2 · ${label} 30`]])assert.equal(sportingDate(day),expected);
  for(const day of [null,undefined,0,-1,1.5,NaN,'366'])assert.equal(sportingDate(day),'—');
 }
});

test('calendar separates one renewal from a reciprocal loan and preserves the save',()=>{
 let s=make();const offer=C.market(s).offers.find(o=>o.clubId&&o.releases.some(r=>r.loanEligible));assert.ok(offer);
 s=C.command(s,{type:'market-loan',id:offer.player.id,out:offer.releases.find(r=>r.loanEligible).id,quote:offer.quote});
 const permanent=C.user(s).players.filter(p=>!C.marketLoan(s,p.id));
 for(const p of permanent)s.squad.players[p.id].expires=2;
 s.squad.players[permanent[0].id].expires=1;C.validate(s);
 const before=C.pack(s),html=ui().calendarPanel(s);
 assert.match(html,/data-r24121-contracts-due>1<\/b>/);
 assert.match(html,/data-r24121-loans-due>1<\/span>/);
 assert.match(html,/data-r24121-loans-returning>1<\/span>/);
 assert.match(html,/data-r24121-context="contracts"/);
 assert.match(html,/data-r24121-context="loans"/);
 assert.match(html,/data-r24121-date="30">S1 · Ziua 30<\/span>/);
 assert.equal(C.pack(s),before);
});

test('briefing routes money to finance and missing registration to the exact player list',()=>{
 const s=make(),id=C.user(s).players[0].id,view=ui();
 s.finance.openingCash=s.finance.balance=0;s.squad.players[id].expires=1;C.validate(s);
 const before=C.pack(s),html=view.managerBriefing(s);
 assert.match(html,/data-r24121-briefing="next-due"/);
 assert.match(html,/data-r24121-context="finance"/);
 assert.match(html,/data-r24121-context="contracts"/);
 assert.match(html,/data-r24121-context="sponsor"/);
 assert.equal(view.briefingContext(s,{kind:'availability',playerId:id,registered:false}).kind,'registration');
 const link=view.briefingLink(s,{kind:'availability',playerId:id,registered:false});
 assert.ok(link.includes(`data-r24121-id="${id}"`));assert.match(link,/data-r24121-competition="league"/);
 assert.equal(C.pack(s),before);
});

test('historical injury keeps its recorded date and distinguishes current recovery',()=>{
 const s=make(),player=C.user(s).players[0],message={id:'dated-test',kind:'injury',ref:player.id,label:player.name,day:366,season:2,dueDay:395,read:false};
 const view={view:(state,domain)=>domain==='management'?{management:{...C.management(state),inbox:[message],unread:1}}:store.view(state,domain)};
 const before=C.pack(s),html=ui('en',view).managerInbox(s);
 assert.match(html,/data-r24121-date="366">S2 · Day 1<\/span>/);
 assert.match(html,/estimated recovery when recorded: S2 · Day 30/);
 assert.match(html,/Now: no active injury\./);
 assert.ok(html.includes(`data-r24121-context="player" data-r24121-id="${player.id}"`));
 assert.equal(C.pack(s),before);
});

test('saved scouting report opens a current offer, then the squad profile after signing',()=>{
 let s=make();const offer=C.market(s).offers.find(o=>o.clubId&&o.canBuy&&o.cost<=C.finance(s).balance);assert.ok(offer);
 s=C.command(s,{type:'management-scout',id:offer.player.id});
 let before=C.pack(s),html=ui().scoutingReports(s);
 assert.ok(html.includes(`data-r24121-context="offer" data-r24121-id="${offer.player.id}"`));
 assert.match(html,/data-r24121-date="1">S1 · Ziua 1<\/span>/);assert.equal(C.pack(s),before);
 s=C.command(s,{type:'market-buy',mode:'expand',id:offer.player.id,quote:offer.quote,years:1});
 before=C.pack(s);html=ui().scoutingReports(s);
 assert.ok(html.includes(`data-r24121-context="player" data-r24121-id="${offer.player.id}"`));
 assert.equal(C.pack(s),before);
});

test('training recommendation uses the existing briefing and does not change the save',()=>{
 const s=make(),before=C.pack(s);
 for(const language of ['ro','en']){
  const view={view:(state,domain)=>domain==='briefing'?{...store.view(state,domain),training:{focus:'recovery',averageEnergy:75,tired:4,eligible:18,action:{type:'squad-training',focus:'recovery'}}}:store.view(state,domain)};
  const html=ui(language,view).managerBriefing(s);
  assert.match(html,/data-mfw-growth-advice="recovery"/);assert.match(html,/data-r23-act="apply-training-advice"/);assert.match(html,/75%/);
 }
 assert.equal(C.pack(s),before);
});
