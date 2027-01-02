// EVO-01c · Isolate one promotion review on the *same* EVO-01b roster and
// candidate pool before that year's transfers. Do not advance or edit saves.
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {gunzipSync} from 'node:zlib';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {starts} from './bal-21.mjs';
import Catalog from '../js/r23-catalog.js';
import D from '../js/r24-competition.js';
import M from '../js/r23-match.js';

const path=new URL('../js/r24-market.js',import.meta.url);
const source=readFileSync(path,'utf8');
const anchor='if(promotionReview&&top&&';
assert.equal(source.split(anchor).length,2);
const mod={exports:{}};
// Capture the two sides of the comparison at the same instant, leaving the
// original EVO-01b replay intact for every other intake and transfer.
let sample;
new Function('module','require','observe',source.replace(anchor,`
  if(year===yearEnd&&top){
   const copy=players.slice();
   promotionRecruit(copy,recruits,t.id,year);
   observe(players.slice(),copy);
  }
  `+anchor))(mod,createRequire(path),(before,after)=>{sample={before,after}});
const T=mod.exports;
const folder=process.argv[2];
assert.ok(folder,'Indică directorul arhivelor EVO-01b');
const stats={pairs:0,changed:0,startersBefore:0,startersAfter:0,qualityBefore:0,qualityAfter:0,noArrivalBefore:0,noArrivalAfter:0};
function firstXI(players){
 const ids=T.coreAI({players});
 return players.filter(p=>ids.has(p.id));
}
for(const {country,seed} of starts){
 const s=JSON.parse(gunzipSync(readFileSync(join(folder,country+'.json.gz')))).archive;
 assert.equal(s.rivalIntakeVersion,1);
 assert.equal(s.country,country);
 assert.equal(s.seed,seed);
 for(const c of Catalog.forCareer(s)){
  if(c.code===country)continue;
  const clubs=new Map(c.divisions.flatMap(d=>d.clubs.map(t=>[t.id,t])));
  for(const year of [2,6,12,19]){
   const prior=new Set(D.archivedTable(s,c.code,year-1).map(t=>t.id));
   const promoted=D.archivedTable(s,c.code,year).filter(t=>!prior.has(t.id));
   assert.equal(promoted.length,2);
   for(const {id} of promoted){
    sample=null;
    T.projectedRoster(s,clubs.get(id),c,year,false);
    const {before,after}=sample;
    const changed=after.filter((p,i)=>p!==before[i]);
    assert.ok(changed.length<=1);
    const a=firstXI(before),b=firstXI(after);
    assert.equal(a.length,11);assert.equal(b.length,11);
    const arrivals=xi=>xi.filter(p=>p.id.startsWith(id+':intl:'+year+':')).length;
    const quality=xi=>xi.reduce((n,p)=>n+M.quality(p),0);
    if(changed.length){
     const incoming=changed[0],out=before[after.indexOf(incoming)];
     assert.ok(!a.includes(out)&&b.includes(incoming)&&out.age>=30);
     assert.equal(incoming.role,out.role);
     assert.ok(quality(b)-quality(a)>=2);
    }
    stats.pairs++;
    stats.changed+=changed.length;
    stats.startersBefore+=arrivals(a);stats.startersAfter+=arrivals(b);
    stats.noArrivalBefore+=Number(!arrivals(a));stats.noArrivalAfter+=Number(!arrivals(b));
    stats.qualityBefore+=quality(a);stats.qualityAfter+=quality(b);
   }
  }
 }
}
assert.equal(stats.pairs,4992);
console.log(JSON.stringify(stats,null,2));
