// G07: build and serve two immutable allowlisted stages on loopback only.
// No deploy, no browser profile, no HTTPS or physical-device certification.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {createServer} from 'node:http';
import {mkdirSync,readFileSync,readdirSync,writeFileSync,existsSync} from 'node:fs';
import {join,resolve,relative,extname} from 'node:path';
import {pathToFileURL} from 'node:url';
const [candidate,baseline,out]=process.argv.slice(2).map(x=>resolve(x));
assert.ok(candidate&&baseline&&out,'Usage: node check-mfw-fa2-staging.mjs FA2 FA1 NEW_OUTPUT');
assert.ok(!existsSync(out),'Use a new output directory');
for(const root of [candidate,baseline])assert.ok(relative(root,out).startsWith('..'),'Output must be outside source');
mkdirSync(out,{recursive:true});
const report={status:'RUNNING',physicalGate:'OPEN',limits:'Loopback HTTP, no Service Worker/browser in this script, no real HTTPS or deployment',stages:[],checks:[],errors:[]};
const sha=b=>createHash('sha256').update(b).digest('hex');
const persist=()=>writeFileSync(join(out,'staging-report.json'),JSON.stringify(report,null,2)+'\n');
const check=(label,details={})=>{report.checks.push({label,...details});persist();console.log('PASS '+label+' '+JSON.stringify(details));};
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.ttf':'font/ttf','.txt':'text/plain; charset=utf-8'};
const expected=[
 {root:baseline,name:'fa1',sha:'c22e0d93cb6df6c762ab8002096311b057814d18',release:'3.1-seven-worlds-rc8-master-integration-r11-3-r25.10.36-cx5-hotfix6-fa1'},
 {root:candidate,name:'fa2',sha:process.env.FA2_SHA,release:'3.1-seven-worlds-rc8-master-integration-r11-3-r25.10.36-cx5-hotfix6-fa2'}
];
const banned=['CNAME','docs/r25-10-33-qa/fixtures/season-50.json','tests/basic-current-storage-release-gate.test.mjs','.git/config','.github/workflows/mf-final-acceptance.yml','scripts/pwa-release.mjs','package.json','staging-report.json'];
function walk(root,dir=root){
 return readdirSync(dir,{withFileTypes:true}).flatMap(e=>{
  const p=join(dir,e.name);assert.ok(e.isFile()||e.isDirectory(),'Unexpected special file '+p);
  return e.isDirectory()?walk(root,p):[relative(root,p).replaceAll('\\','/')];
 });
}
let server,active;
try{
 for(const spec of expected){
  assert.equal(execFileSync('git',['-C',spec.root,'rev-parse','HEAD'],{encoding:'utf8'}).trim(),spec.sha);
  const api=await import(pathToFileURL(join(spec.root,'scripts/pwa-release.mjs')).href);
  assert.equal(api.readPwaRelease(spec.root),spec.release);
  const dir=join(out,spec.name);
  const raw=execFileSync('node',[join(spec.root,'scripts/build-r25-10-27-staging.mjs'),spec.root,dir],{encoding:'utf8',maxBuffer:4*1024*1024});
  const result=JSON.parse(raw);
  assert.equal(result.status,'PASS');assert.equal(result.release,spec.release);
  const allow=[...api.pwaAssets,'sw.js','start2917p1.html','fonts/Barlow/OFL.txt','fonts/BigShoulders/OFL.txt'];
  assert.equal(api.pwaAssets.length,78);assert.equal(allow.length,82);
  assert.deepEqual(walk(dir).sort(),allow.slice().sort());
  assert.deepEqual(Object.keys(result.sha256).sort(),allow.slice().sort());
  for(const name of allow){
   const src=readFileSync(join(spec.root,name)),staged=readFileSync(join(dir,name));
   assert.deepEqual(staged,src);assert.equal(sha(staged),result.sha256[name],name);
  }
  for(const name of banned)assert.ok(!existsSync(join(dir,name)),name);
  const worker=readFileSync(join(dir,'sw.js'),'utf8');
  assert.ok(worker.includes(api.buildPwaWorkerBlock(spec.root)));
  const hashes=JSON.parse(worker.match(/const ASSET_HASHES = (\{[\s\S]*?\});/)[1]);
  assert.deepEqual(Object.keys(hashes),api.pwaAssets);
  for(const [name,hash] of Object.entries(hashes))assert.equal(hash,result.sha256[name],name);
  assert.equal(readFileSync(join(dir,'index.html'),'utf8'),readFileSync(join(dir,'start.html'),'utf8'));
  const entry=readFileSync(join(dir,'index.html'),'utf8');
  const links=[...entry.matchAll(/(?:src|href)="\.\/([^"?]+)\?v=([^"]+)"/g)];
  assert.ok(links.length>=60);
  for(const [,name,version] of links){assert.equal(version,spec.release,name);assert.ok(allow.includes(name),name);}
  const manifest=JSON.parse(readFileSync(join(dir,'manifest.webmanifest'),'utf8'));
  assert.equal(manifest.orientation,'landscape');assert.equal(manifest.scope,'./');assert.equal(manifest.start_url,'./');
  for(const icon of manifest.icons){const [name,query]=icon.src.split('?v=');assert.ok(allow.includes(name));assert.equal(query,spec.release);}
  const stage={...spec,dir,allow,assets:api.pwaAssets,hashes:result.sha256,bytes:result.bytes};
  report.stages.push({name:spec.name,sha:spec.sha,release:spec.release,files:allow.length,bytes:stage.bytes,sha256:stage.hashes});
  spec.stage=stage;
  check('allowlist + source bytes + generated inventory '+spec.name,{files:allow.length,assets:api.pwaAssets.length,bytes:stage.bytes,versionedLinks:links.length});
 }
 const [prev,next]=expected.map(x=>x.stage);
 const changed=prev.allow.filter(p=>prev.hashes[p]!==next.hashes[p]).sort();
 assert.deepEqual(changed,['index.html','js/r25-ui-workspace.js','css/mfw-cx-live.css','manifest.webmanifest','start.html','sw.js'].sort());
 const workerLogic=s=>readFileSync(join(s.dir,'sw.js'),'utf8').replace(/\/\/ BEGIN GENERATED PWA RELEASE\n[\s\S]*?\/\/ END GENERATED PWA RELEASE/,'');
 assert.equal(workerLogic(prev),workerLogic(next),'Unexpected worker logic change');
 check('FA2 delta confined to section UI and versioned startup inventory',{changed});
 server=createServer((req,res)=>{
  const url=new URL(req.url,'http://127.0.0.1');
  const prefix='/acceptance/';
  if(!url.pathname.startsWith(prefix)){res.writeHead(404).end();return;}
  const path=decodeURIComponent(url.pathname.slice(prefix.length))||'index.html';
  if(!active.allow.includes(path)){res.writeHead(404).end();return;}
  const bytes=readFileSync(join(active.dir,path));
  res.writeHead(200,{'Content-Type':mime[extname(path)]||'application/octet-stream','Cache-Control':'no-store','Content-Length':bytes.length});
  res.end(bytes);
 });
 await new Promise((ok,fail)=>{server.once('error',fail);server.listen(0,'127.0.0.1',ok)});
 const origin='http://127.0.0.1:'+server.address().port+'/acceptance/';
 async function served(stage,phase){
  active=stage;
  let requests=0;
  async function get(name,url){
   const r=await fetch(url,{cache:'no-store',redirect:'error'});
   assert.equal(r.status,200,name);
   assert.equal(sha(Buffer.from(await r.arrayBuffer())),stage.hashes[name],name+' served bytes');
   assert.equal(r.headers.get('content-type'),mime[extname(name)]||'application/octet-stream');
   requests++;
  }
  for(const name of stage.allow)await get(name,origin+name);
  for(const name of stage.assets)await get(name,origin+name+'?v='+stage.release);
  await get('index.html',origin);
  for(const name of banned){const r=await fetch(origin+name);assert.equal(r.status,404,name);requests++;}
  check(phase,{release:stage.release,servedHashRequests:requests-banned.length,blockedPaths:banned.length,totalRequests:requests});
 }
 await served(prev,'serve original FA1');
 await served(next,'switch server to exact FA2');
 await served(prev,'restore original server content (HTTP rehearsal only)');
 report.status='PASS';
}catch(e){report.status='FAIL';report.errors.push(String(e.stack||e));console.error(e);process.exitCode=1;}
finally{if(server)await new Promise(ok=>server.close(ok));persist();}
