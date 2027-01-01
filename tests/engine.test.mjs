import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { before, test } from 'node:test';
import vm from 'node:vm';
import { createEngineContext } from '../scripts/engine-harness.mjs';

let engine;
const evaluate = expression => vm.runInContext(expression, engine, { timeout: 30_000 });

before(async () => {
  const source = await readFile(new URL('../js/engine.js', import.meta.url), 'utf8');
  engine = createEngineContext(source);
  evaluate(`
    startSyntheticCareer({
      name: RO_DRAFT_2917[0][0][0],
      country: 'România',
      difficulty: 'accesibil',
      seed: 2917,
    });
  `);
});

test('accepts a valid synthetic career', () => {
  assert.doesNotThrow(() => evaluate('validateSave(state)'));
});

test('rejects duplicate player identifiers', () => {
  assert.throws(() => evaluate(`
    validateSave({ ...state, squad: [state.squad[0], ...state.squad.slice(0, -1)] });
  `), /identificator jucător invalid sau duplicat/i);
});

test('rejects an invalid age and allows a points deduction', () => {
  assert.throws(() => evaluate(`
    const [player, ...roster] = state.squad;
    validateSave({ ...state, squad: [{ ...player, age: -1 }, ...roster] });
  `), /vârst/i);

  assert.doesNotThrow(() => evaluate(`
    const clubId = Object.keys(state.table)[0];
    const table = { ...state.table, [clubId]: { ...state.table[clubId], pts: -3 } };
    validateSave({ ...state, table });
  `));
});

test('schedules both legs for an odd number of clubs without fake fixtures', () => {
  const fixtures = JSON.parse(evaluate('JSON.stringify(makeFixtures([0,1,2,3,4]))'));
  assert.equal(fixtures.length, 10);
  const pairs = new Set();
  for (const round of fixtures) {
    assert.equal(round.length, 2);
    const clubs = round.flat();
    assert.equal(new Set(clubs).size, 4);
    assert.ok(clubs.every(id => id >= 0 && id < 5));
    for (const match of round) pairs.add(match.join('-'));
  }
  assert.equal(pairs.size, 20);
  assert.equal(fixtures.filter(round => round.some(match => match.includes(0))).length, 8);
});

test('sets up both Romanian splits, preserving point and match rules for each tier', () => {
  const actual = JSON.parse(evaluate(`JSON.stringify((()=>{
    const top=divIds(1),second=divIds(2);
    const table=Object.fromEntries([...top,...second].map((id,i)=>[id,{...emptyRow(),pts:100-i}]));
    const one=leagueSchedule006(top,1),two=leagueSchedule006(second,2);
    const split=beginSplit006(one,top,table,1);
    const split2=beginSplit006(two,second,table,2);
    return {
      opening:[one.length,two.length], groups:[split.top.length,split.bottom.length,split2.top.length,split2.bottom.length,split2.groupB.length],
      points:[table[top[0]].pts,table[top[1]].pts,table[second[0]].pts], rounded:split.rounded.includes(top[1]),
      tieOrder:splitTable(split,table).slice(0,2).map(t=>t.id),
      expectedOrder:top.slice(0,2),
      firstGroupA:split2.bottom[0],expectedFirstA:second[6],
      matches:[one.slice(30).flat().length,two.slice(21).flat().length],
      version:state.release,
    };
  })())`));
  assert.deepEqual(actual.opening, [40, 31]);
  assert.deepEqual(actual.groups, [6, 10, 6, 8, 8]);
  assert.deepEqual(actual.points, [50, 50, 84]);
  assert.equal(actual.rounded, true);
  assert.deepEqual(actual.tieOrder, actual.expectedOrder);
  assert.equal(actual.firstGroupA, actual.expectedFirstA);
  assert.deepEqual(actual.matches, [75, 86]);
  assert.equal(actual.version, '2.9.17.2');
});

