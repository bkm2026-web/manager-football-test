// BAL-16 · Match the archived fixture sample to the ledger, then compare paired careers.
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import H from '../js/mfw-cup-income.js';
import {USER} from './bal-lib.mjs';

const [folder,archive,out='docs',seedText='7']=process.argv.slice(2);
const start=Number(seedText);
assert.ok(folder&&archive&&Number.isSafeInteger(start));
const load=(dir,name)=>JSON.parse(gunzipSync(readFileSync(join(dir,name))));
const sum=(rows,key)=>rows.reduce((n,r)=>n+r[key],0);
const amounts=(ledger,y)=>H.totals(ledger.has(y)?[ledger.get(y)]:[]);
const median=clubs=>{
  const a=clubs.map(c=>c.opening).sort((a,b)=>a-b);
  assert.equal(a.length,20);
  return (a[9]+a[10])/2;
};
function save(name,rows){
  const keys=Object.keys(rows[0]);
  for(const r of rows)for(const k of keys)assert.ok(['country','mode'].includes(k)||Number.isFinite(r[k]),k);
  writeFileSync(join(out,name+'.csv'),[keys,...rows.map(r=>keys.map(k=>r[k]))].map(r=>r.join(',')).join('\n')+'\n');
}
function print(rows,fields){
  console.log(rows.length,'seasons',Object.fromEntries(fields.split(' ').map(k=>[k,sum(rows,k)])));
}

const reference=new Map(),sample=[],paired=[];
for(const line of readFileSync('docs/cupe.csv','utf8').trim().split(/\r?\n/).slice(1)){
  const [country,seed,season,tier,,games,home,gate,extras,,,,,other]=line.split(',');
  assert.match(country,/^[A-Z]{3}$/);
  assert.ok(Number.isSafeInteger(+seed));
  const key=country+'-'+Number(seed);
  if(!reference.has(key))reference.set(key,[]);
  const rows=reference.get(key);
  assert.equal(+season,rows.length+1);
  rows.push({season:+season,tier:+tier,games:+games,home:+home,main:+gate+Number(extras),other:+other});
}
assert.equal(reference.size,24);
for(const [key,original] of reference){
  const {run,games,finance}=load(archive,key+'.matches.gz');
  const {country,seed,rows,mode}=run;
  assert.equal(mode,'staff');
  assert.equal(country+'-'+seed,key);
  assert.equal(rows.length,original.length);
  const ledger=H.breakdown(finance);
  const baseline=rows.map(({season,tier,rank,points,external},i)=>{
    const matches=games.filter(g=>g.season===season&&H.kinds.includes(g.kind));
    const main=matches.filter(g=>['elite','federation','horizon','regional'].includes(g.kind));
    const byCup=ledger.get(season)?.byCup??{};
    const primary=[...new Set(main.map(g=>g.kind))].reduce((n,k)=>n+(byCup[k]??0),0);
    assert.deepEqual({season,tier,games:main.length,home:main.filter(g=>g.home).length,main:primary,
      other:matches.length-main.length},original[i],key+' S'+season);
    assert.equal(matches.length,external);
    const {tickets,services,bonuses,income}=amounts(ledger,season);
    return {country,seed,season,tier,rank,points,matches:external,home:matches.filter(g=>g.home).length,
      tickets,services,bonuses,income,primary,otherIncome:income-primary};
  });
  assert.equal(sum(baseline,'income'),H.totals(ledger.values()).income);
  sample.push(...baseline);
}
print(sample,'matches home tickets services bonuses income primary otherIncome');
assert.equal(sample.length,444);
for(const [key,original] of reference){
  if(!key.endsWith('-'+start))continue;
  const baseline=sample.filter(r=>r.country+'-'+r.seed===key);
  for(const profile of ['staff','projects']){
    const {country,seed,mode,years,finance,cups}=load(folder,key+'-'+profile+'.economy.gz');
    assert.equal(country+'-'+seed,key);
    assert.equal(mode,profile);
    assert.equal(years.length,original.length);
    const ledger=H.breakdown(finance),all=H.totals(ledger.values());
    assert.equal(all.cost,sum(years,'investment')+sum(years,'hires'),key);
    const international=cups.filter(c=>H.kinds.includes(c.kind));
    const result=years.map(({season,tier,rank,points,external,balances,d1},i)=>{
      const matches=international.filter(c=>c.season===season).flatMap(c=>c.rounds.flat());
      assert.equal(matches.length,external);
      assert.equal(i+1,season);
      const home=matches.filter(g=>g.home===USER).length;
      const v=amounts(ledger,season);
      if(mode==='staff'){
        for(const [field,n] of Object.entries({tier,rank,points,matches:external,home,income:v.income}))
          assert.equal(n,baseline[i][field],key+' S'+season+' '+field);
      }
      const {opening,closing}=balances.find(c=>c.id===USER);
      assert.equal(balances.length,20);
      const rivals=balances.filter(c=>c.id!==USER).map(c=>c.closing).sort((a,b)=>a-b);
      const rivalMedian=rivals[9],d1Median=median(d1);
      const champion=d1.find(c=>c.rank===1);
      const low=d1.filter(c=>c.opening<d1Median);
      // Censor the final five cohorts. A relegated club can cross only after returning.
      const future=years.slice(i+1,i+6).map(y=>y.d1);
      const cohort=future.length===5?low:[];
      const recovered=cohort.filter(c=>future.some(table=>table.some(t=>t.id===c.id&&t.opening>median(table))));
      return {country,seed,mode,season,tier,rank,points,matches:external,home,...v,opening,closing,rivalMedian,
        crosses:Number(closing>=rivalMedian&&closing-v.income<rivalMedian),d1Median,
        lowTitle:Number(champion.opening<d1Median),richTitle:Number(champion.opening===Math.max(...d1.map(c=>c.opening))),
        managerTitle:Number(champion.id===USER),cohort:cohort.length,recovered:recovered.length};
    });
    assert.equal(sum(result,'income'),all.income);
    // A delegated signing on day 1 of the following season can occur inside rollover.
    const next=amounts(ledger,years.length+1);
    for(const k of ['cost','loan','advance','own'])assert.equal(sum(result,k)+next[k],all[k]);
    if(next.cost)console.log(key,mode,'excluded next season signing',next.cost);
    paired.push(...result);
  }
}
assert.equal(paired.length,2*sample.filter(r=>r.seed===start).length);
assert.equal(new Set(paired.map(r=>r.country)).size,8);
for(const mode of ['staff','projects']){
  console.log(mode);
  print(paired.filter(r=>r.mode===mode),'matches home income tickets services bonuses leaguePrize cost loan advance own crosses lowTitle richTitle managerTitle cohort recovered');
}
save('venituri-cupe',sample);
save('finantare-cupe',paired);
