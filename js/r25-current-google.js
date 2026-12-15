/* FR02C: optional Google authorization, immutable copies and guarded manual reconciliation.
 * No automatic synchronization, deletion, background polling, or persisted tokens.
 * AUTH1: optional local account hint only; a fresh user-triggered OAuth grant is still required.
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
const HINT_KEY='mfw.google.account-hint.v1';
const emailHint=value=>typeof value==='string'&&value.length<=254&&/^[^\s@]+@[^\s@]+$/.test(value)?value:'';
function rememberedAccount(root=globalThis){try{return emailHint(root.localStorage.getItem(HINT_KEY));}catch(_){return '';}}
function rememberAccount(root,email){try{const hint=emailHint(email);if(hint)root.localStorage.setItem(HINT_KEY,hint);else root.localStorage.removeItem(HINT_KEY);}catch(_){}}
function refreshEntry(root=globalThis){
 const b=root.document?.querySelector('#r23-entry [data-fr02-google-entry]');if(!b)return;
 const tr=(ro,en)=>root.MFI18n?.getLanguage()==='en'?en:ro;
 const connected=!!client?.account(),remembered=!!rememberedAccount(root);
 b.dataset.googleState=connected?'connected':remembered?'remembered':'disconnected';
 b.textContent=connected?'Google ✓':remembered?'Google ↻':tr('Conectare Google','Connect Google');
 b.setAttribute('aria-label',connected?tr('Cont Google conectat','Google account connected'):remembered?tr('Reconectează contul Google','Reconnect Google account'):tr('Conectare Google','Connect Google'));
 b.title=b.getAttribute('aria-label');
}
function token(response,now){
 if(response?.error||typeof response?.access_token!=='string'||!response.access_token)fail('cloudAuth');
 if(!String(response.scope||'').split(/\s+/).includes(SCOPE))fail('cloudScope');
 const seconds=Number(response.expires_in);
 if(!Number.isFinite(seconds)||seconds<=30||seconds>86400)fail('cloudAuth');
 return {token:response.access_token,expires:now()+(seconds-30)*1000};
}
const MARK='mfw-current-snapshot-v1',MAX_CLOUD=4*1024*1024;
const API='https://www.googleapis.com/drive/v3/files',FIELDS='id,name,size,createdTime,appProperties';
const UPLOAD='https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields='+encodeURIComponent(FIELDS);
const measure=text=>new TextEncoder().encode(text).length;
const digest=async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))),b=>b.toString(16).padStart(2,'0')).join('');
function validatedPayload(raw,S,Z){
 if(typeof raw!=='string'||raw.length>MAX_CLOUD||measure(raw)>MAX_CLOUD)fail('cloudSize');
 let text,d;try{text=S.portable(raw);if(measure(text)>(Z.limitFor?.(text)??Z.MAX_BYTES))fail('cloudSize');d=S.describeCopy(text);}catch(e){if(e.message==='cloudSize')throw e;fail('cloudCorrupt');}
 if(d?.status!=='valid')fail('cloudCorrupt');
 return {text,d};
}
function snapshot(raw,S,Z){
 if(typeof raw!=='string'||raw.length>S.MAX_IMPORT_BYTES)fail('cloudSize');
 let text,d,payload;try{
  text=S.portable(raw);if(measure(text)>(Z.limitFor?.(text)??Z.MAX_BYTES))fail('cloudSize');
  d=S.describeCopy(text);if(d?.status!=='valid')fail('cloudCorrupt');
  payload=S.isCompact(raw)?raw:Z.compress(text);
  // A modern save stored by an older build may still use the larger LZ envelope.
  // Choose the smaller lossless cloud representation without altering local bytes.
  if(S.isCompact(raw)&&Z.limitFor?.(text)>Z.MAX_BYTES&&raw.startsWith('{"format":"'+Z.FORMAT+'",')){
   const candidate=Z.compress(text);if(measure(candidate)<measure(payload))payload=candidate;
  }
  if(measure(text)<measure(payload))payload=text;
  if(S.portable(payload)!==text)fail('cloudCorrupt');
 }catch(e){if(['cloudSize','cloudCorrupt'].includes(e?.message))throw e;fail('cloudCorrupt');}
 if(measure(payload)>MAX_CLOUD)fail('cloudSize');
 return {payload,name:('MFW · '+d.name+' · S'+d.season+' · R'+d.revision).slice(0,160)};
}
// Compare the entire portable representation. Founding attributes are only
// an eligibility hint, never a proof of ancestry or a merge of branches.
function compareCopies(local,remote,S){
 const lt=S.portable(local),rt=S.portable(remote),l=S.describeCopy(lt),r=S.describeCopy(rt);
 if(l.status!=='valid'||r.status!=='valid')fail('cloudCorrupt');
 const a=S.decode(lt),b=S.decode(rt);
 const sameClub=a.country===b.country&&a.seed===b.seed&&a.manager===b.manager&&l.name===r.name;
 return Object.freeze({relation:lt===rt?'identical':sameClub?'different':'otherClub',
  revisionOrder:Math.sign(r.revision-l.revision),local:Object.freeze(l),remote:Object.freeze(r)});
}
function row(f){
 const a=f?.appProperties,n=Number(a?.slot),size=Number(f?.size);
 if(a?.mf!==MARK||![1,2,3].includes(n)||!/^[a-f0-9]{64}$/.test(a.digest)||typeof f.id!=='string'||!/^[A-Za-z0-9_-]{1,256}$/.test(f.id)||!Number.isSafeInteger(size)||size<1||size>MAX_CLOUD||typeof f.name!=='string'||!Number.isFinite(Date.parse(f.createdTime)))fail('cloudCorrupt');
 return Object.freeze({id:f.id,name:f.name.slice(0,160),size,slot:n,digest:a.digest,createdTime:f.createdTime});
}
async function boundedText(r){
 if(!r.body?.getReader)fail('cloudNetwork');
 const reader=r.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true});let size=0,text='';
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX_CLOUD)fail('cloudSize');text+=decoder.decode(value,{stream:true});}return text+decoder.decode();}
 catch(e){try{await reader.cancel();}catch(_){}throw e;}finally{reader.releaseLock();}
}
function create({fetcher,online=()=>true,now=()=>Date.now(),abort=()=>new AbortController(),codec=null,hash=digest,bytes=measure,readText=boundedText,uuid=()=>crypto.randomUUID()}){
 let auth=null,generation=0,known=new Map(),plans=new WeakMap(),skipped=0;
 function disconnect(){generation++;auth=null;known.clear();plans=new WeakMap();skipped=0;}
 function account(){
  if(!auth)return null;
  if(auth.expires<=now()){disconnect();return null;}
  return Object.freeze({email:auth.email,name:auth.name});
 }
 function guard(a,gen){if(gen!==generation||a.expires<=now())fail('cloudAuth');}
 async function get(url,a,gen,options={},decode=r=>r.json()){
  guard(a,gen);if(!online())fail('cloudOffline');
  const controller=abort(),timer=setTimeout(()=>controller.abort(),30000);
  try{
   const r=await fetcher(url,{...options,method:options.method||'GET',headers:{...options.headers,Authorization:'Bearer '+a.token},signal:controller.signal,cache:'no-store',credentials:'omit',redirect:'error'});
   guard(a,gen);
   if(r.status===401){disconnect();fail('cloudAuth');}
   if(r.status===403)fail('cloudPermission');
   if(r.status===429)fail('cloudRate');
   if(!r.ok)fail('cloudNetwork');
   const body=await decode(r);guard(a,gen);return body;
  }finally{clearTimeout(timer);}
 }
 async function permissions(a,gen){
  const list=await get(CHECK,a,gen);
  if(!Array.isArray(list?.files)||list.incompleteSearch===true)fail('cloudPermission');
 }
 async function connect(response,expectedEmail=''){
  disconnect();const gen=generation,a=token(response,now);
  const info=await get(ABOUT,a,gen),u=info?.user;
  if(typeof u?.permissionId!=='string'||!u.permissionId)fail('cloudIdentity');
  if(expectedEmail&&emailHint(u.emailAddress).toLowerCase()!==expectedEmail.toLowerCase())fail('cloudAccountMismatch');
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
 function access(){if(!account()||!codec)fail('cloudAuth');return {a:auth,gen:generation};}
 async function copies(){
  const {a,gen}=access(),rows=new Map(),pages=new Set(),seen=new Set();let page='',invalid=0;
  do{
   if(pages.has(page)||pages.size>=10)fail('cloudList');pages.add(page);
   const q=new URLSearchParams({spaces:'appDataFolder',q:"trashed = false and appProperties has { key='mf' and value='"+MARK+"' }",fields:'nextPageToken,incompleteSearch,files('+FIELDS+')',pageSize:'100'});
   if(page)q.set('pageToken',page);
   const v=await get(API+'?'+q,a,gen);
   if(v?.incompleteSearch||!Array.isArray(v?.files)||v.nextPageToken&&typeof v.nextPageToken!=='string')fail('cloudList');
   for(const f of v.files){
    // A malformed individual backup must not make unrelated, valid backups inaccessible.
    if(typeof f?.id==='string'){if(seen.has(f.id))fail('cloudList');seen.add(f.id);}
    let d;try{d=row(f);}catch(e){if(e?.message!=='cloudCorrupt')throw e;invalid++;continue;}
    rows.set(d.id,d);
   }
   page=v.nextPageToken||'';
  }while(page);
  guard(a,gen);known=rows;skipped=invalid;
  return [...rows.values()].sort((x,y)=>y.createdTime.localeCompare(x.createdTime)||x.id.localeCompare(y.id));
 }
 async function checked(d,a,gen){
  const payload=await get(API+'/'+encodeURIComponent(d.id)+'?alt=media',a,gen,{},readText);
  if(typeof payload!=='string'||bytes(payload)!==d.size||await hash(payload)!==d.digest)fail('cloudCorrupt');
  guard(a,gen);codec.validate(payload);return payload;
 }
 async function download(id){
  const {a,gen}=access(),d=known.get(id);if(!d)fail('cloudList');
  return checked(d,a,gen);
 }
 async function upload(raw,slot){
  const {a,gen}=access();if(![1,2,3].includes(slot))fail('cloudSlot');
  const {payload,name}=codec.prepare(raw),size=bytes(payload);
  if(size<1||size>MAX_CLOUD)fail('cloudSize');
  const h=await hash(payload);guard(a,gen);
  if(!/^[a-f0-9]{64}$/.test(h))fail('cloudCorrupt');
  const boundary='mfw_'+uuid().replace(/-/g,'');
  const meta={name,mimeType:'application/json',parents:['appDataFolder'],appProperties:{mf:MARK,slot:String(slot),digest:h}};
  const body='--'+boundary+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+JSON.stringify(meta)+'\r\n--'+boundary+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+payload+'\r\n--'+boundary+'--\r\n';
  // Limit multipart upload, not the portable career. Large careers remain local.
  if(bytes(body)>MAX_CLOUD)fail('cloudSize');
  let d;
  try{
   d=row(await get(UPLOAD,a,gen,{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+boundary},body}));
   if(d.slot!==slot||d.digest!==h||d.size!==size||await checked(d,a,gen)!==payload)fail('cloudCorrupt');
  }catch(e){guard(a,gen);if(['cloudAuth','cloudPermission','cloudRate','cloudOffline'].includes(e?.message))throw e;fail('cloudUnconfirmed');}
  guard(a,gen);known.set(d.id,d);return d;
 }
 // A plan binds the exact compared bytes, selected account generation,
 // remote file and local bridge. It cannot be reused after disconnect or apply.
 async function compare(slot,id,bridge){
  const {a,gen}=access(),d=known.get(id);
  if(!d||!codec.compare||![1,2,3].includes(slot))fail('cloudList');
  const expected=await bridge.read(slot);guard(a,gen);
  const remote=await checked(d,a,gen);guard(a,gen);
  if(await bridge.read(slot)!==expected)fail('cloudSlot');
  guard(a,gen);
  const plan=codec.compare(expected,remote);
  plans.set(plan,{gen,slot,id,bridge,expected,remote,digest:d.digest});return plan;
 }
 async function reconcile(plan,bridge){
  const {a,gen}=access(),p=plans.get(plan);
  if(!p||p.gen!==gen||p.bridge!==bridge||plan.relation!=='different'||!bridge.canReplace())fail('cloudCompare');
  plans.delete(plan);
  const d=known.get(p.id);
  if(!d||d.digest!==p.digest||await bridge.read(p.slot)!==p.expected)fail('cloudSlot');
  guard(a,gen);
  const remote=await checked(d,a,gen);
  if(remote!==p.remote)fail('cloudCompare');
  guard(a,gen);
  // Never write the replacement unless an independent immutable backup of
  // the exact outgoing local bytes has been created and verified by read-back.
  const backup=await upload(p.expected,p.slot);guard(a,gen);
  if(await bridge.read(p.slot)!==p.expected)fail('cloudSlot');
  guard(a,gen);
  await bridge.replace(p.slot,p.expected,remote);
  return backup;
 }
 function skippedCopies(){return account()?skipped:0;}
 return Object.freeze({connect,verify,disconnect,account,copies,skippedCopies,upload,download,compare,reconcile});
}
function authorize(oauth,id,hint=''){
 if(!configured(id)||typeof oauth?.initTokenClient!=='function')return Promise.reject(Error('cloudConfig'));
 return new Promise((resolve,reject)=>{
  let done=false;
  const finish=(error,value)=>{if(done)return;done=true;clearTimeout(timer);error?reject(error):resolve(value);};
  const timer=setTimeout(()=>finish(Error('cloudAuth')),120000);
  try{
   const c=oauth.initTokenClient({client_id:id,scope:SCOPE,include_granted_scopes:false,callback:r=>{
    try{token(r,Date.now);finish(null,r);}catch(e){finish(e);}
   },error_callback:r=>finish(Error(r?.type==='popup_failed_to_open'?'cloudPopup':'cloudAuth'))});
   const email=emailHint(hint);c.requestAccessToken(email?{prompt:'',login_hint:email}:{prompt:'select_account'});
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
function open(trigger,bridge=null){
 const root=globalThis,doc=root.document,tr=(ro,en)=>root.MFI18n?.getLanguage()==='en'?en:ro;
 if(active?.isConnected&&active.open)return;
 const host=trigger?.closest('#r23-panel,#r23-entry');if(!host)return;
 const id=root.MF_DRIVE_CONFIG?.clientId,enabled=configured(id)&&root.isSecureContext===true;
 if(enabled&&!client)client=create({fetcher:(...args)=>root.fetch(...args),online:()=>root.navigator.onLine!==false,codec:{prepare:raw=>snapshot(raw,root.MFR23Slots,root.MFWLocalCodec),validate:raw=>validatedPayload(raw,root.MFR23Slots,root.MFWLocalCodec),compare:(a,b)=>compareCopies(a,b,root.MFR23Slots)}});
 const d=doc.createElement('dialog');d.className='r24112-dialog r24112-menu-dialog';d.dataset.fr02Google='';d.setAttribute('aria-label','Google Drive');
 const head=doc.createElement('header');head.className='r24112-dialog-head';
 const back=doc.createElement('button');back.type='button';back.className='r23-btn';back.textContent=tr('Înapoi','Back');back.dataset.fr02GoogleBack='';
 const title=doc.createElement('h2');title.textContent='Google Drive';head.append(back,title);
 const body=doc.createElement('div');body.className='r24112-dialog-content';
 const note=doc.createElement('p');note.className='r23-note';note.textContent=tr('Salvează, restaurează sau compară copiile carierei. Nicio copie nu este înlocuită automat.','Back up, restore or compare career copies. No copy is replaced automatically.');
 const identity=doc.createElement('p');identity.dataset.fr02GoogleIdentity='';identity.hidden=true;
 const preference=doc.createElement('label'),remember=doc.createElement('input');preference.className='r23-note';preference.dataset.googleRemember='';remember.type='checkbox';remember.checked=true;preference.append(remember,doc.createTextNode(tr(' Reține contul pe acest dispozitiv',' Remember account on this device')));
 const status=doc.createElement('p');status.dataset.fr02GoogleStatus='';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const actions=doc.createElement('div');actions.className='r23-fields';
 const transfer=doc.createElement('section');transfer.dataset.fr02Transfer='';transfer.hidden=true;
 let busy=false,connecting=false,transferring=false,closed=false,sdkReady=!!root.google?.accounts?.oauth2,localSlot=null,remoteId='',remoteRows=null,accountSeen=false,comparison=null;
 const alive=()=>!closed&&d.isConnected&&d.open;
 const message=(state,ro,en)=>{if(alive()){status.dataset.state=state;status.textContent=tr(ro,en);}};
 const errors={
  cloudAccountMismatch:['A fost autorizat alt cont. Alege Schimbă contul pentru a-l folosi.','A different account was authorized. Choose Switch account to use it.'],
  cloudAuth:['Conectarea nu a fost confirmată sau a expirat.','Authorization was not confirmed or expired.'],
  cloudScope:['Permisiunea Drive necesară nu a fost acordată.','Required Drive permission was not granted.'],
  cloudPermission:['Accesul Drive a fost refuzat. Verifică permisiunile și configurarea API.','Drive access was denied. Check permissions and API configuration.'],
  cloudIdentity:['Identitatea contului nu a fost confirmată.','Account identity could not be confirmed.'],
  cloudPopup:['Fereastra Google nu s-a deschis. Permite ferestrele pop-up.','The Google window did not open. Allow pop-ups.'],
  cloudOffline:['Ești offline. Salvările locale rămân disponibile.','You are offline. Local saves remain available.'],
  cloudRate:['Google a limitat cererile. Reîncearcă mai târziu.','Google rate-limited the requests. Try again later.'],
  cloudSize:['Copia depășește limita acestei încărcări (4 MiB) sau a formatului local. Folosește exportul JSON.','Copy exceeds this upload limit (4 MiB) or local format limit. Use JSON export.'],
  cloudCorrupt:['Copia nu a trecut verificarea de integritate. Nu a fost restaurată.','Copy failed integrity verification. It was not restored.'],
  cloudUnconfirmed:['Încărcarea nu a fost confirmată. Verifică lista Drive înainte de a reîncerca.','Upload was not confirmed. Check the Drive list before retrying.'],
  cloudList:['Lista copiilor nu a putut fi confirmată. Actualizează lista.','Backup list could not be confirmed. Refresh the list.'],
  cloudSlot:['Slotul nu este liber sau copia locală s-a schimbat.','Slot is not empty or local copy changed.'],
  cloudCompare:['Comparația a expirat sau copiile nu pot fi reconciliate. Compară din nou.','Comparison expired or the copies cannot be reconciled. Compare again.'],
  conflict:['Copia locală s-a schimbat. Redeschide cariera.','Local copy changed. Reopen the career.'],
  storageBusy:['Salvarea locală este în curs. Reîncearcă.','Local save is in progress. Try again.'],
  locked:['Altă filă deține dreptul de scriere.','Another tab holds the writer lock.']
 };
 const confirmed=()=>message('connected','Cont conectat. Acces Google Drive confirmat.','Account connected. Google Drive access confirmed.');
 function action(key,ro,en,fn,primary=false){
  const b=doc.createElement('button');b.type='button';b.className='r23-btn'+(primary?' r23-primary':'');b.dataset.fr02GoogleAction=key;b.textContent=tr(ro,en);b.disabled=busy;b.addEventListener('click',fn);return b;
 }
 async function run(fn){
  if(busy||!alive())return;
  busy=true;paint();
  try{await fn();}catch(e){message('error',...(errors[e?.message]||['Conexiunea nu a putut fi verificată. Reîncearcă.','The connection could not be verified. Try again.']));}
  finally{busy=false;connecting=false;transferring=false;if(alive())paint();}
 }
 async function load(){
  message('loading','Se încarcă Google…','Loading Google…');
  if(root.navigator.onLine===false)fail('cloudOffline');
  await googleReady(root);sdkReady=true;readyMessage();
 }
 function transferRun(fn){return run(async()=>{transferring=true;back.disabled=true;await fn();});}
 function paintTransfer(a){
  transfer.replaceChildren();transfer.hidden=!a||!bridge;
  if(!a){remoteRows=null;remoteId='';accountSeen=false;comparison=null;return;}
  if(!bridge)return;
  if(!accountSeen){accountSeen=true;remoteRows=null;remoteId='';}
  const heading=doc.createElement('h3');heading.textContent=tr('Copii de siguranță','Backups');transfer.append(heading);
  let rows;try{rows=bridge.list();}catch(_){rows=[];}
  const field=(label,select)=>{const l=doc.createElement('label');l.className='r23-field';const span=doc.createElement('span');span.textContent=label;l.append(span,select);transfer.append(l);};
  const option=(s,value,label,disabled=false)=>{const o=doc.createElement('option');o.value=value;o.textContent=label;o.disabled=disabled;s.append(o);};
  // UAT03: three native, visible career choices, not an OS select popup.
  const available=rows.filter(r=>['occupied','empty'].includes(r.status)),occupied=available.filter(r=>r.status==='occupied');
  if(!available.some(r=>r.id===localSlot))localSlot=occupied.length===1?occupied[0].id:available.length===1?available[0].id:null;
  const local=doc.createElement('div');local.dataset.fr02LocalSlot='';local.className='mfw-google-slot-grid';local.setAttribute('role','group');local.setAttribute('aria-label',tr('Slot local','Local slot'));
  for(const r of rows){
   const b=doc.createElement('button');b.type='button';b.className='r23-btn mfw-google-slot';b.dataset.fr02SlotChoice=String(r.id);b.dataset.slotStatus=r.status;
   b.setAttribute('aria-pressed',String(r.id===localSlot));b.disabled=busy||!available.includes(r);
   const idLabel=doc.createElement('small');idLabel.textContent=tr('Slot ','Slot ')+r.id;
   const title=doc.createElement('strong');title.textContent=r.status==='occupied'?r.name:r.status==='empty'?tr('Liber','Empty'):tr('Indisponibil','Unavailable');
   const detail=doc.createElement('small');detail.textContent=r.status==='occupied'?tr('Sezon ','Season ')+r.season:r.status==='empty'?tr('Restaurare','Restore'):tr('Verifică salvarea','Check save');
   b.append(idLabel,title,detail);
   b.addEventListener('click',()=>{localSlot=r.id;comparison=null;paintTransfer(client.account());transfer.querySelector('[data-fr02-slot-choice="'+r.id+'"]')?.focus({preventScroll:true});});
   local.append(b);
  }
  transfer.append(local);
  const selected=rows.find(r=>r.id===localSlot);
  const save=action('upload','Salvează în Drive','Back up to Drive',()=>transferRun(async()=>{
   if(!selected||selected.status!=='occupied')fail('cloudSlot');
   if(!root.confirm(tr('Creezi o copie Google Drive pentru acest club?','Create a Google Drive copy of this club?')))return;
   message('checking','Se încarcă și se verifică copia…','Uploading and checking backup…');
   const raw=await bridge.read(selected.id);await client.upload(raw,selected.id);
   comparison=null;remoteRows=null;remoteId='';message('uploaded','Copia a fost salvată și verificată în Google Drive.','Backup saved and verified in Google Drive.');
  }),true);
  save.disabled=busy||selected?.status!=='occupied';
  const refresh=action('list','Vezi copiile Drive','View Drive backups',()=>transferRun(async()=>{
   message('checking','Se verifică lista Drive…','Checking Drive backups…');
   comparison=null;remoteRows=null;remoteId='';remoteRows=await client.copies();
   message('listed',remoteRows.length?'Alege copia pe care vrei să o restaurezi.':client.skippedCopies()?'Nu există copii valide disponibile.':'Nu există copii ale carierei în Drive.',remoteRows.length?'Choose the backup to restore.':client.skippedCopies()?'No valid backups available.':'No career backups in Drive.');
  }));
  transfer.append(save,refresh);
  if(remoteRows!==null&&client.skippedCopies()){
   const warning=doc.createElement('p');warning.className='r23-note';warning.dataset.fr04cSkipped=String(client.skippedCopies());
   warning.textContent=tr('Copii omise din cauza metadatelor nevalide: ','Backups omitted because of invalid metadata: ')+client.skippedCopies()+'. '+tr('Nu au fost șterse.','They were not deleted.');transfer.append(warning);
  }
  if(remoteRows?.length){
   const remote=doc.createElement('select');remote.dataset.fr02RemoteCopy='';remote.disabled=busy;
   option(remote,'',tr('Alege copia','Choose backup'));
   for(const r of remoteRows)option(remote,r.id,r.name+' · #'+r.slot+' · '+new Date(r.createdTime).toISOString().slice(0,19).replace('T',' ')+' UTC');
   if(!remoteRows.some(r=>r.id===remoteId))remoteId='';
   remote.value=remoteId;remote.addEventListener('change',()=>{remoteId=remote.value;comparison=null;paintTransfer(client.account());});
   field(tr('Copie Google Drive','Google Drive backup'),remote);
   const restore=action('restore','Restaurează în slotul liber','Restore into empty slot',()=>transferRun(async()=>{
    if(!selected||selected.status!=='empty'||!remoteId)fail('cloudSlot');
    if(!root.confirm(tr('Restaurezi copia selectată în slotul '+selected.id+'?','Restore the selected backup into slot '+selected.id+'?')))return;
    message('checking','Se descarcă și se verifică copia…','Downloading and checking backup…');
    const payload=await client.download(remoteId);if(!alive()||!client.account())fail('cloudAuth');
    await bridge.restore(selected.id,payload);
    message('restored','Cariera a fost restaurată și salvată local.','Career restored and saved locally.');
   }),true);
   restore.disabled=busy||selected?.status!=='empty'||!remoteId;
   if(selected?.status==='empty')transfer.append(restore);
   if(selected?.status==='occupied'){
    const compare=action('compare','Compară copiile','Compare copies',()=>transferRun(async()=>{
     comparison=null;message('checking','Se compară copiile confirmate…','Comparing confirmed copies…');
     comparison=await client.compare(selected.id,remoteId,bridge);
     message('compared','Comparație finalizată.','Comparison complete.');
    }),true);
    compare.disabled=busy||!remoteId;transfer.append(compare);
    if(comparison){
     const result=doc.createElement('section');result.dataset.fr02Comparison=comparison.relation;
     const line=(label,info)=>{const p=doc.createElement('p');p.className='r23-note';p.textContent=label+' · '+info.name+' · S'+info.season+' · '+tr('Zi','Day')+' '+info.day+' · R'+info.revision;result.append(p);};
     line(tr('Local','Local'),comparison.local);line('Drive',comparison.remote);
     const notice=doc.createElement('p');notice.setAttribute('role','status');
     notice.textContent=comparison.relation==='identical'?tr('Copiile sunt identice. Nu este necesară actualizarea.','Copies are identical. No update needed.'):comparison.relation==='otherClub'?tr('Cluburi sau identități diferite. Folosește un slot liber.','Different clubs or identities. Use an empty slot.'):tr('Copiile diferă. Revizia nu dovedește o evoluție comună. Alege ce progres păstrezi activ.','Copies differ. Revision does not prove common ancestry. Choose which progress stays active.');
     result.append(notice);
     if(comparison.relation==='different'){
      const hint=doc.createElement('p');hint.className='r23-note';
      hint.textContent=comparison.revisionOrder>0?tr('Drive are revizia mai mare.','Drive has the higher revision.'):comparison.revisionOrder<0?tr('Local are revizia mai mare.','Local has the higher revision.'):tr('Aceeași revizie, conținut diferit.','Same revision, different contents.');
      result.append(hint);
      if(bridge.canReplace()){
       const use=action('reconcile','Preia copia Drive','Use Drive copy',()=>transferRun(async()=>{
        if(!root.confirm(tr('Preiei copia Drive? Progresul local va fi salvat și verificat în Drive înainte de înlocuire.','Use the Drive copy? Local progress will be backed up and verified in Drive before replacement.')))return;
        const plan=comparison;comparison=null;
        message('checking','Se protejează copia locală înainte de actualizare…','Protecting local backup before update…');
        await client.reconcile(plan,bridge);remoteRows=null;remoteId='';
        message('reconciled','Cariera a fost actualizată. Copia locală anterioară este păstrată local și în Drive.','Career updated. Previous local copy retained locally and in Drive.');
       }),true);
       result.append(use);
      }else{
       const p=doc.createElement('p');p.textContent=tr('Actualizarea unui slot ocupat necesită stocarea tranzacțională IndexedDB. Folosește un slot liber.','Updating an occupied slot requires transactional IndexedDB storage. Use an empty slot.');result.append(p);
      }
     }
     transfer.append(result);
    }
   }
  }
 }
 function readyMessage(){
  const hint=rememberedAccount(root);
  if(hint)message('remembered','Cont reținut: '+hint+' · Reconectează pentru a accesa Drive.','Remembered account: '+hint+' · Reconnect to access Drive.');
  else message('ready','Alege contul Google.','Choose your Google account.');
 }
 function connectAction(switchAccount=false){
  return run(async()=>{
   connecting=true;message('checking','Se verifică autorizarea…','Checking authorization…');
   if(root.navigator.onLine===false)fail('cloudOffline');
   const hint=switchAccount?'':rememberedAccount(root);
   const r=await authorize(root.google.accounts.oauth2,id,hint);if(!alive())return;
   const a=await client.connect(r,hint);
   if(alive()){rememberAccount(root,remember.checked?a.email:'');confirmed();}
   else if(active===d)client.disconnect();
  });
 }
 function paint(){
  back.disabled=busy&&transferring;
  actions.replaceChildren();
  const a=enabled?client.account():null;identity.hidden=!a;identity.textContent=a?(a.email||a.name||tr('Cont Google','Google account')):'';
  paintTransfer(a);refreshEntry(root);preference.hidden=!enabled||!!a;remember.disabled=busy;
  if(!enabled)return;
  if(a){
   actions.append(action('verify','Verifică accesul','Verify access',()=>run(async()=>{
    message('checking','Se verifică accesul…','Checking access…');await client.verify();confirmed();
   }),true),action('disconnect','Deconectează','Disconnect',()=>{client.disconnect();rememberAccount(root,'');message('disconnected','Cont deconectat din joc.','Account disconnected from the game.');paint();}));
  }else if(sdkReady){
   const hint=rememberedAccount(root);
   actions.append(action('connect',hint?'Reconectează Google':'Conectează Google',hint?'Reconnect Google':'Connect Google',()=>connectAction(),true));
   if(hint)actions.append(action('switch','Schimbă contul','Switch account',()=>connectAction(true)),action('forget','Uită contul','Forget account',()=>{rememberAccount(root,'');readyMessage();paint();}));
  }else {
   actions.append(action('retry','Încarcă Google','Load Google',()=>run(load),true));
   if(rememberedAccount(root))actions.append(action('forget','Uită contul','Forget account',()=>{rememberAccount(root,'');readyMessage();paint();}));
  }
 }
 back.addEventListener('click',()=>{if(!transferring)d.close();});
 d.addEventListener('cancel',e=>{if(transferring)e.preventDefault();});
 d.addEventListener('close',()=>{closed=true;if(connecting&&client)client.disconnect();if(active===d)active=null;d.remove();bridge?.close();if(trigger.isConnected)trigger.focus({preventScroll:true});else if(host.id==='r23-entry')host.querySelector('[data-fr02-google-entry]')?.focus({preventScroll:true});});
 const resume=()=>{if(!alive()||busy)return;const had=identity.hidden===false;if(had&&!client?.account()){readyMessage();paint();}else refreshEntry(root);};
 root.addEventListener('pageshow',resume);doc.addEventListener('visibilitychange',resume);d.addEventListener('close',()=>{root.removeEventListener('pageshow',resume);doc.removeEventListener('visibilitychange',resume);});
 body.append(note,identity,status,preference,actions,transfer);d.append(head,body);host.append(d);active=d;d.showModal();paint();
 if(!enabled)message('unavailable','Google Drive necesită configurarea OAuth și o adresă HTTPS autorizată.','Google Drive requires OAuth configuration and an authorized HTTPS address.');
 else if(client.account())message('connected','Cont conectat. Poți verifica din nou accesul.','Account connected. You can verify access again.');
 else if(sdkReady)readyMessage();
 else run(load);
}
if(typeof globalThis.document!=='undefined'&&typeof globalThis.addEventListener==='function'){globalThis.addEventListener('pageshow',()=>refreshEntry());globalThis.document.addEventListener('visibilitychange',()=>refreshEntry());}
 return Object.freeze({create,authorize,configured,open,refreshEntry,rememberedAccount,rememberAccount,snapshot,validatedPayload,compareCopies,SCOPE,ABOUT,CHECK,MARK,MAX_CLOUD,UPLOAD});
});