test('keeps exchanges closed and applies both Romanian promotion ties', () => {
  const actual = JSON.parse(evaluate(`JSON.stringify((()=>{
    const top=divIds(1).map(id=>({id})),second=divIds(2).map(id=>({id}));
    const original=simMatch;
    simMatch=()=>[1,0];
    try{
      const result=promotionPlan25('ROU',top,second);
      return {
        closed:['USA','MEX','AUS'].map(code=>promotionPlan25(code,top,second)),
        single:promotionPlan25('CAN',top,[]),
        pairings:result.playoff.ties.map(t=>t.games.map(g=>[g.h,g.a])),
        expected:[[second[2].id,top.at(-3).id],[second[3].id,top.at(-4).id]],
        count:[result.up.length,result.down.length],
        swiss:swissRouteEligible006({id:1,cc:'SUI',name:'FC Triesenberg'}),
      };
    }finally{simMatch=original;}
  })())`));
  for (const closed of [...actual.closed, actual.single]) assert.deepEqual(closed, { up: [], down: [], playoff: null });
  assert.deepEqual(actual.pairings, actual.expected.map(pair => [pair, pair.toReversed()]));
  assert.equal(actual.count[0], actual.count[1]);
  assert.equal(actual.swiss, false);
});

test('starting budgets retain affordable wages and charge surplus only above reserves', () => {
  const values = JSON.parse(evaluate(`JSON.stringify((()=>{
    const affordable=[{wage:100},{wage:100}];
    const expensive=[{wage:2000},{wage:2000}];
    return {
      affordable:openingPayroll007(affordable,50000,5000,.50),wages:affordable.map(p=>p.wage),
      expensive:openingPayroll007(expensive,50000,20000,.50),revised:expensive.map(p=>p.wage),
      dividends:[surplusDistribution007(290000,80000,100000,100000),
        surplusDistribution007(350000,40000,100000,100000),
        surplusDistribution007(1000000,80000,100000,100000),
        surplusDistribution007(1000000,-5000,100000,100000)],
    };
  })())`));
  assert.equal(values.affordable, 1);
  assert.deepEqual(values.wages, [100, 100]);
  assert.ok(values.expensive < 1 && 52 * values.revised.reduce((a, b) => a + b, 0) <= 25_000);
  assert.deepEqual(values.dividends, [0, 26_400, 80_000, 0]);
});

test('AI recruitment distinguishes starters, depth and prospects without releasing its best young reserve', () => {
  const actual = JSON.parse(evaluate(`JSON.stringify((()=>{
    const make=(ovr,age=27,pot=ovr)=>({ovr,age,pot});
    const players=[make(70),make(66),make(60),make(58,19,69),make(59)];
    const target=aiRecruitment009({players,starters:2});
    return {
      released:target.replace.ovr,
      reasons:[make(68),make(64),make(60,19,71),make(60)].map(p=>aiTransferScore009(p,target,.1)?.reason??null),
    };
  })())`));
  assert.equal(actual.released, 59);
  assert.deepEqual(actual.reasons, ['starter', 'depth', 'prospect', null]);
});

test('AI transfer keeps an uncovered starter and preserves binding contracts on an affordable deal', () => {
  const actual = JSON.parse(evaluate(`JSON.stringify((()=>{
    const original=state,originalRng=rng;
    try {
      const keeper=(id,ovr)=>({id,name:id,ovr,pot:ovr,age:26,pos:'P',value:100000,wage:100,cy:3});
      const team=(id,sq)=>({...original.teams[id],sq,money:5e6,base:65,str:65,
        manager:{formation:'4-4-2',style:'echilibrat'}});
      const buyer=team(1,[keeper('starter-buy',60),keeper('reserve-buy',57),keeper('fringe-buy',54)]);
      const seller=team(2,[keeper('starter-sell',70),keeper('reserve-sell',55),keeper('fringe-sell',54)]);
      state={...original,teams:[original.teams[0],buyer,seller],foreign:[],aiWindowKey:null,
        club:{...original.club,financeYear:{}},marketYear25:{},sellOn176:{},
        aiTransfers:[],aiTransfersTotal:0,inbox:[]};
      rng=()=>.75;
      aiWindow('summer');
      const before=state.aiTransfersTotal;
      seller.sq[1].ovr=68;
      buyer.ffpLevel178=3;
      aiWindow('winter');
      const blocked=state.aiTransfersTotal;
      buyer.ffpLevel178=0;
      state.season++;
      aiWindow('summer');
      aiWindow('summer');
      return {
        before,blocked,after:state.aiTransfersTotal,record:state.aiTransfers[0],
        money:[buyer.money,seller.money],squads:[buyer,seller].map(t=>t.sq.map(p=>p.id)),
      };
    } finally {state=original;rng=originalRng;}
  })())`));
  assert.deepEqual([actual.before, actual.blocked, actual.after], [0, 0, 1]);
  assert.equal(actual.record.pid, 'starter-sell');
  assert.equal(actual.record.reason, 'starter');
  assert.equal(actual.record.fee, 112_000);
  assert.deepEqual(actual.money, [4_883_520, 5_112_000]);
  assert.deepEqual(actual.squads[0], ['starter-buy', 'reserve-buy', 'fringe-buy', 'starter-sell']);
  assert.deepEqual(actual.squads[1], ['reserve-sell', 'fringe-sell']);
});

