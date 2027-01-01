import { createHash, webcrypto } from 'node:crypto';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { createEngineContext } from './engine-harness.mjs';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const context = createEngineContext(read('js/engine.js'));
Object.assign(context, {
  Blob, Response, CompressionStream, DecompressionStream, atob, btoa,
  crypto: webcrypto, AbortController, document: { addEventListener() {}, querySelectorAll: () => [] }, navigator: { onLine: true }, setInterval() {}, URLSearchParams,
});
// Exercise the production encoder and multipart builder without a Google session.
const cloud = read('js/cloud-save.js').replace(/\}\)\(\);\s*window\.mfBoot2915\(\);[\s\S]*$/, `
globalThis.measureDrive = { encode, multipart, limit, createCopy, setSession };
})();`);
vm.runInContext(cloud, context);
const result = await vm.runInContext(`(async () => {
  startSyntheticCareer({name:RO_DRAFT_2917[0][0][0],country:'România',difficulty:'accesibil',seed:2917});
  const audit=runAudit29(3);
  const completed=audit.rows.filter(x=>x.completed).length;
  if(completed<1||Object.keys(audit.errors).length)throw Error('The seed did not generate valid seasons');
  const template=state;
  const ids={remote:1,career:'29170000-0000-4000-8000-000000000001',revision:'29170000-0000-4000-8000-000000000002'};
  const revision='29170000-0000-4000-8000-000000000003',hash='0'.repeat(64),boundary='mf_'+'0'.repeat(32);
  const fields=['history','honours','globalHistory','globalClubHistory','superHistory','financeYears','academyHistory','nationalHistory','marketHistory25'];
  const records=Object.values(template.competitionArchive292.entries).filter(row=>row.season===1);
  const output=[];
  for(const years of [completed,100,500]){
    const career={...template,mfCloudId2914:ids.career};
    if(years!==completed){
      career.season=years;
      for(const field of fields){
        const reference=template[field]||[];
        if(reference.length)career[field]=Array.from({length:years},(_,n)=>({...reference[n%reference.length],season:n+1}));
      }
      career.competitionArchive292={schema:1,entries:Object.fromEntries(Array.from({length:years},(_,n)=>
        records.map(row=>[row.kind+'|'+row.region+'|'+(n+1),{...row,season:n+1}])).flat())};
    }
    validateSave(career);
    const snapshot=await snapshot177(career);
    const packedBytes=typeof snapshot.packed==='string'?new Blob([snapshot.packed]).size:snapshot.packed.size;
    const prefix=STORAGE_PREFIX176.length;
    const mediaBytes=prefix+4*Math.ceil(packedBytes/3);
    const overhead=measureDrive.multipart(ids,career,'',hash,revision,boundary).size;
    const multipartBytes=mediaBytes+overhead;
    let verifiedExact=false;
    try{
      const payload=await measureDrive.encode(snapshot.compact);
      const measured=measureDrive.multipart(ids,career,payload,hash,revision,boundary).size;
      if(measured!==multipartBytes)throw Error('Unexpected size');
      verifiedExact=true;
    }catch(error){if(!error.mfSafe)throw error;}
    output.push({years,projected:years!==completed,raw:snapshot.rawSize,compact:snapshot.compactSize,
      gzip:packedBytes,media:mediaBytes,multipart:multipartBytes,limit:measureDrive.limit,
      fits:multipartBytes<=measureDrive.limit,verifiedExact});
  }
  return {completed,output};
})()`, context, { timeout: 180_000 });

let requests = 0;
context.fetch = async () => ({ status: 200, ok: true, json: async () => {
  requests++;
  return { id: 'test' };
} });
const boundary = await vm.runInContext(`(async()=>{
  const id='29170000-0000-4000-8000-000000000001',link={career:id,remote:1};
  const session={id:'mock',token:'mock',expires:Date.now()+60_000};
  measureDrive.setSession(session);
  const hash='0'.repeat(64),separator='mf_'+'0'.repeat(32);
  const overhead=measureDrive.multipart(link,state,'',hash,id,separator).size;
  const payload='x'.repeat(measureDrive.limit-overhead);
  await measureDrive.createCopy(link,state,payload,hash,id,session);
  try{await measureDrive.createCopy(link,state,payload+'x',hash,id,session);}
  catch(error){if(error.mfSafe)return {accepted:measureDrive.limit,rejected:measureDrive.limit+1};throw error;}
  throw Error('Oversize request accepted');
})()`, context);
if (requests !== 1) throw Error('Oversize request reached transport');
console.log(JSON.stringify({ seed: 2917, engineSha256: createHash('sha256').update(read('js/engine.js')).digest('hex'),
  ...result, boundary }, null, 2));
