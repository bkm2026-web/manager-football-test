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
  'let paintReads=null;\n'+['fixtureLocation','readView','sportingDate','contextLink','briefingContext','briefingLink','playerIdentity','dashLink','growthTrainingAdvice','managerBriefing','windowTiming','registrationLabels','registrationHint','registrationPanel','availabilityPriority','calendarDeadlines','calendarPanel','managerInbox','scoutingReports'].map(functionSource).join('\n')+'\n'+
  'globalThis.ui={windowTiming,registrationPanel,registrationHint,availabilityPriority,sportingDate,contextLink,briefingContext,briefingLink,managerBriefing,calendarPanel,managerInbox,scoutingReports};',sandbox);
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

function competitionUI(){
 const context=vm.createContext({C,root:{MFWCalendar:B}});
 vm.runInContext("const tr=(ro,en)=>en;"+['esc','notice','stageName'].map(constantSource).join('\n')+'\n'+['competitionButton','competitionUnavailable','competitionSortRecord','cc3Stages','cc3Bracket','globalGroupTables','cc3CupVisual','cc3Legend','cc3Zone','cc2Window','cc4CupFixtureKey','cc4CupRoundMap','cc4CalendarDestination'].map(functionSource).join('\n')+'\n'+
 'globalThis.visual={cc3Stages,cc3Bracket,globalGroupTables,cc3CupVisual,cc3Legend,cc3Zone,cc2Window,cc4CupFixtureKey,cc4CupRoundMap,cc4CalendarDestination,stageName}',context);
 return context.visual;
}
test('CC3 bracket connects only recorded winners and never scores a pending draw',()=>{
 const {cc3Stages,cc3Bracket}=competitionUI();
 const clubs=['a','b','c','d'].map(id=>({id,name:'Club '+id}));
 const v={kind:'national',status:'ready',clubs,rounds:[[{home:'a',away:'b',h:1,a:0,winner:'a'},{home:'c',away:'d',h:2,a:2,pen:{h:4,a:3},winner:'c'}]],draw:[{home:'a',away:'c',h:99,a:99}]};
 const before=JSON.stringify(v),html=cc3Bracket(v,{});
 assert.equal(cc3Stages(v).length,2);
 assert.equal((html.match(/data-mfw-cc3-edge=/g)||[]).length,2);
 assert.equal((html.match(/data-status="scheduled"/g)||[]).length,1);
 assert.doesNotMatch(html,/>99</);assert.match(html,/Pens 4–3/);
 assert.equal(JSON.stringify(v),before);
 const pending={...v,rounds:[],draw:[{home:'a',away:'b'},{home:'c',away:'d'}]};
 const open=cc3Bracket(pending,{});
 assert.match(open,/Opponents to be determined/);assert.doesNotMatch(open,/data-mfw-cc3-edge=/);
 const missing=cc3Bracket({...pending,status:'complete',draw:[]},{});
 assert.doesNotMatch(missing,/data-mfw129-match=/);
});
test('CC3 groups distinguish provisional and confirmed qualification',()=>{
 const {globalGroupTables}=competitionUI(),clubs=['a','b','c','d'].map((id,i)=>({id,name:'Club '+id,p:2,w:2-i%2,d:0,l:i%2,gf:3,ga:1,pts:6-i}));
 const v={groups:[clubs],rounds:[[],[],[]]};
 assert.doesNotMatch(globalGroupTables(v),/data-qualified="true"/);
 const final={...v,groups:[clubs.map(t=>({...t,p:3}))]};
 assert.equal((globalGroupTables(final).match(/data-qualified="true"/g)||[]).length,2);
});
test('CC2 season window remains bounded and preserves original sporting records',()=>{
 const s=make(),{cc2Window}=competitionUI(),rows=C.calendar(s),before=C.pack(s),w=cc2Window(s,{year:1,calendarPeriod:12,calendarFull:false},rows,false);
 assert.equal(w.from,361);assert.equal(w.to,365);assert.ok(w.shown.every(r=>r.day>=361&&r.day<=365));
 assert.equal(C.pack(s),before);
});