test('accrues development from minutes, conserves progress and caps it at potential', () => {
  const result = JSON.parse(evaluate(`JSON.stringify((()=>{
    const make=extras=>({...state.squad[0],age:19,ovr:60,pot:70,pers:'',inj:0,...extras});
    const sample=(minutes,extras={},focus)=>{const p=make(extras);grows(p,.035,minutes,focus);return developmentProgress010(p);};
    const one=make({devProgress010:9950}), capped=make({pot:61,devProgress010:9950});
    const legacy={...state,squad:[make({devProgress010:402}),...state.squad.slice(1)]};
    const packed=parseCareer177(JSON.stringify(packState177(legacy,activeCode())));
    return {
      rates:[sample(0),sample(15),sample(90),sample(0,{inj:2}),sample(0,{},'tineri'),sample(90,{age:30})],
      point:grows(one,.035,90),rating:one.ovr,remainder:developmentProgress010(one),
      reached:grows(capped,.035,90),ceiling:capped.ovr,capped:developmentProgress010(capped),
      second:grows(capped,.035,90),saved:developmentProgress010(packed.squad[0]),
      before:developmentProgress010(make({})),
    };
  })())`));
  const [reserve, substitute, fullMatch, injured, focus, older] = result.rates;
  assert.ok(injured > 0 && injured < reserve && reserve < substitute && substitute < fullMatch);
  assert.ok(focus > reserve);
  assert.equal(older, 0);
  assert.deepEqual([result.point, result.rating, result.remainder], [true, 61, fullMatch - 50]);
  assert.deepEqual([result.reached, result.ceiling, result.capped, result.second], [true, 61, 0, false]);
  assert.deepEqual([result.before, result.saved], [0, 402]);
});

test('old and new confederations are versioned and World Cup places cover all regions', () => {
  const actual = JSON.parse(evaluate(`JSON.stringify((()=>{
    const revised=['Australia','Israel','Kazahstan'].map(c=>[regionOf(c),competitionRegion008(c)]);
    const all=Object.keys(WORLD_NATION_SLOTS008).flatMap((region,i)=>Array.from({length:18},(_,j)=>({
      region,name:region+j,str:100-i*5-j/10,
    })));
    const participants=worldNationEntrants008([...all,all[0]]);
    const counts=Object.fromEntries(Object.keys(WORLD_NATION_SLOTS008)
      .map(region=>[region,participants.filter(n=>n.region===region).length]));
    const flag=state.expansionRulesVersion;
    try{
      delete state.expansionRulesVersion;
      return { revised,old:competitionRegion008('Australia'),counts,expected:WORLD_NATION_SLOTS008,
        unique:new Set(participants.map(n=>n.name)).size };
    }finally{state.expansionRulesVersion=flag;}
  })())`));
  assert.deepEqual(actual.revised, [['Oceania', 'Asia'], ['Asia', 'Europa'], ['Asia', 'Europa']]);
  assert.equal(actual.old, 'Oceania');
  assert.deepEqual(actual.counts, actual.expected);
  assert.equal(actual.unique, 32);
});

test('attempting to close a completed season again cannot pay prize money again', () => {
  const unchanged = evaluate(`(()=>{
    const snapshot=()=>JSON.stringify([state.club.budget,state.financeYears,state.globalHistory,state.history]);
    const old=state.seasonOver;
    state.seasonOver=true;
    const before=snapshot();
    try{endSeason();return snapshot()===before;}finally{state.seasonOver=old;}
  })()`);
  assert.equal(unchanged, true);
});

