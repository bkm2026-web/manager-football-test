/* Deliberately limited IndexedDB test double: async request ordering, serialized
 * transactions, atomic commit/abort and injectable faults. NOT browser IDB. */
(function(root){function create(initial=[]){
 const control={records:new Map(initial),failNext:false,failReadback:false,failOpen:false,delay:1,transactions:0,commits:0,aborts:0,strict:0};let exists=initial.length>0,tail=Promise.resolve();
 const clone=v=>v===undefined?undefined:structuredClone(v);
 function transaction(name,mode,options){
  if(name!=='confirmed'||mode!=='readwrite')throw Error('test model contract');if(options?.durability==='strict')control.strict++;
  control.transactions++;let tasks=[],ended=false,started=false,work,wrote=false,settle;const tx={error:null,objectStore:()=>({get(k){const r={};tasks.push(()=>{r.result=clone(work.get(k));if(wrote&&control.failReadback){control.failReadback=false;r.result=undefined;}r.onsuccess?.();});return r;},put(v,k){const r={};tasks.push(()=>{wrote=true;work.set(k,clone(v));r.onsuccess?.();});return r;}}),abort(){if(ended)throw Error('inactive');ended=true;control.aborts++;setTimeout(()=>{tx.onabort?.();settle?.();},0);}};
  const run=()=>new Promise(resolve=>{settle=resolve;started=true;work=new Map([...control.records].map(([k,v])=>[k,clone(v)]));function drain(){if(ended)return;if(tasks.length){try{tasks.shift()();}catch(e){tx.error=e;tx.abort();return;}setTimeout(drain,0);return;}if(wrote&&control.failNext){control.failNext=false;tx.error=Object.assign(Error('quota injected'),{name:'QuotaExceededError'});tx.abort();return;}ended=true;if(wrote){control.records=work;control.commits++;}tx.oncomplete?.();resolve();}setTimeout(drain,control.delay);});tail=tail.then(run);return tx;
 }
 const db={objectStoreNames:{contains:()=>exists},createObjectStore(){exists=true;},transaction,close(){}};
 const idb={open(){const req={};setTimeout(()=>{if(control.failOpen){req.error=Error('open injected');req.onerror?.();return;}req.result=db;if(!exists)req.onupgradeneeded?.();req.onsuccess?.();},0);return req;}};
 return {idb,control};
}if(typeof module!=='undefined'&&module.exports)module.exports={create};else root.MFWIDBTestModel={create};})(globalThis);
