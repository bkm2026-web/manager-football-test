// Read-only current-market diagnostic, not a financial calibration or a new approval gate.
import C from '../js/r23-career.js';
import M from '../js/r23-match.js';
import {writeFileSync} from 'node:fs';
const cases=['AND','GIB','CAN'].map(country=>{
 const s=C.create({country,seed:2026,manager:'QA',name:'FC Audit',color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1}),before=C.pack(s),v=C.market(s),own=C.user(s).players;
 const rows=v.offers.map(o=>({id:o.player.id,role:o.player.role,age:o.player.age,quality:M.quality(o.player),potential:o.potentialEstimate,estimatedValue:o.marketValue,fee:o.cost,wage:o.wage,club:!!o.clubId,canBuy:o.canBuy,withinFeeBudget:o.cost<=v.budget}));
 if(C.pack(s)!==before)throw Error('read model changed career');
 const paid=rows.filter(r=>r.club),free=rows.filter(r=>!r.club),sameQualityAge=rows.flatMap((r,i)=>rows.slice(i+1).filter(t=>t.quality===r.quality&&t.age!==r.age&&r.club&&t.club).map(t=>[r,t]));
 return {country,seed:2026,roster:own.length,budget:v.budget,clubOffers:paid.length,freeOffers:free.length,clubOffersWithinFeeBudget:paid.filter(r=>r.withinFeeBudget).length,clubOffersBuyableAndWithinFeeBudget:paid.filter(r=>r.canBuy&&r.withinFeeBudget).length,clubOfferMinFee:Math.min(...paid.map(r=>r.fee)),clubOfferMaxFee:Math.max(...paid.map(r=>r.fee)),sameQualityDifferentAgePairs:sameQualityAge.length,example:sameQualityAge[0]??null,rows};
});
const report={scope:'Three new unified Basic careers, initial market, seed 2026; no seasons simulated. Fee affordability excludes future wages. No parameters changed.',cases};
writeFileSync(process.argv[2]||'/tmp/mfw-market-snapshot.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(cases.map(({rows,example,...summary})=>({...summary,example:example?.map(({age,quality,fee,wage})=>({age,quality,fee,wage}))})),null,2));
