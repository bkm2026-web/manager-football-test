import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const ui=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
// FR04A: check exact dispatch cases, not arbitrary mentions of an action in a handler.
function section(start,end){
 const i=ui.indexOf(start),j=ui.indexOf(end,i+start.length);
 assert.ok(i>=0&&j>i,'Missing action handler: '+start);
 return ui.slice(i,j);
}
function cases(source){
 return new Set([...source.matchAll(/\ba==='([a-z][a-z0-9-]*)'/g),...source.matchAll(/\bdataset\.r23Act==='([a-z][a-z0-9-]*)'/g)].map(m=>m[1]).concat([...source.matchAll(/\[((?:'[a-z][a-z0-9-]*',?)+)\]\.includes\(a\)/g)].flatMap(m=>[...m[1].matchAll(/'([^']+)'/g)].map(x=>x[1]))));
}
function actions(helper,attr){
 return new Set([...ui.matchAll(new RegExp('\\b'+helper+"\\('([a-z][a-z0-9-]*)'",'g')),...ui.matchAll(new RegExp(attr+'="([a-z][a-z0-9-]*)"','g'))].map(m=>m[1]));
}
test('FR04A: literal and dynamic career actions have explicit dispatch cases',()=>{
 const dispatch=section("panel.addEventListener('click',async e=>{const b=e.target.closest('[data-r23-act]')","panel.addEventListener('pointerdown'");
 const entry=section("entry.addEventListener('click'","panel.addEventListener('submit'");
 const known=actions('button','data-r23-act');
 // These are the non-literal button expressions used by the current renderers.
 // An unfamiliar expression requires classification; do not silently ignore it.
 const dynamic={
  "t.agreed?'market-confirm':'market-counter'":['market-confirm','market-counter'],
  "o.clubId?'market-buy':'market-free'":['market-buy','market-free'],
  a:['cup-kickoff','kickoff'],
  "cup?a:'start'":['cup-kickoff','start'],
  action:['cup-advance','advance'],
  "cup?'cup-advance':'coach-step'":['cup-advance','coach-step'],
  "q.compact?'storage-standard':'storage-compact'":['storage-standard','storage-compact'],
  "v.external?'club-home':job?'manager-back':'close'":['club-home','manager-back','close']
 };
 assert.match(ui,/function spatialKickoff\(cup\)\{const a=cup\?'cup-kickoff':'kickoff';/);
 assert.match(ui,/function matchControls\(s,t,cup\)\{const action=cup\?'cup-advance':'advance',/);
 const expressions=new Set([...ui.matchAll(/\bbutton\((?!')[^,\n]{1,120},/g)].map(m=>m[0].slice(7,-1)));
 for(const expr of expressions){
  assert.ok(Object.hasOwn(dynamic,expr),'Unclassified dynamic action: '+expr);
  for(const name of dynamic[expr])known.add(name);
 }
 const panelCases=cases(dispatch),entryCases=cases(entry);
 assert.ok(known.size>=60,'Unexpectedly small action inventory');
 for(const name of ['open','manage','google-connect'])assert.ok(entryCases.has(name),'Missing entry route '+name);
 // Prefix routes (`a.startsWith('office-')`) hand a whole family to one dedicated handler.
 const prefixes=[...dispatch.matchAll(/\ba\.startsWith\('([a-z][a-z0-9-]*-)'\)/g)].map(m=>m[1]);
 const routed=name=>prefixes.some(prefix=>name.startsWith(prefix));
 // STAB-02: self-contained dialogs (FREE-04.21 head-to-head) dispatch their own buttons via `d.onclick` reading dataset.r23Act.
 const dialogCases=new Set([...ui.matchAll(/\.onclick=(?:async )?e=>\{\s*const a=e\.target\.closest\('button'\)\?\.dataset\.r23Act;([\s\S]*?)\n\s*\};/g)].flatMap(m=>[...cases(m[1])]));
 assert.ok(dialogCases.has('direct-close')&&dialogCases.has('direct-local'),'Head-to-head dialog handler not found');
 assert.deepEqual([...known].filter(name=>name==='open'||name==='manage'?!entryCases.has(name):!panelCases.has(name)&&!routed(name)&&!dialogCases.has(name)),[]);
 console.log('FR04A career action inventory:',known.size,'unique commands,',expressions.size,'dynamic expressions');
});
test('FR04A: Competition Center rendered actions have explicit dispatch cases',()=>{
 const dispatch=section("panel.addEventListener('click',e=>{const b=e.target.closest('[data-mfw129-action]')","panel.addEventListener('click',");
 const known=actions('competitionButton','data-mfw129-action');
 const dynamic=[...ui.matchAll(/\bcompetitionButton\((?!')[^,\n]{1,120},/g)].map(m=>m[0].slice('competitionButton('.length,-1));
 // The only non-literal occurrence is the helper declaration.
 assert.deepEqual(dynamic,['action']);
 assert.ok(known.size>=15);
 const routes=cases(dispatch);
 assert.deepEqual([...known].filter(name=>!routes.has(name)),[]);
 console.log('FR04A competition action inventory:',known.size,'unique commands');
});
test('FR01B: historic cup links always open competition data, not a match',()=>{
 const start=ui.indexOf('function fr01ContextDestination('),end=ui.indexOf('function fr01RevealFocus(',start);
 const route=new Function(ui.slice(start,end)+';return fr01ContextDestination;')();
 assert.equal(route('cup'),'table');assert.equal(route('finance'),'finance');assert.equal(route('captain'),'squad');assert.equal(route('sponsor'),'club');assert.equal(route('unknown'),null);
 assert.doesNotMatch(ui,/if\(sameCup\)destination='match'/);
 assert.match(ui,/history\?\.find\(h=>h.season===options.season\)/);
 // Execute the current route rather than matching the pre-NEWS-02 object literal.
 const from=ui.indexOf('function competitionContextRoute('),to=ui.indexOf('// AX11:',from);
 assert.ok(from>=0&&to>from);
 const center={},levels=[],state={country:'ROU',tier:1,competitionBasic:{}};
 const C={competitionRegion:code=>code==='BRA'?'south-america':'europe',seasonNumber:()=>10,leagueView:()=>({source:'foreignArchive'})};
 const cat={countries:[{code:'ROU'},{code:'BRA'}]};
 const select=new Function('C','cat','competitionRegions','competitionSetLevel','competitionCenterState',ui.slice(from,to)+';return competitionContextRoute;')(C,cat,['europe','south-america'],(_s,level)=>levels.push(level),center);
 select(state,'cup',{competition:'national',season:7});
 assert.deepEqual(center,{kind:'national',country:'ROU',region:'europe',year:7,view:'matches',round:null});
 select(state,'international-cup',{competition:'elite',id:'south-america',season:8,round:4});
 assert.deepEqual(center,{kind:'elite',country:'BRA',region:'south-america',year:8,view:'matches',round:4});
 select(state,'international-cup',{competition:'club-world',season:9,round:3});
 assert.deepEqual(center,{kind:'club-world',country:'ROU',region:'europe',year:9,view:'matches',round:3});
 select(state,'foreign-league',{id:'BRA',season:9});
 assert.equal(center.country,'BRA');assert.equal(center.year,9);assert.equal(center.kind,'senior');assert.equal(center.tier,1);assert.equal(center.view,'table');
 assert.deepEqual(levels,['national','continental','world','national']);
});
test('FR01B: context focus reveals workspace and maps compact select to visible trigger',()=>{
 const start=ui.indexOf('function fr01RevealFocus('),end=ui.indexOf('function openContext(',start);
 const trace=[];
 const target={classList:{contains:()=>false},closest:()=>null,getClientRects:()=>[1],matches:()=>true,focus:()=>trace.push('focus'),scrollIntoView:()=>trace.push('scroll')};
 const el={matches:q=>q.includes('select'),closest:()=>null,classList:{contains:k=>k==='r251031-native-select'},nextElementSibling:target,disabled:false};
 const focus=new Function('root',ui.slice(start,end)+';return fr01RevealFocus;')({MFWWorkspace:{reveal:e=>trace.push(e===el?'reveal-select':'reveal-target')}});
 assert.equal(focus(el),true);assert.deepEqual(trace,['reveal-select','reveal-target','focus']); // document-wide scroll is intentionally forbidden
 target.getClientRects=()=>[];el.getClientRects=()=>[];assert.equal(focus(el),false);
});

test('CPX-06B: contextual scrolling stays inside the real workspace',()=>{
 const start=ui.indexOf('function cpxScrollWithinWorkspace('),end=ui.indexOf('function openContext(',start);
 assert.ok(start>=0&&end>start);
 const boundary={scrollTop:99},owner={parentElement:boundary,scrollHeight:500,clientHeight:100,clientTop:0,scrollTop:0,getBoundingClientRect:()=>({top:20})};
 const target={parentElement:owner,closest:q=>q==='.r2482-screen'?boundary:null,getBoundingClientRect:()=>({top:140,bottom:184,height:44}),scrollIntoView:()=>assert.fail('Must not scroll the document')};
 const scroll=new Function('getComputedStyle',ui.slice(start,end)+';return cpxScrollWithinWorkspace;')(()=>({overflowY:'auto'}));
 scroll(target);assert.equal(owner.scrollTop,66);assert.equal(boundary.scrollTop,99);
});

test('FR04B: list position stays with its own filter and sort, including horizontal scroll',()=>{
 const source=section('function ax15ListKey(){','// Store launcher names');
 const make=new Function('ax15VisibleList',source+`
 let tab='squad',squadFilter='all',squadSort='position',marketView='club',marketFilter='all',marketSort='gain',ax05Goal='all',slotId=1;
 const ax15ListPositions=new Map(),cx2InboxFilters=new Map();
 return {capture:ax15CaptureList,restore:ax15RestoreList,key:ax15ListKey,squad(filter,sort){tab='squad';squadFilter=filter;squadSort=sort;},market(view,filter,sort,goal){tab='market';marketView=view;marketFilter=filter;marketSort=sort;ax05Goal=goal;},inbox(filter){tab='messages';cx2InboxFilters.set(slotId,filter);}};
 `);
 const list={dataset:{},scrollTop:0,scrollLeft:0},q=make(()=>list);
 const set=(top,left)=>{list.scrollTop=top;list.scrollLeft=left;};
 const position=()=>[list.scrollTop,list.scrollLeft];
 q.restore();assert.deepEqual(position(),[0,0]);set(180,42);q.capture();
 q.squad('DEF','position');q.restore();assert.deepEqual(position(),[0,0]);set(50,5);q.capture();
 q.squad('all','quality');q.restore();assert.deepEqual(position(),[0,0]);
 q.squad('all','position');q.restore();assert.deepEqual(position(),[180,42]);
 q.squad('DEF','position');q.restore();assert.deepEqual(position(),[50,5]);
 q.market('club','all','gain','all');q.restore();assert.deepEqual(position(),[0,0]);set(300,90);q.capture();
 for(const args of [['free','all','gain','all'],['club','DEF','gain','all'],['club','all','quality','all'],['club','all','gain','budget']]){q.market(...args);q.restore();assert.deepEqual(position(),[0,0]);}
 q.market('club','all','gain','all');q.restore();assert.deepEqual(position(),[300,90]);
 q.inbox('all');q.restore();set(25,0);q.capture();q.inbox('unread');q.restore();assert.deepEqual(position(),[0,0]);q.inbox('all');q.restore();assert.deepEqual(position(),[25,0]);
});

test('CX-FLOW-02: own standings resets archived selection and renders once',()=>{
 const from=ui.indexOf('function competitionNavigateAnchor('),to=ui.indexOf('function competitionContextRoute(',from);
 assert.ok(from>=0&&to>from);
 const center={country:'BRA',tier:2,year:7,kind:'elite',view:'matches',more:'history'},renders=[],focuses=[];
 const content={scrollTop:99,querySelector:()=>null,focus:o=>focuses.push(o)};
 const panel={querySelector:q=>q==='[data-mfw129-content]'?content:null};
 const route=new Function('C','panel','competitionCenterState','competitionSetLevel','render', 'let compactOpen=null;'+ui.slice(from,to)+';return competitionNavigateAnchor;')({seasonNumber:()=>10},panel,center,(_s,level)=>{center.level=level;},()=>renders.push(1));
 assert.equal(route({country:'ROU',tier:1,competitionBasic:{}},'r24101-table'),true);
 assert.deepEqual(center,{country:'ROU',tier:1,year:10,kind:'senior',view:'table',more:'overview',level:'national'});
 assert.equal(renders.length,1);assert.equal(content.scrollTop,0);assert.deepEqual(focuses,[{preventScroll:true}]);
 assert.equal(route({country:'ROU',tier:1},'r24101-table'),false);
 assert.equal(renders.length,1);
});
test('CX-FLOW-02: Finance overview selects cash and resets only scroll positions',()=>{
 const from=ui.indexOf('function financeOverview('),to=ui.indexOf('function openContext(',from);
 assert.ok(from>=0&&to>from);
 const calls=[],title={focus:x=>calls.push(['focus',x])},body={scrollTop:80},page={scrollTop:45};
 const summary={scrollTop:29,closest:()=>page,querySelector:()=>title};
 const layout={_mfwSelectPage:id=>calls.push(['page',id]),querySelector:()=>body};
 const screen={scrollTop:10,querySelector:q=>q==='.r24120-finance-summary'?summary:layout};
 const go=new Function('panel','root',ui.slice(from,to)+';return financeOverview;')({querySelector:()=>screen},{MFWWorkspace:{reveal:x=>calls.push(['reveal',x===summary])}});
 assert.equal(go(),true);
 assert.deepEqual(calls,[['page','0'],['reveal',true],['focus',{preventScroll:true}]]);
 assert.deepEqual([body.scrollTop,page.scrollTop,summary.scrollTop,screen.scrollTop],[0,0,0,0]);
});

test('CX-FLOW-03: Market empty states distinguish no watches, filters and absent offers',()=>{
 const from=ui.indexOf('function marketEmptyState('),to=ui.indexOf('function basicMarketPanel(',from);
 assert.ok(from>=0&&to>from);
 const empty=new Function('notice','tr','contextLink','button',ui.slice(from,to)+';return marketEmptyState;')(x=>x,(_ro,en)=>en,(kind,label)=>'route:'+kind+':'+label,(action,label,_primary,attrs)=>'action:'+action+':'+label+':'+attrs);
 assert.match(empty('watch',0,false,false),/data-mfw-market-empty="watch".*route:market:Browse players/);
 assert.match(empty('club',0,true,false),/data-mfw-market-empty="filter".*action:market-need:Reset filters:data-position="all"/);
 assert.equal(empty('watch',2,false,true),'');
 assert.match(empty('free',0,false,false),/data-mfw-market-empty="no-offers"/);
 assert.doesNotMatch(empty('free',0,false,false),/Reset filters/);
});
test('CX-FLOW-03: archive context scrolls the Market body, never its ancestors',()=>{
 const from=ui.indexOf('function fr01RevealFocus('),to=ui.indexOf('function financeOverview(',from);
 const owner={scrollTop:0,scrollLeft:8,clientTop:0,clientHeight:100,getBoundingClientRect:()=>({top:20})};
 let focusCount=0,globalScroll=0;
 const target={matches:()=>false,closest:q=>q.startsWith('[data-mfw-ai-deal]')?{closest:()=>owner}:null,querySelector:()=>null,classList:{contains:()=>false},getClientRects:()=>[1],getBoundingClientRect:()=>({top:145,bottom:175,height:30}),focus:()=>focusCount++,scrollIntoView:()=>globalScroll++};
 const reveal=new Function('root',ui.slice(from,to)+';return fr01RevealFocus;')({});
 assert.equal(reveal(target),true);
 assert.equal(owner.scrollTop,59);assert.equal(owner.scrollLeft,0);assert.equal(focusCount,1);assert.equal(globalScroll,0);
});

test('CX-FLOW-05: explicit Finance deadline selects the overview even when both panes are visible',()=>{
 const from=ui.indexOf('function financeOverview('),to=ui.indexOf('function openContext(',from);
 assert.ok(from>=0&&to>from);
 const calls=[],calculation={open:false},due={hidden:false,querySelector:q=>q==='[data-due-calculation]'?calculation:null},summary={hidden:false,querySelector:q=>q==='[data-r24121-due]'?due:null};
 const layout={_mfwSelectPage:id=>calls.push(['select',id])};
 const screen={querySelector:q=>q==='.r24120-finance-summary'?summary:layout};
 const go=new Function('panel','root','fr01RevealFocus',ui.slice(from,to)+';return financeOverview;')({querySelector:()=>screen},{MFWWorkspace:{reveal:x=>calls.push(['reveal',x===summary])}},x=>{calls.push(['focusDue',x===due]);return true;});
 assert.equal(go(true),true);
 assert.deepEqual(calls,[['select','0'],['reveal',true],['focusDue',true]]);
 assert.equal(calculation.open,true,'LOG-03 opens the calculation for an explicit due-date alert');
 assert.match(ui,/if\(kind==='finance'&&financeOverview\(options.id!=='summary'\)\)return;/);
});

test('CX-FLOW-06: primary Market history sections bypass modal compaction',()=>{
 const from=ui.indexOf('function inlineMarketHistory('),to=ui.indexOf('function compactLayout(',from);
 assert.ok(from>=0&&to>from);
 const classify=new Function(ui.slice(from,to)+';return inlineMarketHistory;')();
 const make=matched=>{const added=[];return {added,el:{matches:q=>{assert.equal(q,'#r24121-market-history,[data-r247d2-ai-history]');return matched;},classList:{add:k=>added.push(k)}}};};
 for(const label of ['own club deals','AI exchanges']){
  const x=make(true);assert.equal(classify('market',x.el),true,label);assert.deepEqual(x.added,['mfw-market-history-section']);
 }
 const other=make(false);assert.equal(classify('market',other.el),false);assert.deepEqual(other.added,[]);
 const club=make(true);assert.equal(classify('club',club.el),false);assert.deepEqual(club.added,[]);
 const loop=ui.slice(ui.indexOf('for(const [i,el] of direct.entries())'),ui.indexOf(' if(main){main.classList.add'));
 assert.ok(loop.includes('if(inlineMarketHistory(page,el))continue;'));
 assert.ok(loop.indexOf('if(inlineMarketHistory(page,el))continue;')<loop.indexOf('compactSection(el,key,title)'));
});

test('DESIGN-02: profile progress decoration uses only existing finite percentages',()=>{
 const from=ui.indexOf('function profileMetricAttrs('),to=ui.indexOf('function playerProfileOverview(',from);
 assert.ok(from>=0&&to>from);
 const decorate=new Function(ui.slice(from,to)+';return profileMetricAttrs;')();
 for(const kind of ['energy','form','morale'])for(const value of [0,42,99,100]){
  assert.equal(decorate(kind,value),' data-mfw-player-kpi="'+kind+'" style="--mfw-kpi-value:'+value+'%"');
 }
 for(const value of [-1,101,NaN,Infinity,null,'42'])assert.equal(decorate('energy',value),'');
 assert.equal(decorate('potential',99),'');
});
test('DESIGN-02: existing player profile values remain visible in both languages',()=>{
 const from=ui.indexOf('function profileMetricAttrs('),to=ui.indexOf('function referencePlayers(',from);
 const p={id:'p1',energy:74.6,apps:5,goals:2,minutes:300},q={players:{p1:{form:61,morale:83,expires:9,wage:500,focus:'team',progress:12}},teamFocus:'fitness'};
 const ready={eligible:true,competition:'League',detail:'Available'};
 for(const lang of ['ro','en']){
  const view=new Function('C','tr','esc','euro','focusLabel',ui.slice(from,to)+';return playerProfileOverview;')({marketLoan:()=>null,seasonNumber:()=>8},(ro,en)=>lang==='ro'?ro:en,String,String,String);
  const html=view({},p,q,ready);
  for(const [kind,value,label] of [['energy',75,lang==='ro'?'Energie':'Energy'],['form',61,lang==='ro'?'Formă':'Form'],['morale',83,lang==='ro'?'Moral':'Morale']]){
   assert.ok(html.includes('data-mfw-player-kpi="'+kind+'" style="--mfw-kpi-value:'+value+'%"><small>'+label+'</small><b>'+value+'%</b>'));
  }
  const limited=view({},p,null,ready);
  assert.ok(limited.includes('data-mfw-player-kpi="energy"'));
  assert.ok(!limited.includes('data-mfw-player-kpi="morale"')&&!limited.includes('data-mfw-player-kpi="form"'));
 }
});

test('DESIGN-03: canvas preserves actual frame positions, number, ball, score and progress',()=>{
 const source=section('function drawMatchPlayer(','function spatialChoices(');
 const draw=new Function('root','tr',source+';return drawSpatial;')({devicePixelRatio:1},(ro,en)=>en);
 const calls=[],nodes={};const ctx=new Proxy({},{
  get:(o,k)=>k in o?o[k]:(...args)=>{calls.push([k,...args]);if(/^create(?:Linear|Radial|Conic)Gradient$|^createPattern$/.test(k))return {addColorStop(){}};if(k==='measureText')return {width:String(args[0]??'').length*7};},
  set:(o,k,v)=>(o[k]=v,true)
 });
 const frame={positions:{home:[{id:'a',at:[110,300],role:'GK',slot:0},{id:'b',at:[300,200],role:'MID',slot:5}],away:[{id:'c',at:[890,300],role:'GK',slot:0},{id:'d',at:[700,400],role:'FWD',slot:10}]},from:[300,200],to:[700,400],actor:'b',target:'d',side:'home',kind:'pass',ok:true,score:[0,0],minute:5};
 const p={canvas:{width:0,height:0,getBoundingClientRect:()=>({width:700,height:400})},ctx,m:{},frames:[frame],i:0,palette:{home:'#123456',away:'#efefff'},names:{b:'Player B'},userSide:'home',kit:{pattern:'vertical'},trim:'#abcdef',host:{dataset:{},querySelector:k=>nodes[k]??=({textContent:''})}};
 const snapshot=JSON.stringify(frame);
 draw(p,.5);
 assert.equal(JSON.stringify(frame),snapshot);
 // Figures are drawn in local coordinates: each shirt number follows a translate to the saved frame position,
 // with one shared vertical offset for the chest (no per-player drift).
 const numbers=calls.map((x,i)=>[x,i]).filter(([x])=>x[0]==='strokeText').map(([x,i])=>{const t=calls.slice(0,i).filter(c=>c[0]==='translate'&&(c[1]||c[2])).at(-1);return [x[1],t[1],t[2]];}).sort((a,b)=>a[1]-b[1]);
 assert.deepEqual(numbers.map(([n,x])=>[n,x]),[['1',110],['6',300],['11',700],['1',890]]);
 const want={110:300,300:200,700:400,890:300},offsets=new Set(numbers.map(([,x,y])=>Math.round((y-want[x])*100)/100));
 assert.equal(offsets.size,1);assert.ok(Math.abs([...offsets][0])<20);
 assert.ok(calls.some(x=>x[0]==='arc'&&x[1]===500&&x[2]===300&&x[3]===6.5),'saved ball interpolation missing');
 assert.equal(nodes['[data-mfw109-frame]'].textContent,'5′ · Player B · Pass');
 assert.equal(nodes['[data-mfw109-progress]'].textContent,'1/1');
 assert.equal(nodes['[data-mfw109-result]'].textContent,'0 – 0');
 draw({...p,frames:[]},0);
 assert.equal(nodes['[data-mfw109-progress]'].textContent,'0/0');
});

test('DESIGN-04: saved scoreboard and replay are distinguished, home/away identity and controls preserved',()=>{
 const source=section('function replayIcon(','function mountSpatial(')+';'+section('function crowdText(','function crowdLine(');
 const board=new Function('crest','matchVenue','cupActive','C','BRAND','brandMark','tr','esc','spatialSpeed','spatialFocus','spatialWatch',source+';return spatialBoard;')(()=>'<i></i>',()=> 'Test Arena',()=>null,/* STAB-02: FREE-04.22 stands read the shared crowd model. */{USER:'user',userSide:()=>'away',matchCrowd:()=>({attendance:15000,capacity:20000,occupancy:75,estimated:true,level:1})},'MFW',()=>'<i>MFW</i>',(ro,en)=>en,s=>String(s).replaceAll('<','&lt;').replaceAll('"','&quot;'),2,false,'all');
 const m={home:{id:'rival',name:'Rival <FC>'},away:{id:'user',name:'My FC'}};
 for(const [t,phase,key,progress] of [[0,'LIVE','live',0],[45,'HALF-TIME','half',50],[90,'FULL-TIME','final',100]]){
  const html=board({},m,[2,1],phase,t);
  assert.equal(html.includes('data-final-replay'),t===90);
  assert.equal(html.includes('data-final-return'),t===90);
  assert.equal(html.includes('Test Arena'),t===90);
  assert.ok(html.includes('data-mfw-saved-minute="'+t+'" data-mfw-score-phase="'+key+'" style="--mfw-saved-progress:'+progress+'%"'));
  assert.ok(html.includes('data-mfw-score-team="away" data-mfw-score-own="true"'));
  assert.ok(html.includes('data-mfw-score-team="home" data-mfw-score-own="false"'));
  assert.ok(html.includes('Rival &lt;FC>'));
  assert.ok(html.includes('title="Saved score">2 – 1'));
  assert.ok(html.includes('class="mfw109-replay-tag" aria-hidden="true">Replay'));
  for(const key of ['data-mfw109-pitch','data-mfw109-frame','data-mfw109-result','data-mfw109-play','data-mfw109-speed','data-mfw109-restart','data-mfw109-watch="all"','data-mfw109-watch="highlights"','data-mfw109-focus','data-mfw109-progress'])assert.ok(html.includes(key),key);
 }
});
test('DESIGN-04: comparative mini-bars never invent data or equal shares',()=>{
 const source=section('function ax01Snapshot(','function ax01Flow(');
 const view=new Function('tr',source+';return ax01Snapshot;')((ro,en)=>en);
 const stats={home:{shots:3,onTarget:0,possession:60},away:{shots:1,onTarget:0,possession:40}};
 const snapshot=JSON.stringify(stats),html=view({},stats,30,'away');
 assert.ok(html.includes('data-mfw-own-side="away"'));
 assert.ok(html.includes('data-ax01-metric="shots" data-home="3" data-away="1" data-mfw-comparable="true" style="--mfw-home-share:75%"'));
 assert.ok(html.includes('data-ax01-metric="onTarget" data-home="0" data-away="0" data-mfw-comparable="false"><small>On target</small><b>0 – 0'));
 assert.ok(html.includes('data-ax01-metric="possession" data-home="60" data-away="40" data-mfw-comparable="true" style="--mfw-home-share:60%"'));
 const kickoff=view({},stats,0,'home');
 assert.ok(kickoff.includes('data-ax01-metric="possession" data-home="" data-away="" data-mfw-comparable="false"><small>Est. possession</small><b>—'));
 const missing=view({},{home:{shots:NaN,onTarget:-1},away:{shots:1,onTarget:2}},10,'home');
 assert.ok(!missing.includes('style="--mfw-home-share:'));
 assert.equal(JSON.stringify(stats),snapshot);
});

test('DESIGN-05: comparison distinguishes different settings from unknown data',()=>{
 const source=section('function tacticCompareState(','function scout(');
 const compare=new Function(source+';return tacticCompareState;')();
 assert.equal(compare('high','high'),'same');
 assert.equal(compare('high','low'),'different');
 assert.equal(compare('4-3-3','4-4-2'),'different');
 for(const a of [undefined,null,'','—',4])assert.equal(compare(a,'high'),'unknown');
});
test('DESIGN-05: formation miniature and draft refresh use actual selection without changing match data',()=>{
 const source=section('function formationPreview(','function spatialChoices(');
 const M={shapeOf:p=>p.formation,shapeRoles:f=>f==='4-4-2'?['GK',...Array(4).fill('DEF'),...Array(4).fill('MID'),...Array(2).fill('FWD')]:['GK',...Array(4).fill('DEF'),...Array(3).fill('MID'),...Array(3).fill('FWD')]};
 const {formationPreview,refreshTacticPresentation}=new Function('M','esc','role','tr',source+';return {formationPreview,refreshTacticPresentation};')(M,String,String,(ro,en)=>en);
 const plan={formation:'4-4-2'},before=JSON.stringify(plan),html=formationPreview(plan);
 assert.equal((html.match(/<i><\/i>/g)||[]).length,11);
 assert.ok(html.includes('data-mfw-shape-role="MID" data-count="4"'));
 assert.ok(html.includes('data-mfw-shape-role="FWD" data-count="2"'));
 const select={value:'high'},label={dataset:{mfwTacticBase:'low'},querySelector:()=>select},preview={dataset:{mfwShape:'4-3-3'}},summary={dataset:{},classList:{toggle:(k,v)=>summary.invalid=v}};
 const status={textContent:'2 pending edits',dataset:{mfwCxPending:'true'},classList:{contains:()=>true}};
 const host={querySelectorAll:()=>[label],querySelector:q=>q==='[data-mfw-formation-preview]'?preview:summary};
 refreshTacticPresentation(host,plan,status);
 assert.equal(label.dataset.mfwTacticPending,'true');
 assert.ok(preview.outerHTML.includes('data-mfw-shape="4-4-2"'));
 assert.equal(summary.textContent,status.textContent);assert.equal(summary.invalid,true);
 select.value='low';status.dataset.mfwCxPending='false';status.classList.contains=()=>false;
 refreshTacticPresentation(host,plan,status);
 assert.equal(label.dataset.mfwTacticPending,'false');
 assert.equal(summary.dataset.mfwCxPending,'false');assert.equal(summary.invalid,false);
 assert.equal(JSON.stringify(plan),before);
});

test('GSCM-04: financial status is plain, conservative and advisory; no duplicate warning or lost confirmation',()=>{
 const source=section('function financialHealth(','function askDecision(');
 for(const lang of ['ro','en']){
  const tr=(ro,en)=>lang==='ro'?ro:en,euro=n=>String(n)+' EUR';
  const {financialHealth,financialDecisionQuestion}=new Function('tr','euro',source+';return {financialHealth,financialDecisionQuestion};')(tr,euro);
  const f={balance:10000,reserve:2000,periodIncome:1500,operationsArrears:0,wageArrears:0},out={shortfall:0,low:8000,closing:12000};
  const before=JSON.stringify([f,out]);
  assert.equal(financialHealth(f,out).state,'stable');
  assert.equal(financialHealth({...f,balance:1500},out).state,'caution');
  assert.equal(financialHealth({...f,balance:100},out).state,'risk');
  assert.equal(financialHealth(f,{...out,shortfall:400,low:-400}).state,'risk');
  assert.equal(financialHealth({...f,wageArrears:1},out).state,'caution');
  assert.equal(financialHealth(f,{...out,low:1999}).state,'caution');
  assert.equal(financialDecisionQuestion(null,f,f,out,out,false),null);
  const prompt=financialDecisionQuestion('Existing confirmation',{...f,balance:0},f,{...out,shortfall:300,low:-300,closing:-100},out,true);
  assert.ok(prompt.startsWith('Existing confirmation\\n'.replace('\\n','\n')));
  assert.equal((prompt.match(lang==='ro'?/Risc financiar:/g:/Financial risk:/g)||[]).length,1);
  assert.ok(prompt.includes('0 EUR')&&prompt.includes('500 EUR'));
  assert.ok(prompt.length<230);
  const planned=financialDecisionQuestion('Existing confirmation',f,f,{...out,pendingCosts:420},out,true);
  assert.ok(planned.includes(lang==='ro'?'Întreținere suplimentară':'Extra upkeep for pending projects'));
  assert.ok(planned.includes('420 EUR'));
  assert.equal((planned.match(lang==='ro'?/Risc financiar:/g:/Financial risk:/g)||[]).length,1);
  assert.ok(!financialDecisionQuestion('Existing confirmation',f,f,{...out,pendingCosts:0},out,true).includes(lang==='ro'?'Întreținere suplimentară':'Extra upkeep for pending projects'));
  assert.equal(JSON.stringify([f,out]),before);
 }
});
