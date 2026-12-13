/* FR02A: optional Google authorization for current careers. Read-only gate.
 * No save access, storage writes, background polling, or persisted tokens.
 */
(function(root,factory){
 const api=factory();
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 else root.MFWCurrentGoogle=api;
})(globalThis,function(){
'use strict';
const SCOPE='https://www.googleapis.com/auth/drive.appdata';
const ABOUT='https://www.googleapis.com/drive/v3/about?fields=user(permissionId,emailAddress,displayName)';
const CHECK='https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&fields=files(id),incompleteSearch&pageSize=1';
const configured=id=>typeof id==='string'&&/^[0-9]+-[A-Za-z0-9_-]+\.apps\.googleusercontent\.com$/.test(id);
const fail=code=>{throw Error(code);};
function token(response,now){
 if(response?.error||typeof response?.access_token!=='string'||!response.access_token)fail('cloudAuth');
 if(!String(response.scope||'').split(/\s+/).includes(SCOPE))fail('cloudScope');
 const seconds=Number(response.expires_in);
 if(!Number.isFinite(seconds)||seconds<=30||seconds>86400)fail('cloudAuth');
 return {token:response.access_token,expires:now()+(seconds-30)*1000};
}
function create({fetcher,online=()=>true,now=()=>Date.now(),abort=()=>new AbortController()}){
 let auth=null,generation=0;
 function disconnect(){generation++;auth=null;}
 function account(){
  if(!auth)return null;
  if(auth.expires<=now()){disconnect();return null;}
  return Object.freeze({email:auth.email,name:auth.name});
 }
 function guard(a,gen){if(gen!==generation||a.expires<=now())fail('cloudAuth');}
 async function get(url,a,gen){
  guard(a,gen);if(!online())fail('cloudOffline');
  const controller=abort(),timer=setTimeout(()=>controller.abort(),30000);
  try{
   const r=await fetcher(url,{method:'GET',headers:{Authorization:'Bearer '+a.token},signal:controller.signal,cache:'no-store',credentials:'omit',redirect:'error'});
   guard(a,gen);
   if(r.status===401){disconnect();fail('cloudAuth');}
   if(r.status===403)fail('cloudPermission');
   if(r.status===429)fail('cloudRate');
   if(!r.ok)fail('cloudNetwork');
   const body=await r.json();guard(a,gen);return body;
  }finally{clearTimeout(timer);}
 }
 async function permissions(a,gen){
  const list=await get(CHECK,a,gen);
  if(!Array.isArray(list?.files)||list.incompleteSearch===true)fail('cloudPermission');
 }
 async function connect(response){
  disconnect();const gen=generation,a=token(response,now);
  const info=await get(ABOUT,a,gen),u=info?.user;
  if(typeof u?.permissionId!=='string'||!u.permissionId)fail('cloudIdentity');
  await permissions(a,gen);guard(a,gen);
  auth={...a,email:String(u.emailAddress||'').slice(0,254),name:String(u.displayName||'').slice(0,120)};
  return account();
 }
 async function verify(){
  if(!account())fail('cloudAuth');
  const a=auth,gen=generation;
  try{await permissions(a,gen);guard(a,gen);return account();}
  catch(e){if(gen===generation&&e?.message==='cloudPermission')disconnect();throw e;}
 }
 return Object.freeze({connect,verify,disconnect,account});
}
function authorize(oauth,id){
 if(!configured(id)||typeof oauth?.initTokenClient!=='function')return Promise.reject(Error('cloudConfig'));
 return new Promise((resolve,reject)=>{
  let done=false;
  const finish=(error,value)=>{if(done)return;done=true;clearTimeout(timer);error?reject(error):resolve(value);};
  const timer=setTimeout(()=>finish(Error('cloudAuth')),120000);
  try{
   const c=oauth.initTokenClient({client_id:id,scope:SCOPE,include_granted_scopes:false,callback:r=>{
    try{token(r,Date.now);finish(null,r);}catch(e){finish(e);}
   },error_callback:r=>finish(Error(r?.type==='popup_failed_to_open'?'cloudPopup':'cloudAuth'))});
   c.requestAccessToken({prompt:'select_account'});
  }catch(_){finish(Error('cloudAuth'));}
 });
}
let loading=null,client=null,active=null;
function googleReady(root){
 if(root.google?.accounts?.oauth2)return Promise.resolve();
 if(loading)return loading;
 loading=new Promise((resolve,reject)=>{
  const el=root.document.createElement('script');el.src='https://accounts.google.com/gsi/client';el.async=true;
  const timer=setTimeout(()=>{el.remove();reject(Error('cloudNetwork'));},15000);
  el.onload=()=>{clearTimeout(timer);root.google?.accounts?.oauth2?resolve():reject(Error('cloudNetwork'));};
  el.onerror=()=>{clearTimeout(timer);el.remove();reject(Error('cloudNetwork'));};
  root.document.head.append(el);
 }).finally(()=>{loading=null;});
 return loading;
}
function open(trigger){
 const root=globalThis,doc=root.document,tr=(ro,en)=>root.MFI18n?.getLanguage()==='en'?en:ro;
 if(active?.isConnected&&active.open)return;
 const host=trigger?.closest('#r23-panel,#r23-entry');if(!host)return;
 const id=root.MF_DRIVE_CONFIG?.clientId,enabled=configured(id)&&root.isSecureContext===true;
 if(enabled&&!client)client=create({fetcher:(...args)=>root.fetch(...args),online:()=>root.navigator.onLine!==false});
 const d=doc.createElement('dialog');d.className='r24112-dialog r24112-menu-dialog';d.dataset.fr02Google='';d.setAttribute('aria-label','Google Drive');
 const head=doc.createElement('header');head.className='r24112-dialog-head';
 const back=doc.createElement('button');back.type='button';back.className='r23-btn';back.textContent=tr('Înapoi','Back');back.dataset.fr02GoogleBack='';
 const title=doc.createElement('h2');title.textContent='Google Drive';head.append(back,title);
 const body=doc.createElement('div');body.className='r24112-dialog-content';
 const note=doc.createElement('p');note.className='r23-note';note.textContent=tr('Verifică accesul la contul Google. Transferul carierelor nu este încă activ.','Check access to your Google account. Career transfer is not active yet.');
 const identity=doc.createElement('p');identity.dataset.fr02GoogleIdentity='';identity.hidden=true;
 const status=doc.createElement('p');status.dataset.fr02GoogleStatus='';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const actions=doc.createElement('div');actions.className='r23-fields';
 let busy=false,connecting=false,closed=false,sdkReady=!!root.google?.accounts?.oauth2;
 const alive=()=>!closed&&d.isConnected&&d.open;
 const message=(state,ro,en)=>{if(alive()){status.dataset.state=state;status.textContent=tr(ro,en);}};
 const errors={
  cloudAuth:['Conectarea nu a fost confirmată sau a expirat.','Authorization was not confirmed or expired.'],
  cloudScope:['Permisiunea Drive necesară nu a fost acordată.','Required Drive permission was not granted.'],
  cloudPermission:['Accesul Drive a fost refuzat. Verifică permisiunile și configurarea API.','Drive access was denied. Check permissions and API configuration.'],
  cloudIdentity:['Identitatea contului nu a fost confirmată.','Account identity could not be confirmed.'],
  cloudPopup:['Fereastra Google nu s-a deschis. Permite ferestrele pop-up.','The Google window did not open. Allow pop-ups.'],
  cloudOffline:['Ești offline. Salvările locale rămân disponibile.','You are offline. Local saves remain available.'],
  cloudRate:['Google a limitat cererile. Reîncearcă mai târziu.','Google rate-limited the requests. Try again later.']
 };
 const confirmed=()=>message('connected','Cont conectat. Acces Google Drive confirmat.','Account connected. Google Drive access confirmed.');
 function action(key,ro,en,fn,primary=false){
  const b=doc.createElement('button');b.type='button';b.className='r23-btn'+(primary?' r23-primary':'');b.dataset.fr02GoogleAction=key;b.textContent=tr(ro,en);b.disabled=busy;b.addEventListener('click',fn);return b;
 }
 async function run(fn){
  if(busy||!alive())return;
  busy=true;paint();
  try{await fn();}catch(e){message('error',...(errors[e?.message]||['Conexiunea nu a putut fi verificată. Reîncearcă.','The connection could not be verified. Try again.']));}
  finally{busy=false;connecting=false;if(alive())paint();}
 }
 async function load(){
  message('loading','Se încarcă Google…','Loading Google…');
  if(root.navigator.onLine===false)fail('cloudOffline');
  await googleReady(root);sdkReady=true;message('ready','Alege contul Google.','Choose your Google account.');
 }
 function paint(){
  actions.replaceChildren();
  const a=enabled?client.account():null;identity.hidden=!a;identity.textContent=a?(a.email||a.name||tr('Cont Google','Google account')):'';
  if(!enabled)return;
  if(a){
   actions.append(action('verify','Verifică accesul','Verify access',()=>run(async()=>{
    message('checking','Se verifică accesul…','Checking access…');await client.verify();confirmed();
   }),true),action('disconnect','Deconectează','Disconnect',()=>{client.disconnect();message('disconnected','Cont deconectat din joc.','Account disconnected from the game.');paint();}));
  }else if(sdkReady){
   actions.append(action('connect','Conectează Google','Connect Google',()=>run(async()=>{
    connecting=true;message('checking','Se verifică autorizarea…','Checking authorization…');
    if(root.navigator.onLine===false)fail('cloudOffline');
    const r=await authorize(root.google.accounts.oauth2,id);if(!alive())return;
    await client.connect(r);if(alive())confirmed();else if(active===d)client.disconnect();
   }),true));
  }else actions.append(action('retry','Încarcă Google','Load Google',()=>run(load),true));
 }
 back.addEventListener('click',()=>d.close());
 d.addEventListener('close',()=>{closed=true;if(connecting&&client)client.disconnect();if(active===d)active=null;d.remove();if(trigger.isConnected)trigger.focus({preventScroll:true});});
 body.append(note,identity,status,actions);d.append(head,body);host.append(d);active=d;d.showModal();paint();
 if(!enabled)message('unavailable','Google Drive necesită configurarea OAuth și o adresă HTTPS autorizată.','Google Drive requires OAuth configuration and an authorized HTTPS address.');
 else if(client.account())message('connected','Cont conectat. Poți verifica din nou accesul.','Account connected. You can verify access again.');
 else if(sdkReady)message('ready','Alege contul Google.','Choose your Google account.');
 else run(load);
}
return Object.freeze({create,authorize,configured,open,SCOPE,ABOUT,CHECK});
});
