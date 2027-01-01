import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import {webcrypto} from 'node:crypto';
const source=fs.readFileSync(new URL('../js/cloud-save.js',import.meta.url),'utf8');
function fixture(){
 let calls=0,status=200,body={},headers={};
 const store=new Map([['local-career','unchanged']]);
 const c=vm.createContext({console,URL,URLSearchParams,TextEncoder,Blob,Response,AbortController,crypto:webcrypto,setTimeout,clearTimeout,fetch:async()=>{calls++;return new Response(JSON.stringify(body),{status,headers});},navigator:{onLine:true},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},document:{querySelectorAll:()=>[]},window:{MF_DRIVE_CONFIG:{clientId:'123-test.apps.googleusercontent.com'}},state:null,slot:1,noSave:false,seasonWorker176:null,diagWorker29:null,liveAuto23:null,newGame:()=>{},deleteSlot:()=>{},importCareer177:()=>{},render:()=>{}});
 vm.runInContext(source.slice(0,source.indexOf(" document.addEventListener('click'"))+`\nglobalThis.D={request,setSession,owner,list,connect,scope:SCOPE};})();`,c);
 c.D.setSession({id:'a',token:'fake',expires:Date.now()+60000});
 return {c,D:c.D,store,calls:()=>calls,reply:(s,b={},h={})=>{status=s;body=b;headers=h;}};
}
test('offline and expired token never reach transport',async()=>{const f=fixture();f.c.navigator.onLine=false;await assert.rejects(f.D.request('https://example.test'),/offline/);f.c.navigator.onLine=true;f.D.setSession({id:'a',token:'fake',expires:0});await assert.rejects(f.D.request('https://example.test'),/Reconectează/);assert.equal(f.calls(),0);assert.equal(f.store.get('local-career'),'unchanged');});
test('401 clears active session',async()=>{const f=fixture();f.reply(401);await assert.rejects(f.D.request('https://example.test'),/expirat/);assert.equal(f.D.owner(),null);assert.equal(f.store.get('local-career'),'unchanged');});
for(const [status,body,pattern] of [[429,{},/limitat/],[503,{},/temporar/],[403,{error:{errors:[{reason:'rateLimitExceeded'}]}},/limitat/]])test('backoff HTTP '+status,async()=>{const f=fixture();f.reply(status,body,{'Retry-After':'60'});await assert.rejects(f.D.request('https://example.test'),pattern);await assert.rejects(f.D.request('https://example.test'),/pauză/);assert.equal(f.calls(),1);assert.equal(f.D.owner(),'a');});
test('incomplete listing rejected',async()=>{const f=fixture();f.reply(200,{incompleteSearch:true,files:[]});await assert.rejects(f.D.list(),/nu este completă/);});
test('malformed metadata rejected',async()=>{const f=fixture();f.reply(200,{files:[{id:'bad',appProperties:{slot:'1'}}]});await assert.rejects(f.D.list(),/Metadate cloud nevalide/);});
test('OAuth missing required scope rejects before Drive request',async()=>{const f=fixture();const google={accounts:{oauth2:{initTokenClient:opt=>({requestAccessToken:()=>opt.callback({access_token:'fake',scope:'wrong'})})}}};f.c.google=google;f.c.window.google=google;await assert.rejects(f.D.connect(),/Permisiune refuzată/);assert.equal(f.calls(),0);});
