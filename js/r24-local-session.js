/* R24.2A: local Career Session adapter. No server, schema change or new save keys. */
(function(root,factory){
  const node=typeof module!=='undefined'&&module.exports;
  const api=factory(node?require('./r23-career.js'):root.MFR23Career,node?require('./r23-slots.js'):root.MFR23Slots,node?require('./r24-core.js'):root.MFWCore);
  if(node)module.exports=api;else root.MFWLocalSession=api;
})(globalThis,function(C,S,K){
'use strict';
function forSlot(adapter,id,{autoAdvanced=false,currentRules=false}={}){
  const {prepareSimulation,...store}=S.forSlot(adapter,id), worldId='local:slot:'+id;
  const authority=K.legacyAuthority(worldId), context=authority.context(K.FOUNDER);
  // Receipts only for the life of this session; durable online deduplication is future work.
  const receipts=new Map();let serial=0,last=null;
  const reset=fn=>(...args)=>{const r=fn(...args);receipts.clear();last=null;return r;};
  function commitIntent(expectedRaw,i,parsed,step){
    if(typeof expectedRaw!=='string')throw Error('conflict');
    if(i?.worldId!==worldId)throw Error('scope');
    const fingerprint=K.fingerprint(i),old=receipts.get(i.commandId);
    if(old){
      if(old!==fingerprint)throw Error('command');
      if(!last||last.id!==i.commandId||last.expected!==expectedRaw||store.raw()!==last.raw)throw Error('conflict');
      return {raw:last.raw,state:S.decode(last.raw),revision:last.revision,facts:JSON.parse(last.facts),replayed:true};
    }
    if(store.raw()!==expectedRaw)throw Error('conflict');
    const result=step?K.executeSimulation(step,i,context)
      :(currentRules?K.executeCurrent:K.execute)(parsed||S.decode(expectedRaw),i,context);
    const next=autoAdvanced&&!currentRules?C.prepareAdvanced(result.nextState,false):result.nextState;
    if(next!==result.nextState){if(next.worldEvolution?.balanceFromDay!==undefined&&result.nextState.worldEvolution?.balanceFromDay===undefined)result.facts.push({type:'world.balance.enabled',day:next.worldEvolution.balanceFromDay});const prior=C.advancedIntegration(result.nextState),modules=C.advancedIntegration(next).filter(x=>x.active&&!prior.find(y=>y.id===x.id)?.active).map(x=>x.id);if(modules.length)result.facts.push({type:'advanced.enabled',modules});if(next.finance?.economyStartDay!==undefined&&result.nextState.finance?.economyStartDay===undefined)result.facts.push({type:'finance.policyUpdated',day:next.finance.economyStartDay,version:3});if(next.marketBasic?.aiAccounts?.unifiedFromDay!==undefined&&result.nextState.marketBasic?.aiAccounts?.unifiedFromDay===undefined)result.facts.push({type:'finance.domesticUnified',day:next.marketBasic.aiAccounts.unifiedFromDay});}
    const confirmed=step?step.commit():store.commit(expectedRaw,next);
    receipts.set(i.commandId,fingerprint);last={id:i.commandId,expected:expectedRaw,raw:confirmed.raw,revision:confirmed.state.rev,facts:JSON.stringify(result.facts)};
    // Only the latest receipt retains save bytes. Older IDs remain reserved until the session closes.
    return {...confirmed,revision:confirmed.state.rev,facts:result.facts,replayed:false};
  }
  function submit(expectedRaw,i){return commitIntent(expectedRaw,i);}
  function apply(expectedRaw,action,batch){
    if(typeof expectedRaw!=='string'||store.raw()!==expectedRaw)throw Error('conflict');
    const step=currentRules&&C.simulationAction(action?.type)?prepareSimulation(expectedRaw,batch):null;
    const state=step||S.decode(expectedRaw);
    const i=K.intent(worldId,state.rev,'local:'+id+':'+state.rev+':'+(++serial),action);
    // UI convenience path only. Explicit submit() still commits and records its receipt.
    if(currentRules)C.assertCurrentAction(action);
    if(!step&&C.unchangedSelection(state,{...i.payload,type:i.type})){
      if(store.raw()!==expectedRaw)throw Error('conflict');
      return {raw:expectedRaw,state,revision:state.rev,facts:[],replayed:false,unchanged:true};
    }
    return commitIntent(expectedRaw,i,state,step);
  }
  function inspectForHome(){
    try{
      const raw=store.raw();
      if(typeof raw==='string')return {id,status:'occupied',raw,...K.openLocal(S.portable(raw),worldId,context)};
    }catch{} // Preserve existing recovery and older editions' inspection path.
    return store.inspect();
  }
  function view(state,name,params={}){return K.query(state,{...params,worldId,view:name},context);}
  function snapshotView(state){const reader=K.snapshotReader(state,context);return (name,params={})=>reader({...params,worldId,view:name});}
  return Object.freeze({...store,worldId,context,inspectForHome,submit,apply,view,snapshotView,
    readView(name){const {state}=store.read();if(!state)throw Error('state');return view(state,name);},
    commit:reset(store.commit),restore:reset(store.restore),restart:reset((expected,advancedDefaults)=>store.restart(expected,advancedDefaults,currentRules)),reencode:reset(store.reencode),remove:reset(store.remove)});
}
function forCurrentSlot(adapter,id){return forSlot(adapter,id,{autoAdvanced:true,currentRules:true});}
return Object.freeze({forSlot,forCurrentSlot,list:S.list});
});
