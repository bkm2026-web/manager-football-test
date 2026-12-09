/* R23.6: independent local career slots. Slot 1 is the unchanged R23 preview key. */
(function(root,factory){const api=factory(typeof module!=='undefined'&&module.exports?require('./r23-career.js'):root.MFR23Career);if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MFR23Slots=api;})(globalThis,function(C){
'use strict';
const ids=Object.freeze([1,2,3]);
function key(id){if(!ids.includes(id))throw Error('slot');return id===1?C.KEY:C.KEY+'.'+id;}
function forSlot(adapter,id){const k=key(id);const raw=()=>adapter.getItem(k);const inner=C.storage({getItem:raw,setItem:(_,value)=>{adapter.setItem(k,value);if(raw()!==value)throw Error('readback');}});return Object.freeze({id,key:k,raw,read:inner.read,commit:inner.commit,restore:inner.restore,restart(expected){if(typeof expected!=='string'||raw()!==expected)throw Error('conflict');const previous=C.unpack(expected);const next=C.create({country:previous.country,manager:previous.manager,name:C.user(previous).name,color:previous.color,seed:previous.seed,basic:!!previous.basic,finance:!!previous.finance,squad:!!previous.squad,marketBasic:!!previous.marketBasic,competitionBasic:!!previous.competitionBasic});return inner.commit(expected,next);},inspect(){let value;try{value=raw();}catch(e){return {id,status:'unavailable',raw:null,state:null};}if(value===null)return {id,status:'empty',raw:null,state:null};try{return {id,status:'occupied',raw:value,state:C.unpack(value)};}catch(e){return {id,status:'damaged',raw:value,state:null};}},remove(expected){if(typeof expected!=='string'||raw()!==expected)throw Error('conflict');adapter.removeItem(k);if(raw()!==null)throw Error('readback');}});}
function list(adapter){return ids.map(id=>forSlot(adapter,id).inspect());}
return Object.freeze({ids,key,forSlot,list});
});
