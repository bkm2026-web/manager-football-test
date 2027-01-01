import test from 'node:test';
import assert from 'node:assert/strict';
import H from '../js/mfw-continental.js';
import {pairs,seasons} from '../scripts/bal-continental-report.mjs';
import {annualEngine} from '../scripts/bal-annual.mjs';
import {newCareer,nextAction,USER} from '../scripts/bal-lib.mjs';

test('BAL-13 · arhiva distinge loviturile de departajare, minutele și returul în ligă',()=>{
  const tie={home:'b',away:'a',h:1,a:1,pen:{h:3,a:4},winner:'a'};
  const cup={season:1,kind:'elite',rounds:[[tie]],entrants:[{id:'b',name:'Bravo'}],winner:'a',
    players:[{minutes:3},{minutes:90},{minutes:0}]};
  const s={clubId:'a',world:{history:[cup,{...cup,kind:'national'},{...cup,kind:'super'},{...cup,kind:'club-world'}]},
    journey:{season:2,history:[{season:1,clubs:20,directScores:[[35,'b','a',0,1],[36,'a','b',1,1]]}]},
    continentalInterleaveFromSeason:1,nationalInterleaveFromSeason:1};
  const before=JSON.stringify(s);
  const rows=H.history(s);
  assert.equal(rows.length,1);
  assert.equal(rows[0].won,true);
  assert.deepEqual(rows[0].games[0].pen,[4,3]);
  assert.equal(rows[0].games[0].opponent,'Bravo');
  assert.deepEqual(rows[0].used.map(p=>p.minutes),[90,3]);
  assert.deepEqual(rows[0].form,{games:1,points:3});
  assert.equal(rows[0].revenue,null);
  assert.equal(JSON.stringify(s),before);
  delete s.continentalInterleaveFromSeason;
  assert.equal(H.history(s)[0].form,null);
  assert.deepEqual(H.history({}),[]);
});

test('BAL-13 · încasări directe, fără premii de ligă sau alte competiții',()=>{
  const entries=['gate:2:cup:regional:4','services:2:cup:regional:4','club-attendance:2:cup:regional:4',
    'club-win:2:cup:regional:5','prize:2','gate:1:cup:regional:4','gate:2:cup:super:5','gate:2:league:1:4']
    .map((id,i)=>({id,amount:10+i}));
  assert.deepEqual(H.receipts(entries,2,'regional'),{gate:10,extras:36,total:46});
  assert.equal(H.receipts([],2,'horizon').total,0);
});

test('BAL-13 · două cupe pot preceda o singură etapă, fereastră inclusivă de 7 zile',()=>{
  const league=[1,10,20,30,40,50].map(day=>({day,home:true}));
  const cups=[{day:12,kind:'elite'},{day:23,kind:'national'},{day:33,kind:'elite'},
    {day:36,kind:'elite'},{day:43,kind:'regional'},{day:45,kind:'national'}];
  const result=pairs(league,cups);
  assert.deepEqual(result.map(p=>[p.after.game.day,p.control.game.day,p.after.other]),[[40,20,false],[50,10,true]]);
});

test('BAL-13 · rotația folosește unsprezecele inițial și o etapă pe același teren',()=>{
  const xi=Array.from({length:11},(_,i)=>i);
  const games=Array.from({length:38},(_,round)=>({season:1,kind:'league',round,day:round*8+1,home:round%2===0,
    gf:0,ga:0,xi,opponent:round%19,injuries:[]}));
  games[34].xi=[...xi.slice(2),11,12];
  games.push({...games[34],kind:'elite',day:270,injuries:[{}]});
  const [r]=seasons({run:{rows:[{season:1,external:1,points:38}]},games,finance:[{id:'gate:1:cup:elite:4',amount:1500}]});
  assert.deepEqual([r.afterChanges,r.controlChanges,r.pairs,r.injuries,r.reverse,r.afterPts],[2,0,1,1,1,1]);
});

test('BAL-13 · observatorul QA păstrează rezultatul meciului',()=>{
  const s=newCareer(7),seen=[];
  const observed=annualEngine((state,m,day,kind,round)=>{
    const side=m.home.id===USER?'home':'away';
    seen.push([day,kind,round,m.origin.sides[side].xi.length]);
  });
  const plain=annualEngine();
  let a=s,b=s;
  for(let i=0;i<10&&!seen.length;i++){
    const action=nextAction(a);
    a=observed(a,action);
    b=plain(b,action);
  }
  assert.deepEqual(seen,[[1,'league',0,11]]);
  assert.ok(JSON.stringify(a)===JSON.stringify(b));
});
