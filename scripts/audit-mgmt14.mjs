// Summarize fully delegated audit-mgmt09 runs. See docs/mgmt14-difficulty.md.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {resolve,join} from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import C from '../js/r23-career.js';
import M from '../js/r23-match.js';

export const matrix={
 ROU:['Campus QA','Campus QA'],ENG:['Eastbridge Town','Hillford Athletic'],
 BRA:['Estrela do Vale','União das Pedras'],JPN:['Aoba United','Minato Stars'],
 DEN:['Nordhavn Boldklub','Søpark IF'],CAN:['Lakeview United','Maple Heights']
};
export const seeds=[42,123];
const count=(rows,predicate)=>rows.filter(predicate).length;
const sum=(rows,key)=>rows.reduce((n,r)=>n+r[key],0);
const first=(rows,predicate)=>rows.find(predicate)?.season??null;
const top=r=>r.tier===1;
const title=r=>top(r)&&r.rank===1;
const relegated=r=>r.to>r.tier;

export function summarize(rows){
 const d1=rows.filter(top);
 let streak=0,longest=0;
 for(const r of rows){
  streak=title(r)?streak+1:0;
  longest=Math.max(longest,streak);
 }
 return {
  seasons:rows.length,firstTop:first(rows,top),firstTitle:first(rows,title),topSeasons:d1.length,
  titles:count(rows,title),longest,topThree:count(d1,r=>r.rank<=3),
  promoted:count(rows,r=>r.to<r.tier),relegated:count(rows,relegated),lostTop:count(d1,relegated),
  played:sum(rows,'played'),topGames:sum(d1,'played'),topPoints:sum(d1,'points'),
  topPPG:d1.length?Number((sum(d1,'points')/sum(d1,'played')).toFixed(3)):null,
  youth:sum(rows,'youth'),youthMinutes:sum(rows,'youthMinutes'),arrivals:sum(rows,'arrivals'),
  sales:sum(rows,'sales'),debt:Math.max(...rows.map(r=>r.debt))
 };
}

