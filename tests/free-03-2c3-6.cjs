const M=require('../js/r23-match.js'),assert=require('node:assert/strict'),fs=require('node:fs');
const plan={...M.defaults,...M.advancedDefaults};
function game(seed,n=13){
 const team=id=>({id,name:id,players:Array.from({length:n},(_,i)=>({id:id+i,name:'P'+i,role:M.roles[i]||'MID',energy:100,minutes:0,defend:60,pass:65,pace:65,finish:60,save:60,stamina:70}))});
 const h=team('r23:club'),a=team('other'),xi=t=>t.players.slice(0,11).map(p=>p.id);
 const basic={blocked:[],restricted:[]};
 return M.advance(M.create(h,a,xi(h),xi(a),plan,plan,seed,{home:basic,away:basic},2,{version:1,calibration:1,spatial:1,managedId:h.id}),'live');
}
const ui=fs.readFileSync(__dirname+'/../js/r23-manager-ui.js','utf8');
const slice=(a,b)=>ui.slice(ui.indexOf(a),ui.indexOf(b));
const setup=Function('M',`
 const tr=a=>a,shortPlayerName=p=>p.name,planLabel=k=>k,optLabel=(k,v)=>v,dutyLabel=v=>v;
 let draftPlan=null,draftXI=null,draftSubs={},draftDuties={};
 ${slice('function liveDutyPlayers','function liveDutyRows')}
 ${slice('function moveLivePlayer','function liveBenchHTML')}
 ${slice('const liveMoves=new WeakMap','function renderLiveDecisions')}
 return (m,side)=>({
  stage:(a,b)=>draftXI=stageLiveMove(side,draftXI,a,b,draftSubs),
  set:(p,s,d)=>{draftPlan=p;draftSubs=s;draftDuties=d},
  items:()=>liveDecisions(m,side),
  undo:(kind,key)=>undoLiveDecision(side,liveDecisions(m,side).find(x=>x.kind===kind&&x.key===key)),
  state:()=>({draftPlan,draftSubs,draftXI,draftDuties})
 });
`)(M);
const m=game(42),s=m.home,inc=s.players[11].id;
const d=setup(m,s);
d.set({...s.plan,press:'high',formation:'4-4-2'},{1:inc},{[inc]:'attack',[s.xi[7]]:'support'});
d.stage(1,4);d.stage(5,6);
assert.equal(d.items().length,7);
assert.ok(d.undo('move',0));
assert.equal(d.state().draftSubs[1],inc);
assert.equal(d.state().draftXI[5],s.xi[6]);
assert.ok(d.undo('sub','1'));
assert.equal(d.state().draftDuties[inc],undefined);
assert.equal(d.state().draftDuties[s.xi[7]],'support');
d.undo('plan','formation');assert.equal(d.state().draftPlan.press,'high');
d.undo('plan','press');assert.equal(d.state().draftPlan,null);
d.undo('duty',s.xi[7]);d.undo('move',0);assert.deepEqual(d.items(),[]);
d.stage(1,2);d.stage(2,3);d.undo('move',0);
assert.equal(d.state().draftXI[1],s.xi[3]);
assert.equal(d.state().draftXI[2],s.xi[2]);
assert.match(ui,/if\(await commit\(\{type:a==='coach-step'.*?\)\)\{root.scrollTo\(0,0\);liveApplied\(m,applied\)/);
console.log('OK: independent undo, linked moves, duty cleanup, success-only receipt');
