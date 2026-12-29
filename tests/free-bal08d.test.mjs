import test from 'node:test';
import assert from 'node:assert/strict';
import Catalog from '../js/r23-catalog.js';
import Slots from '../js/r23-slots.js';
import Codec from '../js/r24-save-codec.js';
import {C,newCareer,nextAction} from '../scripts/bal-lib.mjs';
import {annualEngine} from '../scripts/bal-annual.mjs';

const classic={pyramidVersion:1}, revised={...classic,leagueStrengthVersion:1};
const mean=d=>d.clubs.reduce((s,t)=>s+t.rating,0)/d.clubs.length;
const start=(code,modern)=>newCareer(11,code,true,true,true,modern);

test('BAL-08d · toate cele 79 de țări păstrează capetele, identitățile și ordinea ligilor',()=>{
  const before=Catalog.forCareer(classic),snapshot=JSON.stringify(before);
  const after=Catalog.forCareer(revised);
  assert.equal(after.length,79);
  for (const [i,c] of after.entries()) {
    const old=before[i], label=c.code;
    assert.equal(c.code,old.code);
    assert.deepEqual(c.divisions.map(d=>d.tier),[1,2,3,4,5]);
    assert.deepEqual(c.divisions[0],old.divisions[0]);
    assert.deepEqual(c.divisions[4],old.divisions[4]);
    const avg=c.divisions.map(mean);
    assert.ok(avg.every((n,j)=>!j||n<avg[j-1]),label);
    const target=Math.min(7,(avg[0]-avg[4])/3);
    assert.ok(Math.abs(avg[3]-avg[4]-target)<=.500001,label);
    for(const [j,d] of c.divisions.entries()){
      assert.equal(d.clubs.length,20);
      const changes=d.clubs.map((t,k)=>{
        const source=old.divisions[j].clubs[k];
        assert.equal(t.id,source.id);
        assert.equal(t.name,source.name);
        assert.ok(Number.isInteger(t.rating)&&t.rating>=15&&t.rating<=95);
        return t.rating-source.rating;
      });
      assert.equal(new Set(changes).size,1,label);
    }
    const home=Catalog.forCareer({...revised,country:c.code});
    assert.equal(home[i].divisions[4].clubs.length,19);
    assert.equal(home[(i+1)%79],after[(i+1)%79]);
  }
  assert.equal(JSON.stringify(Catalog.forCareer(classic)),snapshot);
  const gap=(rows,code)=>{
    const d=rows.find(c=>c.code===code).divisions;
    return mean(d[3])-mean(d[4]);
  };
  assert.equal(gap(before,'GIB'),4);
  assert.equal(gap(after,'GIB'),7);
  for(const code of ['ENG','ROU','BRA']) assert.ok(gap(after,code)<gap(before,code));
});

test('BAL-08d · fondarea, salvarea și repornirea păstrează profilul inițial',()=>{
  assert.throws(()=>C.createCurrent({leagueStrengthVersion:1}),/leagueStrengthVersion/);
  if(process.env.BAL_LEGACY==='1')return;
  const old=start('GIB',false),current=start('GIB',true);
  assert.equal(old.leagueStrengthVersion,undefined);
  assert.equal(current.leagueStrengthVersion,1);
  assert.deepEqual(current.teams,old.teams);
  assert.deepEqual(current.finance,old.finance);
  // BAL-08d changes the rating-derived legacy grant. New careers have
  // unified accounts on day one and settle prizes instead of that grant.
  for(const s of [old,current]) assert.equal(s.marketBasic.aiAccounts.unifiedFromDay,1);
  const balances=s=>Object.entries(s.marketBasic.aiFunds).map(([id,f])=>[id,f.opening,f.balance]);
  assert.deepEqual(balances(current),balances(old));
  for(const t of current.journey.inactive)
    assert.equal(current.marketBasic.aiFunds[t.id].annualGrant,Math.round(Math.max(12000,20000+(t.rating-30)*1000)/12));
  assert.throws(()=>C.validate({...current,leagueStrengthVersion:2}));
  for(const s of [current,old]){
    const raw=C.pack(s), map=new Map();
    const slot=Slots.forSlot({getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)},1);
    const saved=slot.commit(null,s).raw;
    assert.equal(C.pack(Slots.decode(Codec.compress(raw))),raw);
    const reset=slot.restart(saved,true,true).state;
    assert.equal(reset.leagueStrengthVersion,s.leagueStrengthVersion);
    const ratings=x=>x.journey.inactive.map(t=>[t.id,t.rating]);
    assert.deepEqual(ratings(reset),ratings(s));
  }
});

test('BAL-08d · arhiva și schimburile dintre ligi rămân valabile după primul sezon',()=>{
  if(process.env.BAL_LEGACY==='1')return;
  let s=start('ROU',true);
  const advance=annualEngine();
  for(let steps=0;C.seasonNumber(s)===1;steps++){
    assert.ok(steps<500);
    s=advance(s,nextAction(s));
  }
  s=C.unpack(C.pack(s));
  assert.equal(s.leagueStrengthVersion,1);
  assert.equal(C.worldAdvanced(s).lastPromotions,78*4*2);
  for(const code of ['ROU','GIB','ENG','SMR']){
    const next=new Map();
    for(let tier=1;tier<=5;tier++){
      for(const row of C.competitionWorldLeague(s,code,2,tier).clubs)next.set(row.id,tier);
    }
    assert.equal(next.size,100);
    for(let tier=1;tier<=5;tier++){
      const rows=C.leagueView(s,code,1,tier).rows;
      assert.equal(rows.length,20);
      rows.forEach((t,i)=>{
        assert.equal(t.p,38);
        assert.equal(next.get(t.id),i<2&&tier>1?tier-1:i>=18&&tier<5?tier+1:tier);
      });
    }
  }
});
