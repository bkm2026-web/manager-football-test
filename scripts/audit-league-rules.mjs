import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';
import { createEngineContext } from './engine-harness.mjs';

const args = process.argv.slice(2);
const option = (name, fallback) => args.includes(name) ? args[args.indexOf(name) + 1] : fallback;
const seed = Number(option('--seed', '2917'));
const [shard, total] = option('--shard', '1/1').split('/').map(Number);
const selected = option('--countries', '').split(',').filter(Boolean);
const report = option('--report', '');
const division = Number(option('--division', '1'));
const index = Number(option('--club-index', '1'));
if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff ||
    !Number.isInteger(division) || division < 1 || !Number.isInteger(index) || index < 1 || !Number.isInteger(shard) || !Number.isInteger(total) || shard < 1 || shard > total) {
  throw Error('Invalid seed or shard');
}
const source = readFileSync(new URL('../js/engine.js', import.meta.url), 'utf8');
const inventory = JSON.parse(vm.runInContext(
  `JSON.stringify(WORLD_DRAFT_2917.map(l=>({country:l[0],code:l[1],divisions:countryDivisions(l,true).map(d=>l[1]==='ROU'?RO_DRAFT_2917[d-1].map(t=>t[0]):leagueRatings(l,d).map(t=>t[0]))})))`,
  createEngineContext(source),
));
if (selected.some(code => !inventory.some(row => row.code === code))) throw Error('Unknown association');

const audit = `(() => {
  function check(condition, message){if(!condition)throw Error(message);}
  function counts(){
    const out={};
    const clubs=[...state.teams,...state.foreign];
    const ids=new Set(),names=new Set();
    for(const club of clubs){
      check(!ids.has(club.id)&&!names.has(club.name),'Duplicate identity: '+club.name);
      ids.add(club.id);names.add(club.name);
      const key=club.cc+'|'+club.div;
      out[key]=(out[key]||0)+1;
    }
    check(clubs.length===2590&&Object.keys(out).length===174,'Unexpected club or league count');
    return [out,[...ids].sort((a,b)=>a-b).join(','),[...names].sort().join('|')];
  }
  function verifySchedule(ids,rounds,name){
    const single=name==='ROU|2';
    const members=new Set(ids);
    const pairs=new Set();
    const regular=(single?1:2)*(ids.length%2?ids.length:ids.length-1);
    check(rounds.length>=regular,name+': incomplete calendar');
    for(let i=0;i<rounds.length;i++){
      const used=new Set();
      for(const [h,a] of rounds[i]){
        check(members.has(h)&&members.has(a)&&h!==a&&!used.has(h)&&!used.has(a),name+': invalid or duplicate fixture in round '+i);
        used.add(h);used.add(a);
        if(i<regular){
          const key=single?Math.min(h,a)+'|'+Math.max(h,a):h+'|'+a;
          check(!pairs.has(key),name+': duplicate regular fixture '+key);
          pairs.add(key);
        }
      }
    }
    check(pairs.size===ids.length*(ids.length-1)/(single?2:1),name+': missing return fixture');
  }
  function verifyCalendars(completed){
    for(const d of domesticDivs()){
      const fixtures=state.fixtures[d],ids=divIds(d);
      verifySchedule(ids,fixtures,activeCode()+'|'+d);
      if(completed)for(const id of ids){
        const appearances=fixtures.flat().filter(pair=>pair.includes(id)).length;
        check(state.table[id].p===appearances,activeCode()+'|'+d+': unfinished domestic calendar');
      }
    }
    for(const [key,league] of Object.entries(state.flg)){
      const fixtures=fxOf(league);
      verifySchedule(league.ids,fixtures,(key.startsWith('România|')?'ROU'+key.slice('România'.length):key));
      if(completed){
        check(league.round===fixtures.length,key+': incomplete foreign calendar');
        for(const id of league.ids){
          const appearances=fixtures.flat().filter(pair=>pair.includes(id)).length;
          check(league.table[id].p===appearances,key+': missed foreign match');
        }
      }
    }
  }
  function verifyMoves(up,down,code){
    check(up.length===down.length&&new Set([...up,...down]).size===up.length+down.length,code+': unbalanced exchanges');
    if(WORLD_CLOSED_2917.has(code))check(up.length===0,code+': forbidden exchange');
  }
  startSyntheticCareer({...config});
  check(myDiv()===config.division,'Incorrect starting division');
  const [before,idsBefore,namesBefore]=counts();
  verifyCalendars(false);
  const outcome=runAudit29(1),completed=outcome.rows[0]?.completed;
  check(completed&&Object.keys(outcome.errors).length===0,JSON.stringify({stop:outcome.stop,errors:outcome.errors}));
  verifyCalendars(true);
  verifyMoves(state.lastSeason.up,state.lastSeason.down,activeCode());
  for(const [country,result] of Object.entries(state.lastSeason.fmoves))verifyMoves(result.up,result.down,ccOf(country));
  const startingSeason=state.season,domesticMatches=state.table[0].p;
  const fired=state.fired;
  newSeason();
  check(state.season===startingSeason+1&&!state.seasonOver,'Season rollover failed');
  const [after,idsAfter,namesAfter]=counts();
  check(Object.keys(before).every(key=>before[key]===after[key]),'Rollover changed division sizes');
  check(idsAfter===idsBefore&&namesAfter===namesBefore,'Rollover changed club identity');
  verifyCalendars(false);
  validateSave(state);
  return JSON.stringify({matches:outcome.total.matches,domesticMatches,season:state.season,elapsedMs:outcome.elapsedMs,fired,warnings:outcome.warnings});
})()`;

const results = [];
const batch = inventory.filter(({ code }) => !selected.length || selected.includes(code));
for (const [position, { country, code, divisions }] of batch.entries()) {
  if (position % total !== shard - 1) continue;
  const name = divisions[division - 1]?.[index - 1];
  if (!name) throw Error(`Invalid starting club in ${code}`);
  const env = createEngineContext(source);
  env.config = { name, country, division, seed, difficulty: 'accesibil' };
  try {
    results.push({ code, ...JSON.parse(vm.runInContext(audit, env, { timeout: 180_000 })) });
    console.log(`PASS ${code} · S${results.at(-1).season} · ${results.at(-1).matches} meciuri`);
  } catch (error) {
    results.push({ code, error: error.message });
    console.log(`FAIL ${code} · ${error.message}`);
  }
  global.gc?.();
}
if (report) writeFileSync(report, JSON.stringify({ seed, shard, total, division, index, results }, null, 2) + '\n');
if (results.some(result => result.error)) process.exitCode = 1;
