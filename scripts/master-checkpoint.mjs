// Test-only, local synthetic careers. No production writes.
import fs from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {createEngineContext} from './engine-harness.mjs';
export const hash = data => createHash('sha256').update(data).digest('hex');
export function saveCheckpoint(path, payload) {
  const data=JSON.stringify(payload), tmp=path+'.tmp-'+process.pid;
  try { fs.writeFileSync(tmp, JSON.stringify({sha256:hash(data),data}), {flag:'wx',mode:0o600}); fs.renameSync(tmp,path); }
  finally { if(fs.existsSync(tmp))fs.unlinkSync(tmp); }
}
export function loadCheckpoint(path, sourceHash) {
  const envelope=JSON.parse(fs.readFileSync(path,'utf8'));
  if(typeof envelope.data!=='string'||hash(envelope.data)!==envelope.sha256)throw Error('Checkpoint checksum mismatch');
  const p=JSON.parse(envelope.data);
  if(p.version!==1||p.sourceHash!==sourceHash||!['ready','closed'].includes(p.phase)||!Array.isArray(p.reports)||!p.snapshot?.state||!Number.isSafeInteger(p.snapshot.uid)||p.snapshot.uid<1||!Number.isInteger(p.snapshot.rng)||p.snapshot.rng<0||p.snapshot.rng>0xffffffff||p.snapshot.state.masterProfile21!=='master'||!!p.snapshot.state.seasonOver!==(p.phase==='closed'))throw Error('Invalid/incompatible checkpoint');
  return p;
}
export function context(source, config, snapshot, timeout=180000) {
  const c=createEngineContext(source); c.config=config; c.snapshot=snapshot;
  vm.runInContext(`Date.now=()=>1700000000000;render=()=>{};noSave=true;
    if(snapshot){state=JSON.parse(JSON.stringify(snapshot.state));configureCountry(state.country);fCountry=snapshot.fCountry;uidCounter=snapshot.uid;restoreSyntheticRng(snapshot.rng);}
    else{selectedChallenge='zero';startSyntheticCareer(config);if(state.country!==config.country)throw Error('Unexpected country');state.club.deleg241.economyMF31='balanced';state.masterProfile21='master';}
    if(!masterFullActive21())throw Error('Master inactive');validateSave(state);`,c,{timeout});
  return c;
}
export function capture(c, timeout=180000) {
  return JSON.parse(vm.runInContext(`validateSave(state);JSON.stringify({state,uid:uidCounter,rng:syntheticRngState,fCountry})`,c,{timeout}));
}
