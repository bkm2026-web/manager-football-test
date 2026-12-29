import test from 'node:test';
import assert from 'node:assert/strict';
import {managerLedger} from '../scripts/bal-ledger.mjs';
import {career} from '../scripts/bal-promotion.mjs';
import {compact, spell, windows, modes} from '../scripts/bal-progress-report.mjs';

test('BAL-08b · prima ședere separă întârzierile, retrogradările și intervalele încă neobservate',()=>{
  const path = (...levels)=>levels.slice(1).map((to,i)=>({tier:levels[i],to}));
  for (const tier of [5,4,3,2]) {
    const start = Array(windows[tier]).fill(tier);
    assert.equal(spell(path(...start,tier-1),tier),'timely');
    assert.equal(spell(path(...start,tier,tier-1),tier),'late');
    assert.equal(spell(path(...start,tier),tier),'overdue');
    assert.equal(spell(path(...start),tier),'open');
  }
  assert.equal(spell(path(5,4,5,4,3),4),'down');
  assert.equal(spell(path(5,4,3),3),'unreached');
});

test('BAL-08b · proiect la schimbarea anului și încasare ulterioară în aceeași zi',()=>{
  const f={openingCash:100,entries:[{day:365,kind:'leaguePrize',amount:30},
    {day:371,kind:'clubInvestment',amount:-25}]};
  const a=managerLedger(f,1,30,390,0);
  assert.equal(a.closing,105);
  f.entries.push({day:371,kind:'gate',amount:9});
  const b=managerLedger(f,2,390,750,2);
  assert.equal(b.opening,a.closing);
  assert.equal(b.closing,114);
  assert.throws(()=>managerLedger(f,2,390,750,4),/invalid/);
});

test('BAL-08b · comparăm numai aceleași starturi complete și păstrăm locul la egalitate de puncte',()=>{
  const row={season:1,tier:5,to:5,rank:3,points:66,second:66,external:0,investment:20,hires:5,
    spend:11,budget:100,wages:5,closing:90,prize:10,gap:1.123,xi:42};
  const runs=modes.map(mode=>({country:'ROU',seed:7,mode,rows:[{...row}]}));
  const result=compact(runs,1);
  assert.deepEqual(result.careers[0].path,[[5,3,66,5,66,1.12,25,0,11]]);
  assert.equal(result.careers[0].spells[5],'open');
  assert.throws(()=>compact(runs.slice(0,2),1),/lipsă/);
  assert.throws(()=>compact([...runs,runs[0]],1),/Duplicat/);
  assert.throws(()=>compact(runs,2),/incompletă/);
  runs[2].rows[0].budget++;
  assert.throws(()=>compact(runs,1),/diferite/);
  runs[2].rows[0].hires=null;
  assert.throws(()=>compact(runs,1),/invalide/);
});

test('BAL-08b · proiectele delegate din Anglia reproduc sezonul cu validare la fiecare comandă',()=>{
  const job={country:'ENG',seed:7,mode:'projects',seasons:1};
  const run=career({...job,annual:true});
  if (process.env.BAL_LEGACY==='1') return assert.ok(run.error);
  assert.equal(run.error,undefined);
  assert.ok(run.rows[0].investment>0);
  assert.deepEqual(run,career({...job,annual:false}));
});
