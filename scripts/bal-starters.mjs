// BAL-12. One independent opening window per country. Test the first affordable
// protected starter in each market without booking a single euro during talks.
import {writeFileSync} from 'node:fs';
import {strictEqual,deepStrictEqual,ok} from 'node:assert';
import {C,newCareer} from './bal-lib.mjs';
import T from '../js/r24-market.js';
import catalog from '../js/r23-catalog.js';

const output=process.argv[2];
if(!output)throw Error('Indică fișierul CSV de ieșire');
const rows=[];
for(const {code,name} of catalog.forCareer({pyramidVersion:1})){
  const s=newCareer(7,code);
  strictEqual(s.starterTalksVersion,1);
  const old={...s};
  delete old.starterTalksVersion;
  const v=T.view(s),targets=T.starterTargets(s);
  deepStrictEqual(v.offers,T.view(old).offers);
  const normal=new Set(v.offers.map(o=>o.player.id));
  const alternatives=new Set(v.offers.filter(o=>o.canBuy&&o.cost<=v.budget).map(o=>o.player.role));
  const open=targets.filter(t=>!t.reason);
  const affordable=open.filter(t=>Math.round(t.cost*t.starterFloor/100)<=v.budget);
  const refused=targets.filter(t=>t.reason);
  const row={code,name,targets:targets.length,discount:open.filter(t=>t.starterFloor===95).length,
    full:open.filter(t=>t.starterFloor===100).length,affordable:affordable.length,refused:refused.length,
    alternatives:refused.filter(t=>alternatives.has(t.role)).length,signed:0,rounds:0,fee:0,reason:''};
  strictEqual(row.targets,row.discount+row.full+row.refused);
  ok(targets.every(t=>!normal.has(t.id)));
  const t=affordable[0];
  if(t){
    const proposal={type:'market-buy',mode:'expand',id:t.id,out:null,quote:t.quote,
      years:2,negotiation:{version:1,wagePercent:100,feePercent:90}};
    try{
      let current=C.commandCurrent(s,{type:'market-propose',proposal});
      const threadId=current.marketEvolution.threads[0].id;
      for(let fee=90;fee<t.starterFloor;fee+=5){
        current=C.commandCurrent(current,{type:'market-counter',threadId});
      }
      strictEqual(C.finance(current).balance,C.finance(s).balance);
      strictEqual(current.marketBasic.deals.length,0);
      const done=C.commandCurrent(current,{type:'market-confirm',threadId});
      const deal=done.marketBasic.deals.at(-1);
      strictEqual(deal.in.id,t.id);
      strictEqual(deal.amount,-Math.round(t.cost*t.starterFloor/100));
      strictEqual(deal.evolution.rounds,1+(t.starterFloor-90)/5);
      strictEqual(C.finance(done).balance,C.finance(s).balance+deal.amount);
      C.validate(done);
      row.signed=1;row.rounds=deal.evolution.rounds;row.fee=-deal.amount;
    }catch(error){
      if(!['fairPlay','budget','rosterSize'].includes(error.message))throw error;
      row.reason=error.message;
    }
  }else row.reason='noTarget';
  rows.push(row);
}
const header='Cod;Țară;Titulari protejați;Prag 95%;Prag 100%;În buget;Refuzuri sportive;Refuzuri cu alternativă în buget;Transfer confirmat;Runde;Taxă EUR;Alt motiv';
writeFileSync(output,'\uFEFF'+[header,...rows.map(r=>Object.values(r).join(';'))].join('\n')+'\n');
console.log(rows.length,'țări',Object.fromEntries(['targets','discount','full','affordable','refused','alternatives','signed']
  .map(k=>[k,rows.reduce((n,r)=>n+r[k],0)])));
console.log('Runde',Object.fromEntries([0,2,3].map(n=>[n,rows.filter(r=>r.rounds===n).length])));
