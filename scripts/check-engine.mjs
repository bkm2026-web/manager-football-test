// Node VM smoke test: no browser, network, player saves or writes to game state on disk.
// Run from the repository root. Add --root PATH to test another snapshot.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createEngineContext } from './engine-harness.mjs';
const args = process.argv.slice(2);
const opt = (key, fallback) => args.includes(key) ? args[args.indexOf(key)+1] : fallback;
const root = path.resolve(opt('--root','.'));
const seed = Number(opt('--seed','2917'));
const seasons = Number(opt('--seasons','1'));
const difficulty = opt('--difficulty','accesibil');
const timeout = Number(opt('--timeout-ms','180000'));
if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff || ![1,3,5,10,25,50,100,200,500].includes(seasons) || !['accesibil','realist','expert'].includes(difficulty) || !Number.isInteger(timeout) || timeout < 1000) throw Error('Invalid seed, season count, difficulty or timeout.');
const source = fs.readFileSync(path.join(root,'js/engine.js'),'utf8');
const context = () => createEngineContext(source);
const cat = JSON.parse(vm.runInContext(`JSON.stringify({countries:WORLD_DRAFT_2917.map(x=>({code:x[1],name:x[0],divisions:x[1]==='ROU'?RO_DRAFT_2917.map(d=>d.map(t=>t[0])):[x[4],...(x[5]?[x[5][2]]:[]),...globalExpansionInventory().filter(l=>l.code===x[1]).map(l=>l.clubs.map(c=>c.name))]})),provisional:[...WORLD_PROVISIONAL_2917,...globalExpansionInventory().flatMap(l=>l.clubs.map(c=>c.name))]})`,context()));
const allNames=cat.countries.flatMap(c=>c.divisions.flat());
const leagues=cat.countries.reduce((n,c)=>n+c.divisions.length,0);
const provisional=new Set(cat.provisional);
let failures=0;
const check=(ok,msg)=>{console.log(`${ok?'PASS':'FAIL'} ${msg}`);if(!ok)failures++;};
check(cat.countries.length===79 && new Set(cat.countries.map(c=>c.code)).size===79,'79 unique associations');
check(leagues===174,'174 leagues (expanded universe)');
check(allNames.length===2590 && new Set(allNames).size===2590,'2590 unique club names (expanded universe)');
check(JSON.stringify(cat.countries.find(c=>c.code==='ROU').divisions.map(d=>d.length))==='[16,22,12,12]','Romania has 4 divisions: 16/22/12/12');
check([...provisional].every(n=>allNames.includes(n)),'Provisional names refer to catalog clubs');
const geographicPath = path.join(root, 'catalog/geonames-v1.tsv');
let geographic = null;
if (fs.existsSync(geographicPath)) {
  const [header, ...lines] = fs.readFileSync(geographicPath, 'utf8').trimEnd().split('\n');
  const columns = header.split('\t');
  const nameColumn = columns.indexOf('engine_name');
  const statusColumn = columns.indexOf('status');
  const entries = lines.map(line => line.split('\t'));
  const keys = new Set(entries.map(row => row[nameColumn]));
  const expansionPath = path.join(root, 'catalog/expansion-identity.json');
  const expansion = fs.existsSync(expansionPath) ? JSON.parse(fs.readFileSync(expansionPath,'utf8')) : [];
  for(const row of expansion) keys.add(row.engine_name);
  geographic = {
    sharedLocality: expansion.length,
    covered: allNames.filter(name => keys.has(name)).length,
    pendingRural: entries.filter(row => row[statusColumn] === 'rural_status_pending').length,
  };
  console.log(`GeoNames display catalog: ${geographic.covered}/${allNames.length} clubs covered; ${geographic.pendingRural} localities need rural status review.`);
  console.log(`Provisional catalog names: ${provisional.size} provisional identifiers preserved for existing careers.`);
} else {
  console.log(`Catalog: ${provisional.size} provisional club names; other names are not automatically verified rural localities.`);
}
if (args.includes('--strict-catalog')) {
  if (geographic) {
    check(geographic.covered === allNames.length, 'Release gate: all standard clubs have sourced display names');
    check(!geographic.sharedLocality, 'Release gate: no shared-locality expansion placeholders');
    check(geographic.pendingRural === 0, 'Release gate: zero pending rural classifications');
  } else {
    check(provisional.size === 0, 'Release gate: zero provisional names');
  }
}
if(args.includes('--catalog-json')) {
  fs.writeFileSync(opt('--catalog-json'),JSON.stringify({description:'Global expanded snapshot, not an externally verified locality database. Position is a catalog position, not a save ID.',countries:cat.countries.map(c=>({...c,divisions:c.divisions.map((d,i)=>({division:i+1,clubs:d.map((name,j)=>({position:j+1,name,status:provisional.has(name)?'provisional':'requires_source_review'}))}))}))},null,2)+'\n');
}
const results=[];
const lowest=args.includes('--lowest');
if(!args.includes('--catalog-only')){
  const selected=opt('--countries','ROU');
  const countries=selected==='all'?cat.countries: selected.split(',').map(code=>cat.countries.find(c=>c.code===code)).map((c,i)=>{if(!c)throw Error('Unknown association: '+selected.split(',')[i]);return c;});
  for(const country of countries){
    const c=context();
    const config={name:lowest?'FC Stability Test':country.divisions[0][0],country:country.name,difficulty,seed,seasons,takeover:!lowest};
    c.testConfig=config;
    try{
      const r=JSON.parse(vm.runInContext(`if(!testConfig.takeover)selectedChallenge='zero';startSyntheticCareer(testConfig);const audit=runAudit29(testConfig.seasons);validateSave(state);JSON.stringify({completed:audit.rows.filter(x=>x.completed).length,matches:audit.total.matches,errors:audit.errors,warnings:audit.warnings,stop:audit.stop,elapsedMs:audit.elapsedMs,finalSeason:state.season,rows:audit.rows,aiMatches:audit.total.aiMatches})`,c,{timeout}));
      results.push({code:country.code,...config,...r});
      check(r.completed===seasons && Object.keys(r.errors).length===0,`${country.code}: ${r.completed}/${seasons} seasons; ${r.matches} matches; errors=${JSON.stringify(r.errors)}; warnings=${JSON.stringify(r.warnings)}`);
    }catch(e){results.push({code:country.code,...config,error:e.message});check(false,`${country.code}: ${e.message}`);}
  }
}
if(args.includes('--report')) fs.writeFileSync(opt('--report'),JSON.stringify({test:'Node VM, not production/browser',seed,seasons,difficulty,provisional:provisional.size,geographic,results,failures},null,2)+'\n');
process.exitCode=failures?1:0;
