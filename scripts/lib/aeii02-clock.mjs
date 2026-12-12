// AEII-02B experimental clock reducer, QA/design only. Never imported by the runtime.
// Pure proposed transitions. The caller must validate canonical outcomes and commit
// all domain effects plus the clock state atomically. No storage or actual match result.
import {planSeason} from './aeii02-planner.mjs';
const SEASON_DAYS=365,CLOCK_VERSION=1;
function planKey(plan){
 return JSON.stringify([plan.version,plan.season,plan.leagueKey,plan.clubs,plan.worldEdition,plan.domesticSuper]);
}

function createClock(input){
 const p=planSeason(input);
 return {version:CLOCK_VERSION,planKey:planKey(p),day:(p.season-1)*SEASON_DAYS,cursor:0,revision:0};
}

function checkedClock(input,state){
 const plan=planSeason(input),start=(plan.season-1)*SEASON_DAYS,end=start+SEASON_DAYS;
 if(!state||typeof state!=='object'||Array.isArray(state)||Object.keys(state).sort().join(',')!=='cursor,day,planKey,revision,version'||
 state.version!==CLOCK_VERSION||state.planKey!==planKey(plan)||
 !Number.isSafeInteger(state.day)||state.day<start||state.day>end||
 !Number.isSafeInteger(state.cursor)||state.cursor<0||state.cursor>plan.windows.length||
 !Number.isSafeInteger(state.revision)||state.revision<state.cursor+(state.day>start?1:0)||
 (state.day===start&&(state.cursor!==0||state.revision!==0)))throw Error('clockState');
 const previous=plan.windows[state.cursor-1],next=plan.windows[state.cursor]||null;
 if(previous&&previous.day>state.day||next&&next.day<state.day)throw Error('clockState');
 return {plan,start,end,next};
}

function clockView(input,state){
 const {plan,start,end,next}=checkedClock(input,state);
 return {season:plan.season,day:state.day,seasonDay:state.day-start,revision:state.revision,cursor:state.cursor,
 nextWindow:next,waiting:!!next&&next.day===state.day,complete:state.day===end&&!next};
}

function applyClock(input,state,command){
 const {plan,start,end,next}=checkedClock(input,state);
 if(!command||typeof command!=='object'||!['advance','acknowledge'].includes(command.type))throw Error('clockCommand');
 if(command.expectedRevision!==state.revision)throw Error('clockConflict');
 const out={...state},facts=[];
 if(command.type==='advance'){
  const target=command.targetDay;
  if(!Number.isSafeInteger(target)||target<state.day||target>end)throw Error('clockTarget');
  const stop=next?Math.min(next.day,target):target;
  if(stop>state.day){
   if(state.revision===Number.MAX_SAFE_INTEGER)throw Error('clockRevision');
   for(let day=state.day+1;day<=stop;day++)
    facts.push({id:`${plan.season}:calendar:day:${day-start}:opened`,type:'day.opened',day});
   out.day=stop;out.revision++;
   if(next&&stop===next.day)facts.push({id:next.id+':due',type:'window.due',day:stop,windowId:next.id});
  }
 }else{
  // An acknowledgment is a reference to a caller-verified canonical outcome,
  // not sporting adjudication. This experimental reducer only checks shape,
  // current slot and order. The domain adapter must prove the reference.
  if(!next||next.day!==state.day||command.windowId!==next.id)throw Error('clockWindow');
  if(!['played','bye','not-applicable'].includes(command.disposition)||
     typeof command.sourceRef!=='string'||!command.sourceRef.trim()||command.sourceRef.length>256)throw Error('clockResolution');
  if(state.revision===Number.MAX_SAFE_INTEGER)throw Error('clockRevision');
  facts.push({id:next.id+':acknowledged',type:'window.acknowledged',day:state.day,windowId:next.id,disposition:command.disposition,sourceRef:command.sourceRef});
  out.cursor++;out.revision++;
 }
 return {state:out,facts,view:clockView(input,out)};
}
export {createClock,clockView,applyClock};