test('season tickets are charged once and retain the sold seats', () => {
  const values = JSON.parse(evaluate(`JSON.stringify((()=>{
    const c=state.club;
    const previous={...c,financeYear:{...account176()}};
    const log=state.finLog.slice(),journal=state.cashJournal,loanNet=state.loanNet;
    try{
      c.seasonTix=true;
      const before=c.budget;
      sellSeasonTickets();
      const sale=c.budget,sold=c.stN;
      sellSeasonTickets();
      return {charged:sale>before,unchanged:c.budget===sale&&c.stN===sold,sold};
    }finally{
      state.club=previous;
      state.finLog=log;
      state.cashJournal=journal;
      state.loanNet=loanNet;
    }
  })())`));
  assert.equal(values.charged, true);
  assert.equal(values.unchanged, true);
  assert.ok(values.sold > 0);
});

test('over-indebted AI clubs restructure once without receiving cash', () => {
  const values = JSON.parse(evaluate(`JSON.stringify((()=>{
    const club={money:300,recovery27:{active:true,principal:3500,interestDue:800}};
    restructureAI007(club,1000);
    restructureAI007(club,1000);
    return {cash:club.money,debt:recoveryDebt27(club),writedown:club.restructuring007.total,
      count:club.restructuring007.count,penalty:club.pointsPenalty178};
  })())`));
  assert.deepEqual(values, { cash: 300, debt: 2000, writedown: 2300, count: 1, penalty: 3 });
});

test('season summary includes the club’s Supercup from the current season only', () => {
  const summaries = JSON.parse(evaluate(`JSON.stringify((() => {
    const { lastSeason, trophies } = state;
    try {
      state.lastSeason = { div: 1, pos: 1, euroQual: {}, up: [], down: [], won: ['Cupa Națională'] };
      state.trophies = [{ season: state.season - 1, title: 'Supercupa' }];
      const previousSeason = seasonSummary();
      state.trophies.push({ season: state.season, title: 'Supercupa' });
      const currentSeason = seasonSummary();
      state.lastSeason.won.push('Supercupa');
      return { previousSeason, currentSeason, alreadyIncluded: seasonSummary() };
    } finally {
      Object.assign(state, { lastSeason, trophies });
    }
  })())`));
  assert.doesNotMatch(summaries.previousSeason, /Supercupa/);
  assert.match(summaries.currentSeason, /Trofee: Cupa Națională, Supercupa\./);
  assert.equal(summaries.alreadyIncluded.match(/Supercupa/g).length, 1);
});

test('ignores a match start when no career is open', () => {
  const remainsClosed = evaluate(`(() => {
    const career = state;
    try {
      state = null;
      onPlay();
      return state === null;
    } finally {
      state = career;
    }
  })()`);
  assert.equal(remainsClosed, true);
});

test('pre-match rows reflect sponsorship, contracts, injuries, suspensions and offers', () => {
  const keys = JSON.parse(evaluate(`JSON.stringify((() => {
    const squad = [{cy: 1}, {cy: 2, inj: 2}, {cy: 3, ban: 1}];
    const cases = [
      {club: {}, squad: [], offers: []},
      {club: {sponsor: {}}, squad: [{cy: 1}], offers: []},
      {club: {sponsor: {}}, squad: squad.slice(1), offers: []},
      {club: {sponsor: {}}, squad: [], offers: [{}]},
      {club: {sponsor: {}}, squad: [], offers: []},
      {club: {}, squad, offers: [{}]},
    ];
    return cases.map(career => matchPrepRowsSt(career).map(([id]) => id));
  })())`));
  assert.deepEqual(keys,[['sponsor'],['contracte'],['lot'],['oferte'],[],['sponsor','contracte','lot','oferte']]);
});

test('standings display direct promotion zones from the league exchange rules', () => {
  const values = JSON.parse(evaluate(`JSON.stringify((() => {
    const counts = [16,22,12,12], policy = exchangePolicy006('ROU', true);
    const first = Array.from({length:counts[0]}, (_,i)=>leagueZone006(1,i,counts,policy));
    const second = Array.from({length:counts[1]}, (_,i)=>leagueZone006(2,i,counts,policy));
    return { top:first.filter(zone=>zone==='pro').length, next:second.filter(zone=>zone==='pro').length, direct:policy.direct };
  })())`));
  assert.equal(values.top, 0);
  assert.equal(values.next, values.direct);
});
