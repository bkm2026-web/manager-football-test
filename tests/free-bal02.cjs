// BAL-02: opt-in at foundation, deterministic match journals and optional advice.
const assert=require('node:assert/strict');
const {test}=require('node:test');
const fs=require('node:fs');
const C=require('../js/r23-career'),M=require('../js/r23-match');
const base={country:'ROU',manager:'QA',name:'Test Club',color:'#114433',seed:42,
 inauguralWorldVersion:1,nationalBlockVersion:5,globalCapitalVersion:1,globalEconomyVersion:1,
 clubAppealVersion:1,tacticDepthVersion:1,balanceCD:1};
const career=(seed=42)=>C.createCurrent({...base,seed,tacticalContextVersion:1});
const go=(s,type,p={})=>C.commandCurrent(s,{type,...p});
const next=s=>C.commandCurrent(s,C.simulationStep(s).action||C.progression(s).action);
function ready(s){
 for(let i=0;i<20&&!C.fixture(s);i++)s=next(s);
 assert.ok(C.fixture(s));return s;
}
const ui=fs.readFileSync(__dirname+'/../js/r23-manager-ui.js','utf8');
const slice=(from,to)=>{const a=ui.indexOf(from),b=ui.indexOf(to,a);assert.ok(a>=0&&b>a);return ui.slice(a,b);};
function dialog(language){
 return Function('C','M','tr',`
  const cupActive=s=>s.world?.current;
  ${slice('const esc=v=>','const role=r=>')}
  ${slice('const optLabel=', 'const countryLabel=')}
  ${slice('const button=(action,','const notice=')}
  ${slice('function fixtureLocation(', 'function matchVenue(')}
  ${slice('function ax02OpponentContext(', 'function ax02Readiness(')}
  return {scout,ax02Proposal,apply:async(s,b,commit)=>{
    const current={state:s},tab='match',a='ax02-apply';
    ${slice("if(a==='ax02-apply')","if(a==='prepare-shape')")}
  }};
 `)(C,M,(ro,en)=>language==='ro'?ro:en);
}
test('BAL-02: existing careers, version guards and mid-match replay',()=>{
 assert.throws(()=>C.createCurrent({...base,tacticalContextVersion:2}),/tacticalContextVersion/);
 assert.throws(()=>C.createCurrent({...base,balanceCD:undefined,tacticalContextVersion:1}),/tacticalContextVersion/);
 const legacy=ready(C.createCurrent(base));
 assert.equal(C.opponentForecast(legacy,C.opponent(legacy)).gap,undefined);
 assert.equal(go(legacy,'kickoff',{mode:'step'}).match.tacticalContextVersion,undefined);
 const s=ready(career()),live=go(s,'kickoff',{mode:'step'}),restored=C.unpack(C.pack(live));
 assert.equal(restored.tacticalContextVersion,1);
 assert.equal(restored.match.tacticalContextVersion,1);
 const result=M.advance(restored.match,'full');
 M.validateBasic(result);
 assert.deepEqual(result,M.advance(live.match,'full'));
 assert.throws(()=>M.validateBasic({...result,tacticalContextVersion:2}));
 assert.throws(()=>C.pack({...live,tacticalContextVersion:undefined}));
 assert.throws(()=>C.pack({...live,balanceCD:undefined}));
});
test('BAL-02: three alternatives, no automatic changes, apply only a current suggestion',async()=>{
 const ro=dialog('ro'),en=dialog('en');
 const s=ready(career(1)),original=C.pack(s),x=C.opponentForecast(s,C.opponent(s));
 const old={...s.tactics,mentality:'defensive',line:'high'};
 for(const [gap,mentality,line] of [[4,'attacking','high'],[-4,'defensive','low'],[-2,'balanced','mid'],[2,'balanced','mid']]){
  const p=ro.ax02Proposal(old,x.plan,gap);
  assert.equal(p.patch.mentality,mentality);assert.equal(p.patch.line,line);
  assert.deepEqual(Object.keys(p.patch).sort(),['line','mentality','press','tempo']);
  assert.ok(!ro.ax02Proposal({...old,...p.patch},x.plan,gap)?.patch);
 }
 assert.equal(ro.ax02Proposal(old,x.plan,undefined)?.patch,undefined);
 const prepared=go(s,'plan',{plan:{...old,width:'wide',build:'direct'}});
 const html=ro.scout(prepared),value=html.match(/data-ax02-key="context" data-ax02-value="([^"]+)"/)?.[1];
 assert.ok(value);assert.match(html,/Aplică tactica/);assert.match(en.scout(prepared),/Apply tactic/);
 assert.equal(C.pack(s),original);
 const b={dataset:{ax02Key:'context',ax02Value:value}};
 let applied;
 await ro.apply(prepared,b,(a,confirmation)=>{assert.equal(confirmation,undefined);applied=C.commandCurrent(prepared,a);});
 assert.equal(applied.tactics.mentality,value);
 assert.equal(applied.tactics.width,'wide');assert.equal(applied.tactics.build,'direct');
 assert.deepEqual(applied.lineup,prepared.lineup);
 assert.equal(M.shapeOf(applied.tactics),M.shapeOf(prepared.tactics));
 await ro.apply(applied,b,()=>assert.fail('stale button'));
});
test('BAL-02: appointments retain the manager’s chosen mentality and line after reload',()=>{
 for(const abroad of [false,true]){
  let s=career();
  const club=C.managerJobs(s).offers.find(o=>!!o.country===abroad).id;
  s=go(s,'manager-sign',{club});s=go(s,'manager-plan',{plan:'protect'});
  for(let i=0;i<16&&!s.coaching.live;i++){
   if(!abroad&&!s.schedule[s.round].some(f=>f.home===club||f.away===club)){s=next(s);continue;}
   if(!abroad&&s.phase!=='ready'){s=next(s);continue;}
   s=go(s,'manager-live',{step:'start',minute:0});
  }
  const m=C.unpack(C.pack(s)).coaching.live;
  const side=m.home.id===club?m.home:m.away;
  assert.equal(side.plan.mentality,'defensive');assert.equal(side.plan.line,'low');
  assert.equal(m.tacticalContextVersion,1);M.validateBasic(m);
 }
});
test('BAL-02: cup advice targets only the cup plan, and the match survives save and reload',async()=>{
 let s=career();
 for(let i=0;i<100&&s.world?.current?.status!=='ready';i++)s=next(s);
 const c=s.world.current,ui=dialog('ro');
 assert.equal(c.status,'ready');
 const button=ui.scout(s,true).match(/data-ax02-key="context" data-ax02-value="([^"]+)"/);
 assert.ok(button);
 let prepared;
 await ui.apply(s,{dataset:{ax02Key:'context',ax02Value:button[1]}},a=>{
  assert.equal(a.type,'cup-plan');prepared=C.commandCurrent(s,a);
 });
 assert.deepEqual(prepared.tactics,s.tactics);
 assert.equal(prepared.world.current.plan.mentality,button[1]);
 const live=go(prepared,'cup-kickoff',{mode:'step'});
 const m=C.unpack(C.pack(live)).world.current.match;
 assert.equal(m.tacticalContextVersion,1);
 assert.equal(m[m.home.id===C.USER?'home':'away'].plan.mentality,button[1]);
 M.validateBasic(m);
});

