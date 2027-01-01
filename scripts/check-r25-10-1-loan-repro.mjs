// Reproduce the original failure using the runtime from the unmodified archive.
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import C from '../js/r23-career.js';
const require=createRequire(import.meta.url),tmp=mkdtempSync(join(tmpdir(),'mfw-loan-repro-'));
try{
 execFileSync('unzip',['-q',resolve(process.argv[2]||'../MF-Football-World-R25.10-Repo-Complet.zip'),'js/*','-d',tmp]);const O=require(join(tmp,'js/r23-career.js'));
 const opts={country:'AND',seed:42,manager:'QA',name:'FC Audit',color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1};
 let a=O.command(O.create(opts),{type:'advanced-enable'}),b=C.command(C.create(opts),{type:'advanced-enable'});const o=O.market(a).offers.find(o=>o.clubId&&o.releases.some(r=>r.loanEligible)),id=o.releases.find(r=>r.loanEligible).id;
 for(const action of [{type:'player-training',id,focus:'skill-save'},{type:'player-intensity',id,intensity:'light'}]){a=O.command(a,action);b=C.command(b,action);}
 assert.equal(O.pack(a),C.pack(b));const action={type:'market-loan',id:o.player.id,out:id,quote:o.quote};let failure;try{O.command(a,action);}catch(e){failure=e.message;}assert.equal(failure,'marketState');
 const n=C.command(b,action),d=n.marketBasic.deals.at(-1);assert.deepEqual(n.marketBasic.loanProfiles[d.id],b.squad.players[id]);C.validate(n);
 console.log(JSON.stringify({country:opts.country,seed:opts.seed,out:id,in:o.player.id,baselineError:failure,newResult:'PASS',preserved:n.marketBasic.loanProfiles[d.id]}));
}finally{rmSync(tmp,{recursive:true,force:true});}
