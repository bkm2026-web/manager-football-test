// Run audit-mgmt09.mjs <prefix><seed> <seed> listing at each revision, then
// node scripts/audit-mgmt13.mjs /tmp/before- /tmp/after- 42 77 123 17 89 2026
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import C from '../js/r23-career.js';
import M from '../js/r23-match.js';

const [before,after,...seeds]=process.argv.slice(2);
assert.ok(before&&after&&seeds.length&&new Set(seeds).size===seeds.length);
const read=path=>readFileSync(path+'.json','utf8');
const sum=items=>items.reduce((a,b)=>a+b,0);
const ratio=(a,b)=>b?Number((a/b).toFixed(2)):null;

// Freeze the benchmark at season opening. This avoids moving the target when
// a rival sells a player. Season 1 has no preceding rollover checkpoint.
function gaps(s,end){
 const slots=M.shapeRoles(M.shapeOf(s.tactics)),result={};
 for(const role of new Set(slots)){
  const n=slots.filter(r=>r===role).length;
  const cutoff=team=>team.players.filter(p=>p.role===role).map(p=>p.ovr??M.quality(p)).sort((a,b)=>b-a)[n-1];
  const rivals=s.teams.filter(t=>t.id!==s.clubId).map(cutoff).filter(Number.isFinite).sort((a,b)=>a-b);
  assert.ok(rivals.length&&Number.isFinite(cutoff(end)));
  const mid=(rivals.length-1)/2;
  const median=(rivals[Math.floor(mid)]+rivals[Math.ceil(mid)])/2;
  result[role]=median-cutoff(end);
 }
 return result;
}
function career(prefix,seed){
 const dir=prefix+seed+'/',years=JSON.parse(read(dir+'audit'));
 assert.equal(years.length,10);
 let s;
 return years.map((y,i)=>{
  assert.equal(y.season,i+1);
  const gap=i?gaps(s,y.end):null;
  s=C.unpack(read(dir+'save-'+y.season));
  assert.equal(s.seed,Number(seed));
  assert.equal(C.seasonNumber(s),i+2);
  const q=s.managementBasic;
  assert.ok(q.autoLineup&&q.autoAcademy&&q.autoTraining&&q.autoTransfers&&q.autoListing&&q.contractMode==='auto');
  assert.equal(y.result.played,y.matches.length);
  const minutes=y.promotions.map(g=>{
   const player=y.end.players.find(p=>p.id===g.id)??y.deals.find(d=>d.out?.id===g.id)?.out;
   assert.ok(player);
   return player.minutes;
  });
  return {seed,season:y.season,...y.result,gap,minutes,debt:y.peakDebt};
 });
}
function totals(rows){
 const top=rows.filter(r=>r.tier===1),benchmarked=rows.filter(r=>r.gap),minutes=rows.flatMap(r=>r.minutes);
 const worst=benchmarked.map(r=>Math.max(0,...Object.values(r.gap)));
 return {seasons:rows.length,compared:benchmarked.length,meanWorstGap:ratio(sum(worst),worst.length),
  seasonsOver10:worst.filter(x=>x>10).length,topSeasons:top.length,
  topRelegations:top.filter(r=>r.to>1).length,topPointsPerGame:ratio(sum(top.map(r=>r.points)),sum(top.map(r=>r.played))),
  finishes:rows.filter(r=>r.season===10).map(r=>[r.seed,r.tier,r.rank]),
  promoted:minutes.length,minutes:sum(minutes),atLeast900:minutes.filter(m=>m>=900).length,peakDebt:Math.max(...rows.map(r=>r.debt))};
}
const pairs=seeds.map(seed=>{
 assert.deepEqual(JSON.parse(read(before+seed+'/initial')),JSON.parse(read(after+seed+'/initial')));
 return [career(before,seed),career(after,seed)];
});
const runs=[0,1].map(i=>pairs.flatMap(p=>p[i]));
// Report paired seasons separately. Different promotion dates change the
// strength of opposition and make raw point totals misleading.
const paired=runs.map(rows=>rows.filter((r,i)=>r.tier===runs[1][i].tier&&r.tier===runs[0][i].tier));
console.log(JSON.stringify({before:totals(runs[0]),after:totals(runs[1]),
 sameDivision:paired.map(rows=>({...totals(rows),points:sum(rows.map(r=>r.points)),played:sum(rows.map(r=>r.played))}))},null,2));
