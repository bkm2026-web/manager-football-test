import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { createEngineContext } from './engine-harness.mjs';

const args = process.argv.slice(2);
const option = (name, fallback) => args.includes(name) ? args[args.indexOf(name) + 1] : fallback;
const engine = option('--engine', new URL('../js/engine.js', import.meta.url));
const seed = Number(option('--seed', '2917'));
const seasons = Number(option('--seasons', '500'));
if (!Number.isInteger(seasons) || seasons < 1 || seasons > 500) throw Error('Invalid seasons');
if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) throw Error('Invalid seed');
const context = createEngineContext(readFileSync(engine, 'utf8'));
context.seed = seed;
context.seasons = seasons;
const result = vm.runInContext(`(() => {
  startSyntheticCareer({name:RO_DRAFT_2917[0][0][0],country:'România',difficulty:'accesibil',seed});
  const markets=['ROU','ENG','CAN','GIB','AUS','BRA','EGY','NZL','SOL'];
  const sample=[];
  const coverage={};
  for(const code of markets){
    for(const division of countryDivisions(WORLD_DRAFT_2917.find(row=>row[1]===code),true)){
      const teams=[...state.teams,...state.foreign].filter(t=>t.cc===code&&t.div===division&&t.id!==0);
      if(!teams.length)throw Error('Missing division '+code+'/'+division);
      (coverage[code]??=[]).push(division);
      for(const index of [0,Math.floor(teams.length/2),teams.length-1]){
        sample.push({club:teams[index],rank:index,teams:teams.length});
      }
    }
  }
  const distribution=(values)=>{
    const sorted=values.sort((a,b)=>a-b);
    return {p50:sorted[Math.ceil(sorted.length*.5)-1],p95:sorted[Math.ceil(sorted.length*.95)-1],max:sorted.at(-1)};
  };
  const checkpoints=[];
  for(let season=1;season<=seasons;season++){
    state.season=season;
    for(const {club,rank,teams} of sample){
      settleAI(club,rank,teams);
      ageAISquad(club);
      developAI179(club);
      if(![club.money,club.debt||0,recoveryDebt27(club)].every(v=>Number.isFinite(v)&&v>=0))throw Error('Invalid finance for '+club.name);
    }
    if([25,100,500,seasons].includes(season)){
      const clubs=sample.map(t=>t.club),ratios=clubs.map(t=>t.money/Math.max(1,t.revenue));
      checkpoints.push({
        season,
        cashToRevenue:distribution(ratios),
        above3x:ratios.filter(v=>v>3).length,
        cashBillion:clubs.filter(t=>t.money>=1e9).length,
        debt:distribution(clubs.map(t=>(t.debt||0)+recoveryDebt27(t))),
        markets:Object.fromEntries(markets.map(code=>[code,
          distribution(clubs.filter(t=>t.cc===code).map(t=>t.money/Math.max(1,t.revenue)))])),
      });
    }
  }
  return JSON.stringify({seed,seasons,clubs:sample.length,coverage,checkpoints});
})()`, context, { timeout: 600_000 });
console.log(JSON.stringify(JSON.parse(result), null, 2));