test('BAL-02: coordination is bounded and symmetric, with no free edge for equal sides',()=>{
 const src=fs.readFileSync(__dirname+'/../js/r23-match.js','utf8');
 const edge=Function('clamp',src.slice(src.indexOf('function coordinatedEdge('),src.indexOf('function tacticEdge('))+'return coordinatedEdge;')(M.clamp);
 const high={mentality:'attacking',line:'high'},low={mentality:'defensive',line:'low'},mid={mentality:'balanced',line:'mid'};
 for(const plan of [low,mid,high])assert.equal(edge(plan,mid,0),0);
 for(const d of [4,10,50]){
  assert.equal(edge(high,mid,-d),0);assert.equal(edge(low,mid,d),0);
  assert.equal(edge(mid,mid,d),0);assert.equal(edge({...high,line:'mid'},low,d),0);
  assert.equal(edge(high,mid,d),edge(low,high,-d));
  assert.ok(edge(low,high,-d)>edge(low,low,-d));
  assert.ok(edge(high,mid,d)>0&&edge(high,mid,d)<=.055);
 }
});

test('BAL-02: light work restores energy but only builds sharpness up to 70, including individual sessions',()=>{
 function session(version,mode,initial,individual=false){
  let s=version?career():C.createCurrent(base);
  const id=C.user(s).players.find(p=>!s.lineup.includes(p.id)).id;
  s=individual?go(s,'player-intensity',{id,intensity:mode}):go(s,'team-intensity',{intensity:mode});
  for(let day=0;day<7;day++)s=go(s,'training-week',{day,session:'technical'});
  s.squad.players[id].training.sharpness=initial;
  const first=s.squad.trainingEvolution.throughDay;
  for(let i=0;i<20&&s.squad.trainingEvolution.throughDay===first;i++)s=next(s);
  assert.ok(s.squad.trainingEvolution.throughDay>first);
  const player=C.user(s).players.find(p=>p.id===id);
  return {sharpness:s.squad.players[id].training.sharpness,energy:player.energy};
 }
 const light=session(true,'light',70),old=session(false,'light',70),normal=session(true,'normal',70);
 assert.equal(light.sharpness,70);
 assert.ok(old.sharpness>70&&normal.sharpness===old.sharpness);
 assert.equal(old.energy,light.energy);
 assert.ok(normal.energy<light.energy);
 assert.equal(session(true,'light',65,true).sharpness,70);
 assert.ok(session(true,'light',90).sharpness>70);
});
