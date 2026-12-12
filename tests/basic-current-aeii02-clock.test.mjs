import test from 'node:test';
import {planSeason} from '../scripts/lib/aeii02-planner.mjs';
import {createClock,clockView,applyClock} from '../scripts/lib/aeii02-clock.mjs';

function same(x,y,msg){
 if(JSON.stringify(x)!==JSON.stringify(y))throw Error(msg||'not equal');
}

function expectError(fn,pattern){
 let matched=false;try{fn()}catch(e){if(!pattern.test(e.message))throw e;matched=true}
 if(!matched)throw Error('expected error '+pattern);
}

function exercise(input,step){
 const p=planSeason(input),end=input.season*365,start=(input.season-1)*365;
 let state=createClock(input),facts=[],commands=0,acks=0;
 while(!clockView(input,state).complete){
  if(commands>1000)throw Error('clock loop');
  const before=JSON.stringify(state),v=clockView(input,state);
  const cmd=v.waiting?
   {type:'acknowledge',expectedRevision:state.revision,windowId:v.nextWindow.id,disposition:acks%3===0?'bye':acks%3===1?'played':'not-applicable',sourceRef:'QA-only:'+v.nextWindow.id}:
   {type:'advance',expectedRevision:state.revision,targetDay:Math.min(end,state.day+step)};
  const r=applyClock(input,Object.freeze(state),Object.freeze(cmd));
  same(JSON.stringify(state),before,'state mutated');
  same(r,applyClock(input,JSON.parse(before),cmd),'non-deterministic replay');
  if(r.state.revision!==state.revision+1)throw Error('revision');
  expectError(()=>applyClock(input,r.state,cmd),/clockConflict/);
  if(v.waiting)acks++;
  state=JSON.parse(JSON.stringify(r.state));facts.push(...r.facts);commands++;
 }
 same(state.day,end);same(state.cursor,p.windows.length);same(acks,p.windows.length);
 same(facts.filter(f=>f.type==='day.opened').map(f=>f.day),Array.from({length:365},(_,i)=>start+i+1));
 same(facts.filter(f=>f.type==='window.due').map(f=>f.windowId),p.windows.map(w=>w.id));
 same(facts.filter(f=>f.type==='window.acknowledged').map(f=>f.windowId),p.windows.map(w=>w.id));
 same(new Set(facts.map(f=>f.id)).size,facts.length);
 if(!facts.every((f,i)=>!i||f.day>=facts[i-1].day))throw Error('nonchronological facts');
 const noop=applyClock(input,state,{type:'advance',expectedRevision:state.revision,targetDay:end});
 same(noop.state,state);same(noop.facts,[]);same(noop.view.complete,true);
 return {facts,commands,acks};
}

function guardCases(){
 const input={season:5,leagueKey:'ROU:1',clubs:17,worldEdition:true,domesticSuper:true},initial=createClock(input),end=input.season*365;
 const first=applyClock(input,initial,{type:'advance',expectedRevision:0,targetDay:end});
 same(first.view.waiting,true);same(first.view.seasonDay,1);
 const noSkip=applyClock(input,first.state,{type:'advance',expectedRevision:first.state.revision,targetDay:end});
 same(noSkip.state,first.state);same(noSkip.facts,[]);
 const ack={type:'acknowledge',expectedRevision:first.state.revision,windowId:first.view.nextWindow.id,disposition:'played',sourceRef:'QA-only:reference'};
 expectError(()=>applyClock(input,initial,ack),/clockConflict/);
 expectError(()=>applyClock(input,initial,{...ack,expectedRevision:0}),/clockWindow/);
 expectError(()=>applyClock(input,first.state,{...ack,windowId:'later'}),/clockWindow/);
 for(const edit of [{disposition:'unknown'},{sourceRef:''},{sourceRef:' '},{sourceRef:'x'.repeat(257)}])
  expectError(()=>applyClock(input,first.state,{...ack,...edit}),/clockResolution/);
 const resolved=applyClock(input,first.state,ack);
 expectError(()=>applyClock(input,resolved.state,{...ack,expectedRevision:resolved.state.revision}),/clockWindow/);
 for(const targetDay of [initial.day-1,end+1,1.5,NaN])expectError(()=>applyClock(input,initial,{type:'advance',expectedRevision:0,targetDay}),/clockTarget/);
 for(const edit of [{cursor:-1},{cursor:2},{day:end},{revision:-1},{version:2},{planKey:'tampered'},{extra:true}])
  expectError(()=>clockView(input,{...initial,...edit}),/clockState/);
 expectError(()=>clockView({...input,clubs:19},initial),/clockState/);
 expectError(()=>applyClock(input,initial,{type:'unknown',expectedRevision:0}),/clockCommand/);
 same(clockView(input,initial).seasonDay,0);
 same(clockView(input,resolved.state).cursor,1);
}

test('AEII-02B: daily and bulk advances yield identical ordered facts across 12 season variants',()=>{
 let cases=0,facts=0,commands=0,acks=0;
 for(const clubs of [9,17,37])for(const worldEdition of [false,true])for(const domesticSuper of [false,true]){
  const input=Object.freeze({season:5,leagueKey:'ARG:2',clubs,worldEdition,domesticSuper});
  const daily=exercise(input,1),bulk=exercise(input,365);
  same(daily.facts,bulk.facts,'daily/bulk differ');
  cases++;facts+=daily.facts.length;commands+=daily.commands+bulk.commands;acks+=daily.acks;
 }
 same(cases,12);
 console.log(JSON.stringify({cases,facts,commands,acks,scope:'pure clock only; no canonical match/finance effects'}));
});
test('AEII-02B: unresolved window blocks advance; malformed, stale, out-of-order and duplicate commands rejected',guardCases);