test('CC4 exact cup rounds and historical window routes do not invent results',()=>{
 const {cc4CupFixtureKey,cc4CupRoundMap,cc4CalendarDestination,stageName}=competitionUI();
 const f={home:C.USER,away:'other'},g={home:'another',away:C.USER};
 const s={world:{history:[{season:2,kind:'national',rounds:[[f],[g]]},{season:1,kind:'national',rounds:[[g]]}]}};
 const before=JSON.stringify(s),rounds=cc4CupRoundMap(s,2);
 assert.equal(rounds.get(cc4CupFixtureKey('national',f)),1);
 assert.equal(rounds.get(cc4CupFixtureKey('national',g)),2);
 assert.equal(rounds.get(cc4CupFixtureKey('elite',f)),undefined);
 assert.equal(JSON.stringify(s),before);
 assert.equal(cc4CalendarDestination('played',2).view,'matches');
 assert.equal(cc4CalendarDestination('played',2).round,2);
 assert.equal(cc4CalendarDestination('reserved',3).view,'qual');
 assert.equal(cc4CalendarDestination('reserved',3).round,null);
 assert.equal(cc4CalendarDestination('archived',4).view,'table');
 assert.equal(cc4CalendarDestination('unavailable',4).round,null);
 assert.equal(stageName(0,128,'elite'),'Round of 128');
});

test('AX12: distinct priority topics, scoped delegation and inbox filters are read-only',()=>{
 const sandbox=vm.createContext({});
 vm.runInContext(['ax12PriorityGroups','ax12DelegationMode','ax12InboxFilter'].map(functionSource).join('\n')+'\nglobalThis.ax12={ax12PriorityGroups,ax12DelegationMode,ax12InboxFilter};',sandbox);
 const {ax12PriorityGroups:group,ax12DelegationMode:mode,ax12InboxFilter:filter}=sandbox.ax12;
 const messages=[{kind:'availability',playerId:'a'},{kind:'availability',playerId:'b'},{kind:'next-due',amount:10},{kind:'wage-arrears',amount:5},{kind:'sponsor'},{kind:'contracts'},{kind:'market'}],before=JSON.stringify(messages);
 const groups=group(messages,true);
 assert.equal(JSON.stringify(groups.map(g=>[g.kind,g.messages.length])),JSON.stringify([['finance',2],['contracts',1],['availability',2],['sponsor',1],['training',0],['market',1]]));
 assert.equal(JSON.stringify(messages),before);
 assert.equal(mode({autoLineup:false,autoTraining:false}).mode,'manual');assert.equal(mode({autoLineup:true,autoTraining:false}).mode,'mixed');assert.equal(mode({autoLineup:false,autoTraining:true}).mode,'mixed');assert.equal(mode({autoLineup:true,autoTraining:true}).mode,'auto');assert.equal(mode(null),null);
 for(const autoLineup of [false,true])for(const autoTraining of [false,true])for(const contractMode of ['manual','review','auto']){
  const q={autoLineup,autoTraining,contractMode},d=mode(q,true);
  const n=Number(autoLineup)+Number(autoTraining)+Number(contractMode==='auto');
  assert.equal(d.count,n);assert.equal(d.total,3);
  assert.equal(d.mode,n===3?'auto':n===0?'manual':'mixed');
  assert.equal(mode(q,false).total,2);
 }
 assert.equal(filter(false,'unread'),true);assert.equal(filter(true,'unread'),false);assert.equal(filter(false,'read'),false);assert.equal(filter(true,'read'),true);assert.equal(filter(true,'all'),true);assert.equal(filter(false,'all'),true);
 const s=C.createCurrent({country:'ROU',manager:'QA',name:'AX12',seed:42,color:'#15803d'}),raw=C.pack(s),q=C.management(s);assert.ok(mode(q));assert.equal(C.pack(s),raw);
});


