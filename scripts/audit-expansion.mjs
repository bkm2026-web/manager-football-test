import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';
import { createEngineContext } from './engine-harness.mjs';

const args = process.argv.slice(2);
const option = (name, fallback) => args.includes(name) ? args[args.indexOf(name) + 1] : fallback;
const seed = Number(option('--seed', '2917'));
const seasons = Number(option('--seasons', '1'));
const [shard, count] = option('--shard', '1/1').split('/').map(Number);
const difficulty = option('--difficulty', 'accesibil');
const club = option('--club', 'first');
const division = Number(option('--division', '1'));
const report = option('--report', '');
const selected = option('--countries', '').split(',').filter(Boolean);
const source = readFileSync(option('--engine', new URL('../js/engine.js', import.meta.url)), 'utf8');
if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff ||
    !Number.isInteger(seasons) || seasons < 1 || seasons > 500 ||
    !Number.isInteger(shard) || !Number.isInteger(count) || shard < 1 || shard > count ||
    !['accesibil', 'realist', 'expert'].includes(difficulty) || !['first', 'last'].includes(club) ||
    !Number.isInteger(division) || division < 1 || division > 6) throw Error('Invalid audit options');

const inventory = JSON.parse(vm.runInContext(
  `JSON.stringify(WORLD_DRAFT_2917.map(l=>({country:l[0],code:l[1],
      clubs:countryDivisions(l,true).includes(${division})?(l[1]==='ROU'?RO_DRAFT_2917[${division}-1].map(t=>t[0]):leagueRatings(l,${division}).map(t=>t[0])):null})))`,
  createEngineContext(source),
));
if (selected.some(code => !inventory.some(row => row.code === code))) throw Error('Unknown association');

const audit = `(() => {
  function check(condition, message){if(!condition)throw Error(message);}
  function cashRatio(ratios,p){return ratios.length?ratios[Math.ceil(ratios.length*p)-1]:0;}
  startSyntheticCareer(config);
  check(myDiv()===config.division,'Incorrect starting division');
  if(config.coach){
    state.managerCareer.rep=60;
    state.nationalCoach=state.country;
  }
  const years=[];
  for(let i=0;i<config.seasons;i++){
    if(state.fired)break;
    const S=state;
    const starting=S.club.budget;
    let low=starting,overdraft=0,steps=0;
    while(!S.seasonOver&&!S.fired&&steps++<120){
      const before=S.stepN;
      runStep();
      check(S.stepN>before,'Calendar stalled');
      check(Number.isFinite(S.club.budget)&&Number.isFinite(totalDebt27())&&totalDebt27()>=0,'Invalid player finance');
      low=Math.min(low,S.club.budget);
      if(S.club.budget<0)overdraft++;
    }
    const errors=coefficientAudit296();
    if(typeof internationalAudit008==='function')errors.push(...internationalAudit008());
    check(errors.length===0,errors.join('; '));
    if(!S.seasonOver)break;
    const clubs=[...S.teams,...S.foreign].filter(t=>t.id!==0);
    check(clubs.every(t=>[t.money,t.debt??0,t.recovery27?.principal??0,t.recovery27?.interestDue??0].every(v=>Number.isFinite(v)&&v>=0)),'Invalid AI finance');
    const ratios=clubs.filter(t=>t.revenue>0).map(t=>t.money/t.revenue).sort((a,b)=>a-b);
    const f=S.financeYears.at(-1),world=S.globalHistory.at(-1);
    years.push({season:S.season,division:myDiv(),starting,low,overdraft,end:S.club.budget,debt:totalDebt27(),
      revenue:f?.revenue,wages:f?.wages,expenses:f?.costs,transfer:f?.transfer,capex:f?.capex,
      wagesShare:f?.wageRatio,prices:f?.priceIndex178,marketLeagues:Object.keys(S.marketHistory25?.at(-1)?.rows||{}).length,
      ai:{p50:cashRatio(ratios,.5),p95:cashRatio(ratios,.95),max:cashRatio(ratios,1),above:ratios.filter(v=>v>3).length,
        billion:clubs.filter(t=>t.money>=1e9).length},
      continents:world?.cups.map(c=>c.region),cup:S.nationalHistory.at(-1)?.type,
      nationalMatches:S.managerCareer.national26History?.at(-1)?.games,change:null,
    });
    if(i===config.seasons-1)break;
    if(config.change&&i===0){
      const target=eligibleJobs().find(t=>t.country!==S.country&&(!config.changeTo||t.cc===config.changeTo));
      check(Boolean(target),'No cross-border job in this seed');
      const name=target.country;
      check(changeClub(target.id),'Cross-border job could not be accepted');
      check(state.country===name&&state.season===2,'New career country or season incorrect');
      check(coefficientAudit296().length===0,'Coefficient invalid after moving club');
      years.at(-1).change=name;
    }else if(!S.fired)newSeason();
  }
  validateSave(state);
  return JSON.stringify({years,fired:state.fired,finalSeason:state.season});
})()`;

const results = [];
const batch = inventory.filter(({ code }) => !selected.length || selected.includes(code));
for (const [i, association] of batch.entries()) {
  if (i % count !== shard - 1) continue;
  const env = createEngineContext(source);
  const name = club === 'last' ? association.clubs?.at(-1) : association.clubs?.[0];
  if (!name) throw Error(`Division ${division} is unavailable for ${association.code}`);
  env.config = { name, division, country: association.country, difficulty, seed, seasons,
    change: args.includes('--change-club'), changeTo: option('--change-to', ''), coach: args.includes('--coach') };
  try {
    const result = JSON.parse(vm.runInContext(audit, env, { timeout: Math.max(180_000, seasons * 30_000) }));
    results.push({ code: association.code, ...result });
    console.log(`PASS ${association.code} · ${result.years.length}/${seasons} seasons · closing cash ${result.years.at(-1)?.end ?? 'none'}`);
  } catch (error) {
    results.push({ code: association.code, error: error.message });
    console.log(`FAIL ${association.code} · ${error.message}`);
  }
  global.gc?.();
}
if (report) writeFileSync(report, JSON.stringify({ seed, seasons, difficulty, club, division, results }, null, 2) + '\n');
if (results.some(result => result.error || result.years.length!==seasons)) process.exitCode = 1;