export function verifyDelegation(s){
 const q=s.managementBasic;
 assert.ok(q.autoLineup&&q.autoTraining&&q.autoTransfers&&q.autoListing&&q.autoAcademy&&q.contractMode==='auto','incomplete delegation');
}
// Same formation and full fitness for all clubs, before the first league game.
// This measures available talent, independently of tactical or injury effects.
export function benchmark(players){
 const scores=[];
 for(const role of new Set(M.roles)){
  const n=M.roles.filter(r=>r===role).length;
  const ranked=players.filter(p=>p.role===role).map(p=>p.ovr??M.quality(p)).sort((a,b)=>b-a);
  assert.ok(ranked.length>=n);
  scores.push(...ranked.slice(0,n));
 }
 return scores.reduce((a,b)=>a+b,0)/scores.length;
}
// Count only recorded signings and explicit promotions, not off-season
// replacements with an academy-like ID. A start is one player in one league XI.
export function startsBySource(matches,signed,promoted){
 let signedStarts=0,youthStarts=0;
 for(const {xi} of matches){
  assert.equal(xi.length,11);
  assert.equal(new Set(xi.map(([id])=>id)).size,11);
  for(const [id] of xi){
   if(signed.has(id))signedStarts++;
   else if(promoted.has(id))youthStarts++;
  }
 }
 return {signedStarts,youthStarts};
}
export function readRun(dir,country,seed,name,years=15){
 const read=file=>readFileSync(join(dir,file+'.json'),'utf8');
 const audit=JSON.parse(read('audit'));
 assert.equal(audit.length,years,dir);
 const initial=JSON.parse(read('initial'));
 let opening=C.createCurrent({country,name,seed,manager:'QA',color:'#15803d',inauguralWorldVersion:1,
  nationalBlockVersion:5,globalCapitalVersion:1,globalEconomyVersion:1});
 assert.equal(initial.cash,opening.finance.balance);
 const signed=new Set(),promoted=new Set();
 const rows=audit.map((y,i)=>{
  const r=y.result;
  assert.equal(y.season,i+1);assert.equal(r.season,y.season);
  assert.equal(r.tier,i?audit[i-1].result.to:initial.tier);
  if(i)assert.deepEqual(y.opening,audit[i-1].next);
  assert.equal(y.table.length,r.clubs);
  const own=y.table[r.rank-1];
  assert.equal(own.id,C.USER);assert.equal(own.pts,r.points);
  assert.equal(r.points,3*r.wins+r.draws);
  assert.equal(r.played,y.matches.length);assert.equal(r.played,y.actions.kickoff);
  assert.equal(r.played,r.wins+r.draws+r.losses);
  assert.equal(y.actions.season,1);
  assert.ok(y.deals.every(d=>d.delegated===true));
  assert.deepEqual(y.end.levels,initial.levels);
  const peers=opening.teams.filter(t=>t.id!==C.USER).map(t=>benchmark(t.players)).sort((a,b)=>a-b);
  const mid=(peers.length-1)/2,median=(peers[Math.floor(mid)]+peers[Math.ceil(mid)])/2;
  const ownRating=benchmark(y.opening.players);
  const rivals=new Set(opening.teams.filter(t=>t.id!==C.USER).map(t=>t.id));
  const purchases=y.deals.filter(d=>d.in);
  const fromRivals=count(purchases,d=>rivals.has(d.clubId));
  const s=C.unpack(read('save-'+y.season));
  opening=s;
  assert.equal(s.seed,seed);assert.equal(s.country,country);assert.equal(C.user(s).name,name);
  assert.equal(C.seasonNumber(s),y.season+1);assert.equal(s.tier,r.to);
  assert.equal(s.finance.balance,y.next.cash);
  const h=s.journey.history.at(-1);
  for(const key of ['season','tier','rank','played','points','to'])assert.equal(h[key],r[key]);
  verifyDelegation(s);
  // One AI exchange moves two players. Count events and participating clubs
  // separately from sales, academy intake and dealings with the manager.
  const exchanges=s.rosterBasic.aiDeals.filter(d=>d.season===y.season);
  const activeRivals=new Set(exchanges.flatMap(d=>[d.buyer,d.seller]));
  for(const id of activeRivals)assert.ok(rivals.has(id));
  // Arrivals from this year's transactions have no starts at this club before signing.
  for(const d of y.deals)if(d.in)signed.add(d.in.id);
  for(const g of y.promotions)promoted.add(g.id);
  const graduates=y.promotions.map(g=>{
   const player=y.end.players.find(p=>p.id===g.id)??y.deals.find(d=>d.out?.id===g.id)?.out;
   assert.ok(player);
   return player.minutes;
  });
  return {season:r.season,tier:r.tier,rank:r.rank,clubs:r.clubs,to:r.to,played:r.played,points:r.points,
   gf:r.gf,ga:r.ga,margin:r.points-y.table[r.rank===1?1:0].pts,
   ...startsBySource(y.matches,signed,promoted),
   cupGames:y.actions['cup-kickoff']??0,arrivals:purchases.length,fromRivals,sales:count(y.deals,d=>d.out),
   exchanges:exchanges.length,activeRivals:activeRivals.size,
   youth:graduates.length,youthMinutes:graduates.reduce((n,m)=>n+m,0),debt:y.peakDebt,
   ownOVR:+ownRating.toFixed(2),medianOVR:+median.toFixed(2),bestOVR:+peers.at(-1).toFixed(2),
   cash:y.end.cash,minCash:y.minimumCash,xiOVR:Number((y.matches.flatMap(m=>m.xi).reduce((n,p)=>n+p[1],0)/(11*r.played)).toFixed(1))};
 });
 return {country,seed,name,startingTier:initial.tier,openingCash:initial.cash,summary:summarize(rows),rows};
}

if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const simulate=process.argv[2]==='--run';
 const [root,years='15',...countries]=process.argv.slice(simulate?3:2);
 assert.ok(root&&Number.isInteger(+years)&&+years>=1);
 const selected=countries.length?countries:Object.keys(matrix);
 assert.equal(new Set(selected).size,selected.length);
 assert.ok(selected.every(c=>Object.hasOwn(matrix,c)));
 const runs=selected.flatMap(c=>seeds.map((seed,i)=>{
  const dir=join(root,c+seed),name=matrix[c][i];
  if(simulate){
   const log=join(dir,'audit.json');
   const done=existsSync(log)?JSON.parse(readFileSync(log,'utf8')).length:0;
   assert.ok(done<=+years,'Use a fresh directory for a shorter run');
   if(done<+years)execFileSync(process.execPath,[
    fileURLToPath(new URL('./audit-mgmt09.mjs',import.meta.url)),dir,String(seed),'listing',c,years,name,...(done?[dir]:[])
   ],{stdio:['ignore',2,2]});
  }
  return readRun(dir,c,seed,name,+years);
 }));
 // One row per season keeps the stored results diffable without full career files.
 console.log('[\n'+runs.map(({rows,...meta})=>JSON.stringify(meta).slice(0,-1)+',"rows":[\n'+rows.map(row=>JSON.stringify(row)).join(',\n')+'\n]}').join(',\n')+'\n]');
}
