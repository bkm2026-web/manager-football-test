import test from 'node:test';
import assert from 'node:assert/strict';
import G from '../js/r25-current-google.js';
const valid={access_token:'qa-test-only',scope:G.SCOPE,expires_in:3600};
const response=(body,status=200)=>({status,ok:status>=200&&status<300,json:async()=>body});
function fixture(){
 let time=1000,online=true,code=200,identity=true,delay=null;
 const calls=[];
 const g=G.create({now:()=>time,online:()=>online,abort:()=>({abort(){},signal:null}),fetcher:async(url,options)=>{
  calls.push({url,method:options.method,authorization:options.headers.Authorization,cache:options.cache,credentials:options.credentials});
  if(delay&&url===G.ABOUT)await delay;
  if(url===G.ABOUT)return response({user:identity?{permissionId:'qa-id',emailAddress:'qa@example.invalid',displayName:'QA account'}:{}},code);
  assert.equal(url,G.CHECK);return response({files:[],incompleteSearch:false},code);
 }});
 return {g,calls,setTime:v=>time=v,setOnline:v=>online=v,setCode:v=>code=v,setIdentity:v=>identity=v,setDelay:v=>delay=v};
}
test('FR02A: explicit authorization and both Drive reads confirm the account',async()=>{
 const q=fixture();assert.equal(q.g.account(),null);assert.equal(q.calls.length,0);
 assert.deepEqual(await q.g.connect(valid),{email:'qa@example.invalid',name:'QA account'});
 assert.deepEqual(q.calls.map(c=>c.url),[G.ABOUT,G.CHECK]);assert.ok(q.calls.every(c=>c.method==='GET'&&c.authorization==='Bearer qa-test-only'&&c.cache==='no-store'&&c.credentials==='omit'));
 assert.equal('token' in q.g.account(),false);await q.g.verify();assert.equal(q.calls.length,3);q.g.disconnect();assert.equal(q.g.account(),null);await assert.rejects(q.g.verify(),/cloudAuth/);
});
test('FR02A: scope denial, malformed identity, offline, Drive denial and token expiry fail closed',async()=>{
 const q=fixture();await assert.rejects(q.g.connect({...valid,scope:'other'}),/cloudScope/);assert.equal(q.calls.length,0);
 q.setIdentity(false);await assert.rejects(q.g.connect(valid),/cloudIdentity/);assert.equal(q.g.account(),null);
 q.setIdentity(true);q.setOnline(false);await assert.rejects(q.g.connect(valid),/cloudOffline/);q.setOnline(true);
 q.setCode(403);await assert.rejects(q.g.connect(valid),/cloudPermission/);assert.equal(q.g.account(),null);
 q.setCode(200);await q.g.connect(valid);q.setTime(4000000);assert.equal(q.g.account(),null);
});
test('FR02A: revoked authorization and late response after disconnect cannot restore a session',async()=>{
 const q=fixture();await q.g.connect(valid);q.setCode(401);await assert.rejects(q.g.verify(),/cloudAuth/);assert.equal(q.g.account(),null);
 q.setCode(200);let release;q.setDelay(new Promise(r=>release=r));const pending=q.g.connect(valid);q.g.disconnect();release();await assert.rejects(pending,/cloudAuth/);assert.equal(q.g.account(),null);
});
test('FR02A: popup explicitly requests appData only; refusal and blocked popup are handled',async()=>{
 const id='123-qa.apps.googleusercontent.com';let opts,prompt;
 const oauth=mode=>({initTokenClient(o){opts=o;return {requestAccessToken(p){prompt=p.prompt;if(mode==='ok')o.callback(valid);else if(mode==='scope')o.callback({...valid,scope:'other'});else if(mode==='popup')o.error_callback({type:'popup_failed_to_open'});else o.callback({error:'access_denied'});}};}});
 assert.deepEqual(await G.authorize(oauth('ok'),id),valid);assert.equal(opts.scope,G.SCOPE);assert.equal(opts.include_granted_scopes,false);assert.equal(prompt,'select_account');
 await assert.rejects(G.authorize(oauth('denied'),id),/cloudAuth/);await assert.rejects(G.authorize(oauth('scope'),id),/cloudScope/);await assert.rejects(G.authorize(oauth('popup'),id),/cloudPopup/);
});

test('AUTH1: account hint is optional, never a token, and mismatch fails closed',async()=>{
 const data=new Map(),storage={localStorage:{getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}};
 assert.equal(G.rememberedAccount(storage),'');
 G.rememberAccount(storage,'qa@example.invalid');assert.equal(G.rememberedAccount(storage),'qa@example.invalid');
 G.rememberAccount(storage,'qa-test-only');assert.equal(G.rememberedAccount(storage),'');
 G.rememberAccount(storage,'qa@example.invalid');G.rememberAccount(storage,'');assert.equal(data.size,0);
 const q=fixture();await assert.rejects(q.g.connect(valid,'wrong@example.invalid'),/cloudAccountMismatch/);
 assert.equal(q.g.account(),null);assert.deepEqual(q.calls.map(c=>c.url),[G.ABOUT]);
 assert.deepEqual(await q.g.connect(valid,'qa@example.invalid'),{email:'qa@example.invalid',name:'QA account'});
 let request;const oauth={initTokenClient(o){return {requestAccessToken(p){request=p;o.callback(valid);}};}};
 await G.authorize(oauth,'123-qa.apps.googleusercontent.com','qa@example.invalid');
 assert.deepEqual(request,{prompt:'',login_hint:'qa@example.invalid'});
});
