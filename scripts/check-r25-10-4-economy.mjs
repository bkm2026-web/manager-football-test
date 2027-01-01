// Real cumulative careers, deterministic management policies; no synthetic cash or outcomes.
// node scripts/check-r25-10-4-economy.mjs ROOT COUNTRY SEED YEARS POLICY OUTPUT [RESUME]
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve,join} from 'node:path';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {performance} from 'node:perf_hooks';
const require=createRequire(import.meta.url),[root='.',country='AND',seedText='42',yearsText='10',policy='steady',out='/tmp/mfw104/run',resume]=process.argv.slice(2),seed=Number(seedText),years=Number(yearsText),base=resolve(root);
assert.ok(['steady','prudent','aggressive','recovery'].includes(policy));mkdirSync(out,{recursive:true});
const C=require(join(base,'js/r23-career.js')),Z=require(join(base,'js/r24-save-codec.js')),Q=require(join(base,'js/r24-squad.js')),T=require(join(base,'js/r24-market.js'));
let s=resume?C.unpack(readFileSync(resume,'utf8')):C.create({country,seed,manager:'QA',name:'FC Audit IV',color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1,advancedDefaults:true}),commands=0,leagueMatches=0,cupMatches=0,spent=0,rejected=0,refused=0,buys=0,projects=0,promotions=0,sales=0,swaps=0,downsized=0;
assert.equal(s.country,country);assert.equal(s.seed,seed);const opening=C.seasonNumber(s),start=performance.now(),historical=JSON.stringify(s.finance.entries),cashBefore=s.finance.balance;
if(resume){s=C.prepareAdvanced(s);assert.equal(JSON.stringify(s.finance.entries),historical);assert.equal(s.finance.balance,cashBefore);}
let low=s.finance.balance,peakArrears=0;const startMarker=s.finance.economyStartDay??null;
const observe=()=>{low=Math.min(low,s.finance.balance);peakArrears=Math.max(peakArrears,s.squad.arrears+(C.finance(s).operationsArrears||0));};
function go(type,p={}){try{s=C.command(s,{type,...p});commands++;}catch(e){console.error(JSON.stringify({country,seed,policy,season:C.seasonNumber(s),round:s.round,phase:s.phase,type,p,error:e.message}));throw e;}}
function consider(action){let n;try{n=C.command(s,action);}catch(e){if(!['budget','rosterLimit','marketOffer','marketLoan','registration','negotiationWage','negotiationFee','squadBoundary','clubBoundary','clubProjectBusy','academyBoundary','rosterSize','window','resale','offerExpired'].includes(e.message))throw e;rejected++;return false;}
 const f=C.finance(n),p=C.financeOutlook(n),extra=action.type==='club-invest'?(C.clubBasic(s).investments.find(x=>x.target===action.target)?.extraUpkeep||0):0;
 if(policy==='prudent'&&(f.operationsArrears||f.wageArrears||p.low-extra*p.dues<3*(f.reserve+extra)||p.closing-extra*p.dues<3*(f.reserve+extra))){refused++;return false;}
 spent+=Math.max(0,s.finance.balance-n.finance.balance);s=n;commands++;return true;
}
function promote(){const junior=C.academy(s).players.find(x=>x.player.role!=='GK');if(!junior||C.user(s).players.length>=24)return false;if(!consider({type:'academy-promote',id:junior.player.id}))return false;promotions++;return true;}
if(!resume&&policy==='steady'){
 const junior=C.academy(s).players.find(x=>x.player.role!=='GK');go('academy-promote',{id:junior.player.id});promotions++;const p=C.user(s).players.find(p=>p.id===junior.player.id);go('player-training',{id:p.id,focus:'skill-'+Q.development(s,p).aptitude});go('club-invest',{target:'scout'});const o=C.market(s).offers.find(o=>o.scouting?.canInitial);go('scout-order',{id:o.player.id,mode:'initial'});
}
console.log(JSON.stringify({status:'START',country,seed,policy,opening,years,marker:startMarker,openingCash:cashBefore,priorLedgerEntries:JSON.parse(historical).length}));
for(let y=opening;y<=years;y++){
 const time=performance.now(),before=s.finance.balance,from=s.finance.entries.length,fromCommands=commands;low=before;peakArrears=s.squad.arrears+C.finance(s).operationsArrears;
 if(!C.clubBasic(s).sponsor)go('club-sponsor',{plan:policy==='aggressive'?'performance':'local'});
 if(policy==='recovery'){
  assert.ok(resume&&startMarker!==null);
  for(const x of C.clubBasic(s).investments)while(C.clubBasic(s).investments.find(z=>z.target===x.target).canDownsize){go('club-downsize',{target:x.target});downsized++;}
  // Reduce surplus roles through actual approved sales, then replace expensive players
  // with the cheapest available same-role free agent. Never change wage or cash directly.
  for(let i=0;i<4;i++){
   const market=C.market(s),ps=s.squad.players;
   const sale=market.sales.filter(o=>o.canReduce&&o.negotiationCeiling>=100).sort((a,b)=>ps[b.player.id].wage-ps[a.player.id].wage||b.price-a.price)[0];
   if(sale&&consider({type:'market-sell',mode:'reduce',out:sale.player.id,id:null,clubId:sale.clubId,quote:sale.quote,negotiation:{version:1,feePercent:100,wagePercent:null}})){sales++;continue;}
   const choices=market.offers.filter(o=>!o.clubId&&o.budgetOption).flatMap(o=>o.releases.map(r=>({o,r,saving:ps[r.id].wage-Q.wageAt(o.player,s,90)}))).filter(x=>x.saving>0).sort((a,b)=>b.saving-a.saving);
   if(!choices.length)break;const {o,r}=choices[0];if(!consider({type:'market-free',id:o.player.id,out:r.id,quote:o.quote,years:3,negotiation:{version:1,feePercent:100,wagePercent:90}}))break;swaps++;
  }
 }else if(policy!=='steady'){
  const targets=policy==='prudent'?['training','coach','scout','stadium']:['stadium','coach','academy','training','physio','medical','scout'];
  for(const target of targets){const q=C.clubBasic(s).investments.find(x=>x.target===target);if(q.cost===null||q.busy||!q.affordable)continue;if(policy==='prudent'&&target==='stadium'&&(C.clubBasic(s).stadiumProjection?.leagueMatches??Infinity)>40)continue;if(consider({type:'club-invest',target}))projects++;}
  if(policy==='aggressive')while(promote()){}else if(C.user(s).players.length<20)promote();
  if(C.user(s).players.length<24){const offers=C.market(s).offers.filter(o=>o.clubId&&o.canBuy).sort((a,b)=>policy==='aggressive'?b.cost-a.cost:a.cost-b.cost);for(const o of offers){const wagePercent=policy==='aggressive'?110:90;const price=Math.round(o.cost*o.negotiationFloor/100);if(price>s.finance.balance)continue;if(consider({type:'market-buy',id:o.player.id,out:null,mode:'expand',quote:o.quote,years:3,negotiation:{version:1,feePercent:o.negotiationFloor,wagePercent}})){buys++;break;}if(policy==='prudent')break;}}
 }
 observe();
 while(s.phase!=='complete'){
  const ready=C.clubBasic(s).advanced.projects.filter(x=>x.ready);for(const p of ready){if(policy==='prudent')consider({type:'club-complete',project:p.id});else go('club-complete',{project:p.id});}
  if(C.fixture(s)){go('start');go('advance',{mode:'period'});assert.equal(s.phase,'report');leagueMatches++;}else go('bye');go('next');
  // Observe after every settled round, not just at year-end.
  observe();
 }
 while(C.worldView(s).next.length){go('cup-open',{kind:C.worldView(s).next[0]});while(s.world.current.status!=='complete'){const phase=s.world.current.status;if(phase==='report'&&s.world.current.match)cupMatches++;go(phase==='ready'?'cup-kickoff':phase==='live'?'cup-advance':'cup-next',phase==='live'?{mode:'period'}:{});if(phase==='report')observe();}}
 go('season');observe();assert.equal(C.seasonNumber(s),y+1);assert.equal(C.advancedIntegration(s).filter(x=>x.active).length,9);assert.equal(s.finance.balance,s.finance.openingCash+s.finance.entries.reduce((n,e)=>n+e.amount,0));
 const f=C.finance(s),row=s.journey.history.at(-1),entries=s.finance.entries.slice(from),ledger={};for(const e of entries)ledger[e.kind]=(ledger[e.kind]||0)+e.amount;assert.equal(s.finance.balance-before,Object.values(ledger).reduce((a,b)=>a+b,0));
 const debt=Object.values(s.marketBasic.aiAccounts.arrears),funds=Object.values(s.marketBasic.aiFunds),raw=C.pack(s);let compactBytes=null;
 if(y===years||[10,20,30,40,50].includes(y)){const compact=Z.compress(raw);compactBytes=Buffer.byteLength(compact);assert.equal(Z.expand(compact),raw);assert.equal(C.pack(C.unpack(Z.expand(compact))),raw);writeFileSync(join(out,`S${y}.json`),raw);}
 // Every year goes through the real envelope validator; no arbitrary jumps or reset.
 s=C.unpack(raw);const report={country,seed,policy,season:y,tier:row.tier,clubs:row.clubs,rank:row.rank,commands:commands-fromCommands,totalCommands:commands,leagueMatches,cupMatches,buys,projects,promotions,sales,swaps,downsized,spent,rejected,refused,cash:f.balance,low,peakArrears,wageArrears:f.wageArrears,operationsArrears:f.operationsArrears,ledger,aiDebt:debt.reduce((a,b)=>a+b,0),aiClubsInArrears:debt.filter(x=>x>0).length,aiCash:funds.reduce((a,b)=>a+b.balance,0),supportPolicy3:entries.filter(e=>e.policy===3).length,portableBytes:Buffer.byteLength(raw),compactBytes,sha256:createHash('sha256').update(raw).digest('hex'),ms:Math.round(performance.now()-time)};
 console.log(JSON.stringify(report));
}
console.log(JSON.stringify({status:'PASS',country,seed,policy,opening,years,marker:startMarker,commands,leagueMatches,cupMatches,buys,projects,promotions,sales,swaps,downsized,spent,rejected,refused,elapsedMs:Math.round(performance.now()-start)}));