test('UAT13: actionable topics, delegated training, season-end order and estimated due cash',()=>{
 const sandbox=vm.createContext({});
 vm.runInContext(['ax12PriorityGroups','uat13PriorityActions','uat13CashAfterDue'].map(functionSource).join('\n')+'\nglobalThis.uat13={ax12PriorityGroups,uat13PriorityActions,uat13CashAfterDue};',sandbox);
 const {ax12PriorityGroups:group,uat13PriorityActions:select,uat13CashAfterDue:cash}=sandbox.uat13;
 const messages=[{kind:'availability',playerId:'a'},{kind:'availability',playerId:'b'},{kind:'next-due',amount:10},{kind:'wage-arrears',amount:5},{kind:'sponsor'},{kind:'contracts'},{kind:'market'},{kind:'cup-result'}],before=JSON.stringify(messages),groups=group(messages,true),prior=JSON.stringify(groups);
 const kinds=v=>Array.from(v,x=>x.kind);
 assert.deepEqual(kinds(select(groups,false,false).visible),['finance','availability','contracts']);
 assert.deepEqual(kinds(select(groups,false,true).visible),['finance','contracts','availability']);
 assert.deepEqual(kinds(select(groups,true,false).actions),['finance','availability','contracts','sponsor']);
 assert.equal(select(groups,true,false).other,3);
 assert.equal(select(group([{kind:'market'},{kind:'cup-result'}],true),true,false).visible.length,0);
 assert.equal(JSON.stringify(groups),prior);assert.equal(JSON.stringify(messages),before);
 for(const [f,v] of [[{balance:100,periodIncome:20,reserve:70},{cash:50,shortfall:0}],[{balance:100,periodIncome:20,reserve:150},{cash:0,shortfall:30}],[{balance:100,periodIncome:20,reserve:120},{cash:0,shortfall:0}],[null,null]])assert.equal(JSON.stringify(cash(f)),JSON.stringify(v));
});

test('Player display removes generated suffixes only from player names',()=>{
 const name=C.playerDisplayName;
 for(const suffix of ['1','265','10000','m12-0-MID-0','m1-1-GK-1']){
  assert.equal(name('Ștefan Ionescu ('+suffix+')'),'Ștefan Ionescu');
 }
 for(const value of [undefined,null,'','Mihai Pop','Ion (Jr.)','Alex (72 OVR)','Alex (2) · 18 ani','Ion (m2-0-GK-3)']){
  assert.equal(name(value),value);
 }
 const sandbox=vm.createContext({C});
 vm.runInContext(['shortPlayerName','nameIn'].map(functionSource).join('\n'),sandbox);
 const players=[{id:'a',name:'Ion Stan (254)'},{id:'b',name:'Ilie Stan (264)'},{id:'c',name:'Andrei Pop (279)'}];
 const before=JSON.stringify(players);
 assert.equal(sandbox.shortPlayerName(players[0],players),'Ion Stan');
 assert.equal(sandbox.shortPlayerName(players[2],players),'A. Pop');
 assert.equal(sandbox.nameIn({home:{players}},'home','b'),'Ilie Stan');
 assert.equal(JSON.stringify(players),before);
});

test('LOG-01 · the competition determines the venue, the side determines the score',()=>{
 const fixture=(id,competition,home)=>({
  id,competition,kind:competition==='league'?undefined:competition,day:1,seasonDay:1,status:'played',round:1,
  fixture:home?{home:C.USER,away:'other'}:{home:'other',away:C.USER},
  result:{h:3,a:1,...(competition==='league'?{}:{pen:{h:4,a:2},h:1,a:1,winner:home?C.USER:'other'})}
 });
 const fixtures=[fixture('a','national',true),fixture('b','international',false),fixture('c','league',true),fixture('d','league',false),
  {id:'e',competition:'national',kind:'national',day:2,seasonDay:2,status:'scheduled'},
  {id:'f',competition:'league',day:3,seasonDay:3,status:'scheduled',round:2}];
 const state={teams:[{id:'other',name:'FC Test'}]};
 const engine={USER:C.USER,calendar:()=>fixtures,calendarClock:()=>({day:1}),competitionRegion:()=>'',seasonNumber:()=>1};
 for(const en of [false,true]){
  const sandbox=vm.createContext({C:engine,tr:(ro,eng)=>en?eng:ro,competitionLabel:k=>k});
  vm.runInContext(['fixtureLocation','cc4CupFixtureKey','cc4CupRoundMap','cc2OwnEvents'].map(functionSource).join('\n'),sandbox);
  const rows=sandbox.cc2OwnEvents(state);
  assert.equal(rows.length,6);
  assert.ok(rows[0].label.endsWith(en?'Neutral venue':'Teren neutru'));
  assert.ok(rows[1].label.endsWith(en?'Neutral venue':'Teren neutru'));
  assert.ok(rows[0].pen.endsWith('4–2'));
  assert.ok(rows[1].pen.endsWith('2–4'));
  assert.ok(rows[2].label.endsWith(en?'Home':'Acasă'));
  assert.ok(rows[3].label.endsWith(en?'Away':'Deplasare'));
  assert.equal(rows[2].score,'3–1');
  assert.equal(rows[3].score,'1–3');
  for(const row of rows.slice(4))assert.doesNotMatch(row.label,/Acasă|Home|Away|Deplasare|Teren neutru|Neutral venue/);
 }
});

