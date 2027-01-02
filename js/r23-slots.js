/* R23.6 independent local slots; R24.7B optional, reversible local compression. */
(function(root,factory){const node=typeof module!=='undefined'&&module.exports;const api=factory(node?require('./r23-career.js'):root.MFR23Career,node?require('./r24-save-codec.js'):root.MFWLocalCodec);if(node)module.exports=api;else root.MFR23Slots=api;})(globalThis,function(C,Z){
'use strict';
// FR02D: standard JSON import has its own bounded byte budget, independent of compression.
const ids=Object.freeze([1,2,3]),MAX_PORTABLE_BYTES=32*1024*1024,MAX_COMPACT_FILE_BYTES=Math.ceil(((Z.MAX_DEFLATE_BYTES??Z.MAX_BYTES)+Math.ceil((Z.MAX_DEFLATE_BYTES??Z.MAX_BYTES)/128))/3)*4+256,MAX_FILE_BYTES=Math.max(MAX_PORTABLE_BYTES,MAX_COMPACT_FILE_BYTES);
const MAX_LEGACY_IMPORT_BYTES=96*1024*1024;
function key(id){if(!ids.includes(id))throw Error('slot');return id===1?C.KEY:C.KEY+'.'+id;}
const portable=raw=>Z.isCompact(raw)?Z.expand(raw):raw;
function parse(text){try{return C.unpack(text);}catch(e){throw Error('save');}}
function decode(raw){return parse(portable(raw));}
// AX14: validate only when requested; no write, no simulated date or save timestamp.
function describeCopy(raw){
 if(raw===null)return {status:'empty'};
 if(typeof raw!=='string')return {status:'invalid'};
 try{
  const state=decode(raw),clock=C.calendarClock(state);
  return {status:'valid',name:C.user(state).name,revision:state.rev,season:C.seasonNumber(state),day:clock.day,phase:state.phase,tier:state.tier,compact:Z.isCompact(raw)};
 }catch(_){return {status:'invalid'};}
}
function compactText(text){const value=Z.compress(text);if(Z.expand(value)!==text)throw Error('storageCodec');return value;}
// Count UTF-8 bytes without allocating a second copy of a potentially large save.
function utf8Length(text){if(!/[^\x00-\x7f]/.test(text))return text.length;const encoder=new TextEncoder(),buffer=new Uint8Array(32768);let i=0,n=0;while(i<text.length){let end=Math.min(text.length,i+buffer.length);if(end<text.length&&text.charCodeAt(end-1)>=0xd800&&text.charCodeAt(end-1)<=0xdbff&&text.charCodeAt(end)>=0xdc00&&text.charCodeAt(end)<=0xdfff)end--;const {read,written}=encoder.encodeInto(text.slice(i,end),buffer);i+=read;n+=written;}return n;}
// OPT-03: keep text and its checked UTF-8 size together for one operation.
// A backup also needs full career validation before its bytes can be offered.
function portableInfo(raw){
 if(typeof raw!=='string')throw Error('save');
 return Z.isCompact(raw)?Z.expandInfo(raw):{text:raw,bytes:utf8Length(raw)};
}
function validatedPortable(raw){
 const text=portable(raw);
 parse(text);
 return text;
}
function importText(value){
 if(typeof value!=='string'||value.length>MAX_FILE_BYTES)throw Error('save');
 if(Z.isCompact(value)&&(value.length>MAX_COMPACT_FILE_BYTES||utf8Length(value)>MAX_FILE_BYTES))throw Error('save');
 const {text,bytes}=portableInfo(value);
 if(bytes>MAX_PORTABLE_BYTES)throw Error('save');
 return text;
}
// File names and MIME types are unreliable in mobile pickers. Detect gzip by
// its bytes; only identify historical saves here, leaving their validation and
// destination confirmation to the existing recovery importer. No storage writes.
async function readImportFile(file){
 if(!file||!Number.isSafeInteger(file.size)||file.size<1)throw Error('importFile');
 if(file.size>MAX_LEGACY_IMPORT_BYTES)throw Error('importFileTooLarge');
 try{
  const magic=new Uint8Array(await file.slice(0,2).arrayBuffer()),gzip=magic[0]===31&&magic[1]===139;
  let raw,bytes=file.size;
  if(gzip){
   if(typeof DecompressionStream!=='function')throw Error('importGzipUnsupported');
   const reader=file.stream().pipeThrough(new DecompressionStream('gzip')).getReader(),decoder=new TextDecoder('utf-8',{fatal:true}),parts=[];
   let complete=false;bytes=0;
   try{
    for(;;){const {value,done}=await reader.read();if(done){complete=true;break;}bytes+=value.byteLength;if(bytes>MAX_LEGACY_IMPORT_BYTES)throw Error('importFileTooLarge');parts.push(decoder.decode(value,{stream:true}));}
    parts.push(decoder.decode());raw=parts.join('');
   }finally{if(!complete)try{await reader.cancel();}catch(_){}reader.releaseLock();}
  }else raw=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());
  const envelope=JSON.parse(raw),legacy=envelope?.format==='MF177'?envelope.data:!envelope?.format?envelope:null;
  if(legacy&&Number.isInteger(legacy.season)&&legacy.season>0&&Number.isInteger(legacy.week)&&Array.isArray(legacy.teams)&&typeof legacy.teams[0]?.name==='string'&&Array.isArray(legacy.squad)&&legacy.club&&typeof legacy.club==='object')return {kind:'legacy'};
  if(bytes>(Z.isCompact(raw)?MAX_COMPACT_FILE_BYTES:MAX_PORTABLE_BYTES))throw Error('importCurrentTooLarge');
  return {kind:'current',raw};
 }catch(e){if(['importFileTooLarge','importCurrentTooLarge','importGzipUnsupported'].includes(e.message))throw e;throw Error('importFile');}
}
function info(raw){const compact=Z.isCompact(raw),storedBytes=utf8Length(raw);return {compact,storedBytes,portableBytes:compact?Z.expandInfo(raw).bytes:storedBytes};}
// Raw sizes only, not validation of the other slots or an estimate of browser quota.
function usage(adapter){const slots=ids.map(id=>{let raw;try{raw=adapter.getItem(key(id));}catch(e){return {id,status:'unavailable',storedBytes:null,codeUnits:null};}return raw===null?{id,status:'empty',storedBytes:0,codeUnits:0}:{id,status:'stored',storedBytes:utf8Length(raw),codeUnits:raw.length};});return {slots,complete:slots.every(s=>s.status!=='unavailable'),storedBytes:slots.reduce((n,s)=>n+(s.storedBytes??0),0),codeUnits:slots.reduce((n,s)=>n+(s.codeUnits??0),0)};}

function forSlot(adapter,id){
  const k=key(id),raw=()=>adapter.getItem(k);
  // Only a single storage key is replaced. Do not overwrite unexpected readback bytes:
  // another writer may have committed between setItem and the readback.
  function write(expected,value,state){if(raw()!==expected)throw Error('conflict');adapter.setItem(k,value);if(raw()!==value)throw Error('readback');return {raw:value,state};}
  function read(){const value=raw();return {raw:value,state:value===null?null:decode(value)};}
  function commit(expected,s){return commitText(expected,s,C.pack(s));}
  // Only this closure can pass the bytes generated by the engine to
  // commitText. Bind them to the same slot and original readback.
  function prepareSimulation(expected,batch){
    if(typeof expected!=='string'||raw()!==expected)throw Error('conflict');
    const text=portable(expected);
    let step;
    try{step=C.openSimulation(text,batch);}catch(e){throw Error('save');}
    let result=null;
    return Object.freeze({rev:step.rev,clubId:step.clubId,
      run(action){
        result=step.run(action);
        return {before:result.before,next:result.next};
      },
      commit(){
        if(!result)throw Error('conflict');
        const ready=result;result=null;
        return commitText(expected,ready.next,ready.text);
      }
    });
  }
  function commitText(expected,s,text){let value=text;if(Z.isCompact(expected)){try{value=compactText(text);}catch(e){if(e.message!=='storageLimit')throw e;/* Growing career continues in standard format; vault still checks transaction/quota. */}}return write(expected,value,s);}
  // Omitted representation preserves the input (legacy API); an explicit Standard/Compact choice is authoritative.
  function restore(value,compact){if(compact!==undefined&&typeof compact!=='boolean')throw Error('save');if(raw()!==null)throw Error('conflict');const text=importText(value);const s=parse(text);if(compact===false)value=text;else if(compact===true&&!Z.isCompact(value)){const packed=compactText(text);if(packed.length>=value.length)throw Error('storageCodec');value=packed;}return write(null,value,s);}
  // FR02C: a replacement is explicit and CAS-bound. The transactional vault
  // retains the outgoing confirmed copy. Callers must verify a cloud backup first.
  function replace(expected,value){
    if(typeof expected!=='string'||raw()!==expected)throw Error('conflict');
    decode(expected);const text=importText(value);
    const state=parse(text);return write(expected,value,state);
  }
  function reencode(expected,compact){
    if(typeof expected!=='string'||raw()!==expected)throw Error('conflict');
    if(typeof compact!=='boolean')throw Error('save');
    const text=portable(expected),state=parse(text);
    if(Z.isCompact(expected)===compact)return {raw:expected,state};
    const value=compact?compactText(text):text;
    if(compact&&value.length>=expected.length)throw Error('storageCodec');
    return write(expected,value,state);
  }
  return Object.freeze({id,key:k,raw,read,commit,prepareSimulation,restore,replace,reencode,
    restart(expected,advancedDefaults=false,currentRules=false){if(typeof expected!=='string'||raw()!==expected)throw Error('conflict');const previous=decode(expected);const worldPolicy=currentRules&&previous.inauguralWorldVersion===1?{inauguralWorldVersion:1,...(previous.followOnFromSeason!==undefined?{nationalBlockVersion:5}:previous.continentalAIFromSeason!==undefined?{nationalBlockVersion:4}:previous.continentalInterleaveFromSeason!==undefined?{nationalBlockVersion:3}:previous.nationalInterleaveFromSeason!==undefined?{nationalBlockVersion:2}:previous.nationalBlockFromSeason!==undefined?{nationalBlockVersion:1}:{})}:{};// BAL-19: restart with the original rules, without copying progress or upgrading old slots.
      const rules=currentRules?{tacticDepthVersion:previous.tacticDepthVersion,balanceCD:previous.balanceCD,
        tacticalContextVersion:previous.tacticalContextVersion,tacticalShapeVersion:previous.tacticalShapeVersion,
        backgroundD1Version:previous.backgroundD1Version,rivalIntakeVersion:previous.rivalIntakeVersion,
        rpgVersion:previous.rpgVersion,clubAppealVersion:previous.worldEvolution?.clubAppealVersion}:{};
      const next=(currentRules?C.createCurrent:C.create)({...worldPolicy,...rules,country:previous.country,manager:previous.manager,name:C.user(previous).name,color:previous.color,identity:previous.identity,seed:previous.seed,basic:!!previous.basic,finance:!!previous.finance,squad:!!previous.squad,marketBasic:!!previous.marketBasic,competitionBasic:!!previous.competitionBasic,clubBasic:!!previous.clubBasic,balanceVersion:previous.balanceVersion,managementVersion:previous.managementBasic?.version,rosterVersion:previous.rosterBasic?.version,termsVersion:previous.marketTerms?.version,registrationVersion:previous.registrationBasic?.version,basicEdition:previous.basicEdition,pyramidVersion:previous.pyramidVersion,leagueStrengthVersion:previous.leagueStrengthVersion,recruitmentVersion:previous.recruitmentVersion,retentionVersion:previous.retentionVersion,starterTalksVersion:previous.starterTalksVersion,academyPathVersion:previous.academyPathVersion,promotionPlanVersion:previous.promotionPlanVersion,globalCapitalVersion:previous.globalCapitalVersion,globalEconomyVersion:previous.globalEconomyVersion,advancedDefaults});return commit(expected,next);},
    inspect(){let value;try{value=raw();}catch(e){return {id,status:'unavailable',raw:null,state:null};}if(value===null)return {id,status:'empty',raw:null,state:null};try{return {id,status:'occupied',raw:value,state:decode(value)};}catch(e){return {id,status:'damaged',raw:value,state:null};}},
    remove(expected){if(typeof expected!=='string'||raw()!==expected)throw Error('conflict');adapter.removeItem(k);if(raw()!==null)throw Error('readback');}});
}
function list(adapter){return ids.map(id=>forSlot(adapter,id).inspect());}
const summaries=new WeakMap();
function summaryList(adapter,variant,project){
  let cache=summaries.get(adapter);if(!cache){cache=new Map();summaries.set(adapter,cache);}
  return ids.map(id=>{
    let raw;try{raw=adapter.getItem(key(id));}catch(e){cache.delete(id);return {id,status:'unavailable',summary:null};}
    if(raw===null){cache.delete(id);return {id,status:'empty',summary:null};}
    const old=cache.get(id);if(old&&old.raw===raw&&old.variant===variant&&old.project===project)return {id,status:'occupied',summary:{...old.summary}};
    cache.delete(id);let state;try{state=decode(raw);}catch(e){return {id,status:'damaged',summary:null};}
    const summary=Object.freeze({...project(state)});cache.set(id,{raw,variant,project,summary});return {id,status:'occupied',summary:{...summary}};
  });
}
// OPT-01. Small display-only hints for a reload in this tab. The confirmed
// record and its backup are never written here. Hints never supply game state.
function menuPreviews(adapter,env,project,accept,release,inspect){
 // On a cache miss the first full validation can also serve the next open.
 // Transfer ownership only once, for identical bytes, with a short lifetime.
 let pending=null,timer;
 function discard(){
  pending=null;
  if(timer!==undefined){env.clearTimeout(timer);timer=undefined;}
 }
 function take(id){
  const found=pending;
  discard();
  if(found?.id!==id)return null;
  try{return read(id)===found.raw?found:null;}catch{return null;}
 }
 const hints=new Map();
 const storageKey=id=>'mfw.menu.preview.v1.'+id;
 const read=id=>adapter.getItem(key(id));
 const forget=id=>{
  if(pending?.id===id)discard();
  hints.delete(id);
  try{env.sessionStorage.removeItem(storageKey(id));}catch{}
 };
 async function signature(raw,metadata){
  // Avoid flattening a multi-megabyte string with a UTF-16 metadata prefix.
  const encoder=new TextEncoder(),head=encoder.encode(metadata+'\n');
  const bytes=await new Blob([head,raw]).arrayBuffer();
  const digest=await env.crypto.subtle.digest('SHA-256',bytes);
  return Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
 }
 async function remember(id,raw,variant,summary){
  try{
   if(typeof raw!=='string'||!accept(summary)||read(id)!==raw)return;
   const hint={raw,variant,summary:{...summary}};
   hints.set(id,hint);
   const metadata=JSON.stringify({id,release,variant,summary});
   if(metadata.length>4096||!env.crypto?.subtle)return;
   const digest=await signature(raw,metadata);
   if(hints.get(id)===hint&&read(id)===raw)
    env.sessionStorage.setItem(storageKey(id),JSON.stringify({metadata,digest}));
  }catch{} // Storage restriction, quota or crypto failure only loses the hint.
 }
 async function warm(variant){
  for(const id of ids){
   try{
    const raw=read(id);
    if(raw===null){forget(id);continue;}
    const stored=env.sessionStorage.getItem(storageKey(id));
    if(!stored)continue;
    if(stored.length>10000){forget(id);continue;}
    const {metadata,digest}=JSON.parse(stored);
    const item=JSON.parse(metadata);
    if(item.id!==id||item.release!==release||item.variant!==variant||
       !accept(item.summary)||await signature(raw,metadata)!==digest){forget(id);continue;}
    if(read(id)===raw)hints.set(id,{raw,variant,summary:item.summary});
   }catch{forget(id);}
  }
 }
 function list(variant){
  return ids.map(id=>{
   let raw;
   try{raw=read(id);}catch{forget(id);return {id,status:'unavailable',summary:null};}
   if(raw===null){forget(id);return {id,status:'empty',summary:null};}
   const hint=hints.get(id);
   if(hint?.raw===raw&&hint.variant===variant)return {id,status:'occupied',summary:{...hint.summary}};
   forget(id);
   const info=inspect(id);
   if(!info.state||info.raw!==raw)return {id,status:info.state?'unavailable':info.status,summary:null};
   const summary=project(info.state);
   if(!pending&&env.setTimeout&&env.clearTimeout){
    pending=info;
    timer=env.setTimeout(discard,15000);
   }
   void remember(id,raw,variant,summary);
   return {id,status:'occupied',summary};
  });
 }
 return Object.freeze({warm,list,remember,take});
}
return Object.freeze({ids,key,forSlot,list,summaryList,menuPreviews,decode,portable,portableInfo,validatedPortable,info,usage,describeCopy,readImportFile,isCompact:Z.isCompact,MAX_IMPORT_BYTES:MAX_FILE_BYTES,MAX_PORTABLE_BYTES,MAX_COMPACT_FILE_BYTES,MAX_LEGACY_IMPORT_BYTES});
});
