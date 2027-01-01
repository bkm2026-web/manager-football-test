// R20-C historical A/B and R20-C.1 integrated opening-budget checks.
// This helper does NOT modify js/engine.js or any real career.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {createEngineContext} from './engine-harness.mjs';
export function roundOpeningCash20C(raw){
 if(!Number.isFinite(raw)||raw<=0)throw Error('Invalid opening budget');
 const old=Math.round(raw/100000)*100000;
 return old>0?old:Math.max(1000,Math.round(raw/1000)*1000);
}
const expression='(div===1?(Math.max(c.budget,2e6)*fac*.54):(900000*(1+Math.max(0,str-(DIVS[2].avg-6))*.17)*fac))';
const legacyExpression='budget:Math.round('+expression+'/100000)*100000';
const finerExpression='budget:('+roundOpeningCash20C.toString()+')('+expression+')';
function openingCashVariant(source){
 const old=source.split(legacyExpression).length-1, fine=source.split(finerExpression).length-1;
 if(old===1&&fine===0)return 'legacy';
 if(old===0&&fine===1)return 'finer';
 throw Error('Unsupported or ambiguous opening budget formula');
}
export function prototypeOpeningCash20C(source){
 return openingCashVariant(source)==='finer'?source:source.replace(legacyExpression,finerExpression);
}
export function legacyOpeningCash20C(source){
 return openingCashVariant(source)==='legacy'?source:source.replace(finerExpression,legacyExpression);
}
export function scanOpeningCash20C(source){
 const scan=src=>{const c=createEngineContext(src);return JSON.parse(vm.runInContext(`JSON.stringify((()=>{const out=[];for(const l of WORLD_DRAFT_2917){configureCountry(l[0]);if(activeCode()!==l[1])throw Error('Wrong association');for(const d of domesticDivs()){for(const [name,str] of leagueRatings(l,d)){const b=clubStart(d,str).budget;if(!Number.isFinite(b)||b<0)throw Error('Invalid starting budget');out.push({code:l[1],division:d,name,str,budget:b});}}}return out})())`,c,{timeout:30000}));};
 const runtimeSha256=createHash('sha256').update(source).digest('hex');source=legacyOpeningCash20C(source);
 const a=scan(source),b=scan(prototypeOpeningCash20C(source));if(a.length!==b.length)throw Error('Coverage mismatch');const changes=[];
 for(const [i,x] of a.entries()){const y=b[i];if([x.code,x.division,x.name,x.str].join('|')!==[y.code,y.division,y.name,y.str].join('|')||y.budget<=0||(x.budget>0&&x.budget!==y.budget))throw Error('Unintended opening budget change');if(x.budget!==y.budget)changes.push({...x,prototype:y.budget});}
 return {schema:1,runtimeSha256,engineSha256:createHash('sha256').update(source).digest('hex'),prototypeSha256:createHash('sha256').update(prototypeOpeningCash20C(source)).digest('hex'),clubs:a.length,associations:new Set(a.map(x=>x.code)).size,divisions:new Set(a.map(x=>x.code+'|'+x.division)).size,unchanged:a.length-changes.length,changed:changes.length,groups:Object.fromEntries([...new Set(changes.map(x=>x.code+'|'+x.division))].map(k=>[k,changes.filter(x=>x.code+'|'+x.division===k).length])),changes};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){const source=fs.readFileSync(new URL('../js/engine.js',import.meta.url),'utf8'),result=scanOpeningCash20C(source);console.log(JSON.stringify(result,null,2));}
