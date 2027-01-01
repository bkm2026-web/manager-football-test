// Cross-version compatibility against the exact R24.7D.3 archive, not a reconstruction.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {writeFileSync} from 'node:fs';
import C from '../js/r23-career.js';
import S from '../js/r23-slots.js';
import Z from '../js/r24-save-codec.js';
const require=createRequire(import.meta.url),[base,out]=process.argv.slice(2),old=require(resolve(base,'js/r23-career.js')),oldS=require(resolve(base,'js/r23-slots.js'));
const reports=[];let commands=0;
for(const [country,seed] of [['AND',2026],['GIB',17],['CAN',42]]){
 for(const edition of ['legacy','basic','club','calibrated','management','management-calibrated','roster','roster-calibrated','terms','terms-calibrated']){
  const opts={country,seed,manager:'QA',name:'FC Parity QA',color:'#15803d',basic:edition==='basic',clubBasic:!['legacy','basic'].includes(edition),balanceVersion:edition.includes('calibrated')?1:undefined,managementVersion:edition.startsWith('management')||(edition.startsWith('roster')||edition.startsWith('terms'))?1:undefined,rosterVersion:(edition.startsWith('roster')||edition.startsWith('terms'))?1:undefined,termsVersion:edition.startsWith('terms')?1:undefined};
  let a=old.create(opts),b=C.create(opts),count=0;assert.equal(old.pack(a),C.pack(b));
  function go(action){const oldRaw=old.pack(a);assert.equal(C.pack(C.unpack(oldRaw)),oldRaw);a=old.command(a,action);b=C.command(b,action);const raw=old.pack(a);assert.equal(C.pack(b),raw);assert.equal(old.pack(old.unpack(C.pack(b))),raw);count++;commands++;}
  if(opts.clubBasic){go({type:'club-sponsor',plan:'local'});go({type:'club-invest',target:'academy'});const v=old.market(a),o=v.offers.find(x=>!x.clubId&&x.releases.length);go({type:'market-free',id:o.player.id,out:o.releases[0].id,...(opts.termsVersion?{quote:o.quote,years:3}:{})});if(opts.rosterVersion){const v=old.market(a),o=v.offers.find(x=>!x.clubId);go({type:'market-free',mode:'expand',id:o.player.id,...(opts.termsVersion?{quote:o.quote,years:3}:{})});}if(opts.managementVersion){go({type:'management-captain',id:a.lineup[0]});go({type:'management-delegate',task:'lineup',enabled:true});}}
  for(let y=0;y<1;y++){
   while(a.phase!=='complete'){
    if(a.phase==='ready'){if(!old.fixture(a))go({type:'bye'});else go({type:'kickoff'});}
    else if(['live','half'].includes(a.phase)){go({type:'advance',mode:'period'});}
    else go({type:'next'});
   }
   while(old.worldView(a).next.length){go({type:'cup-open',kind:old.worldView(a).next[0]});while(a.world.current.status!=='complete')go({type:a.world.current.status==='ready'?'cup-kickoff':a.world.current.status==='live'?'cup-advance':'cup-next',mode:'period'});}
   go({type:'season'});
  }
  const raw=old.pack(a),compact=Z.compress(raw);assert.equal(C.pack(S.decode(compact)),raw);assert.equal(old.pack(oldS.decode(compact)),raw);
  reports.push({country,seed,edition,commands:count,exact:true,compactExact:true});console.log(country,edition,count,'PASS');writeFileSync(out,JSON.stringify({scope:'Actual archived R24.7D.3 vs candidate, partial checkpoints',commands,reports},null,2)+'\n');
 }
}
const opts={country:'AND',seed:2026,manager:'QA',name:'FC New QA',color:'#15803d',clubBasic:true,balanceVersion:1,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1};const s=C.create(opts),raw=C.pack(s);assert.throws(()=>old.unpack(raw),/save/);assert.throws(()=>oldS.decode(Z.compress(raw)),/save/);assert.equal(C.pack(C.unpack(raw)),raw);
writeFileSync(out,JSON.stringify({scope:'Actual archived R24.7D.3 vs candidate; one season per country and rules edition, exact unchanged raw and commands, compact checkpoint and incompatible new format rejection',commands,reports,newEditionRejectedByOld:true},null,2)+'\n');console.log(commands,'exact command states;',reports.length,'paths');