test('LOG-02 · missing players lead the right list and the alert clears after confirmation',()=>{
 const s=make(),all=C.registration(s).lists.league;
 const missing=state=>store.view(state,'briefing').messages.filter(m=>m.kind==='availability');
 const view=ui();
 for(const n of [1,2]){
  const state=C.command(s,{type:'registration-set',competition:'league',ids:all.slice(0,-n)});
  const before=C.pack(state),messages=missing(state);
  assert.equal(messages.length,n);
  const {label,detail,link}=view.availabilityPriority(state,messages);
  assert.equal(label,'Campionat · '+(all.length-n)+'/24');
  assert.match(detail,/până la E3/);
  assert.ok(link.includes('data-r24121-id="'+messages[0].playerId+'"'));
  assert.match(link,/data-r24121-competition="league".*Editează/);
  const html=view.registrationPanel(state);
  assert.equal(html.match(/data-r247d4-player="([^"]+)"/)[1],messages[0].playerId);
  assert.match(html,/data-r23-act="registration-set"/);
  assert.equal(C.pack(state),before);
  assert.equal(missing(C.command(state,{type:'registration-set',competition:'league',ids:all})).length,0);
 }
 assert.match(view.registrationHint(12,20),/13/);
 assert.match(view.registrationHint(20,20),/plină/);
 assert.match(view.registrationHint(21,20),/1$/);
});

test('LOG-02 · deadlines follow the career schedule, temporary stops and rollover',()=>{
 const s={...make(),schedule:Array(38),globalEconomyVersion:1},view=ui();
 const at=(round,phase='ready',current=null)=>view.windowTiming({...s,round,phase,world:{current}});
 assert.equal(at(0).ranges,'1–6 / 20–24');
 assert.equal(at(5).end,'E6');
 assert.equal(at(5,'half').start,'din E20');
 assert.equal(at(6,'report').start,'din E20');
 assert.equal(at(19,'report').start,'după raport');
 assert.equal(at(19,'ready',{}).start,'după cupă');
 assert.equal(at(19).end,'E24');
 assert.equal(at(23,'live').start,'din S2');
 assert.equal(at(30,'ready',{}).start,'din S2');
 assert.equal(at(38,'complete').start,'din S2');
 assert.equal(ui('en').windowTiming({...s,round:7}).start,'from R20');
 assert.equal(view.windowTiming({...s,schedule:Array(4)}).ranges,'1–2 / 3–4');
});

test('LOG-02 · injuries and suspensions preserve player and filtered squad routes',()=>{
 const s=make(),view=ui(),p=C.user(s).players[0];
 const injury={kind:'availability',name:p.name,playerId:p.id,injuryDays:5,recoveryDay:367};
 const single=view.availabilityPriority(s,[injury]);
 assert.match(single.detail,/S2 · Ziua 2/);
 assert.match(single.link,/context="player"/);
 const group=view.availabilityPriority(s,[injury,{kind:'availability',suspended:true}]);
 assert.match(group.detail,/Suspendare/);
 assert.match(group.link,/context="squad".*id="unavailable"/);
 const mixed=view.availabilityPriority(s,[injury,{kind:'availability',registered:false,playerId:'absent'}]);
 assert.match(mixed.link,/context="registration".*id="absent".*context="squad"/);
});
