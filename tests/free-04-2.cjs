const assert=require('node:assert/strict'),C=require('../js/r23-career'),L=require('../js/r24-local-session');
const db=new Map(),storage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)};
const slot=()=>L.forCurrentSlot(storage,1);
const store=slot();
const initial=C.createCurrent({country:'ROU',manager:'Test',name:'Test Club',color:'#114433',seed:42,inauguralWorldVersion:1,nationalBlockVersion:5,globalCapitalVersion:1,globalEconomyVersion:1});
let v=store.commit(null,initial);
function apply(type,payload={}){v=store.apply(v.raw,{type,...payload});return v.state}
const s=apply('management-read-all');
assert.equal(C.management(s).unread,0);
let first=C.managerJobs(s).offers[0];
const M=require('../js/r23-match'),club=first.id;
apply('manager-sign',{club});
const live=(step,args={})=>apply('manager-live',{step,minute:v.state.coaching.live?M.minute(v.state.coaching.live):0,...args});
const ui=require('node:fs').readFileSync(__dirname+'/../js/r23-manager-ui.js','utf8');
const screen=Function('C','M',`
 const panel={querySelector:()=>null},tr=(a,b)=>b,esc=String,button=a=>a,replayIcon=a=>a;
 const spatialWatch='all',spatialSpeed=1,spatialFocus=false;
 const finalScene=()=>'<div>FT</div>',mountSpatial=()=>{};
 ${ui.slice(ui.indexOf('const cupActive='),ui.indexOf('\n',ui.indexOf('const cupActive=')))}
 ${ui.slice(ui.indexOf('function crowdText('),ui.indexOf('function crowdLine('))}
 ${ui.slice(ui.indexOf('function spatialBoard'),ui.indexOf('function mountSpatial'))}
 ${ui.slice(ui.indexOf('let jobCoach='),ui.indexOf('async function jobLiveControl'))}
 return (s,d=null)=>{jobCoach=d;jobTouchline(s);return panel.innerHTML};
`)(C,M);
let duel=false,other=false,bye=false;
for(let i=0;i<80&&v.state.coaching.current;i++){
 const a=C.simulationStep(v.state).action,round=v.state.round;
 const f=v.state.schedule[round].find(f=>[f.home,f.away].includes(club));
 if(!f||!['kickoff','bye'].includes(a.type)){v=store.apply(v.raw,a);continue;}
 const direct=[f.home,f.away].includes(C.USER);
 if(direct)duel=true;else other=true;
 if(a.type==='bye')bye=true;
 if(other&&round>0&&!direct&&a.type!=='bye'&&round!==11){v=store.apply(v.raw,a);continue;}
 const m=live('start').coaching.live;
 assert.equal(M.minute(m),5);
 assert.equal(slot().read().state.coaching.live.home.id,f.home);
 const key=f.home===club?'home':'away',t=m[key];
 assert.ok(!m.aiSides.includes(key));
 const html=screen(v.state);
 assert.match(html,/job-live-next/);
 assert.ok(html.includes('data-mfw-score-team="'+key+'" data-mfw-score-own="true"'));
 assert.match(screen(v.state,{match:m,plan:t.plan,pending:{},slot:1}),/job-live-apply/);
 assert.throws(()=>live('record'));assert.throws(()=>apply('manager-resign'));
 const sub=t.players.find(p=>p.role==='DEF'&&!t.used.includes(p.id)&&!t.blocked.includes(p.id));
 const changes=sub?[{slot:1,in:sub.id}]:[];
 const press=t.plan.press==='high'?'low':'high';
 const m2=live('live',{plan:{...t.plan,press},changes}).coaching.live;
 assert.equal(m2[key].plan.press,press);
 if(sub)assert.equal(m2[key].xi[1],sub.id);
 if(round===0){
  for(let t=15;t<=85;t+=5){
   const part=live('live').coaching.live;
   assert.equal(M.minute(part),t);
   if(t===45){
    v=slot().read();assert.deepEqual(v.state.coaching.live,part);
    assert.match(screen(v.state),/45′ · HT/);
   }
  }
 }
 const end=live(round===0?'live':'full').coaching.live;
 v=slot().read();
 assert.match(screen(v.state),/job-live-record/);
 assert.deepEqual(v.state.coaching.live,end);
 assert.equal(v.state.round,round);
 assert.equal(M.minute(end),90);
 const after=live('record');
 assert.equal(after.round,round+1);
 const result=after.results[round].find(r=>r.home===f.home);
 assert.deepEqual([result.h,result.a],M.score(end));
 assert.ok(!after.coaching.live);
 assert.throws(()=>live('record'));
 console.log(round,key,direct,a.type);
 if(duel&&other&&bye)break;
}
assert.ok(duel&&other&&bye);
