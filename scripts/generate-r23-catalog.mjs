// Build-time read-only projection of the R22 catalog. No career/finance initialization.
import {withPyramid} from './catalog-pyramid.mjs';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';
import { createEngineContext } from './engine-harness.mjs';
const source = readFileSync('js/engine.js','utf8');
const hash = createHash('sha256').update(source).digest('hex');
if (hash !== '53cd9d639a3bde28c4b920513f4f8a90aa06ef6cd5542ee761fae585b87c658b') throw Error('R22 catalog source differs; review before regenerating');
const c = createEngineContext(source);
const i18n=vm.createContext({}); vm.runInContext(readFileSync('js/mf-i18n.js','utf8'),i18n);
const catalog = JSON.parse(vm.runInContext(`chooseWorld2917(true); JSON.stringify(WORLD.map(l=>({code:l[1],name:l[0],divisions:countryDivisions(l,true).map(d=>({tier:d,provisional:d>2&&l[1]!=='ROU',clubs:leagueRatings(l,d).map(([name,rating],i)=>({id:l[1]+':'+d+':'+(i+1),name,rating}))})),names:NAMES[NAME_MAP[l[1]]||l[1]]||[FIRST,LAST]})))`,c));
for(const country of catalog) country.en=i18n.MFI18n.translate(country.name,'en');
if(catalog.length!==79||catalog.some(c=>!c.divisions.length||c.divisions.some(d=>d.clubs.length<2||d.clubs.some(t=>!t.name||!Number.isFinite(t.rating)))))throw Error('Invalid catalog projection');
const data={sourceSha256:hash,countries:catalog};
const projection='/* Generated from R22; see scripts/generate-r23-catalog.mjs. Fictional clubs and player name pools. */\n(function(root){const data='+JSON.stringify(data)+';if(typeof module!=="undefined"&&module.exports)module.exports=data;else root.MFR23Catalog=data;})(globalThis);\n';
const output=withPyramid(projection);
if(process.argv.includes('--check')){if(readFileSync('js/r23-catalog.js','utf8')!==output)throw Error('Catalog projection differs');}else writeFileSync('js/r23-catalog.js',output);
console.log(`${catalog.length} associations, ${catalog.reduce((n,c)=>n+c.divisions.length,0)} divisions, ${catalog.reduce((n,c)=>n+c.divisions.reduce((m,d)=>m+d.clubs.length,0),0)} fictional clubs; source ${hash}`);
