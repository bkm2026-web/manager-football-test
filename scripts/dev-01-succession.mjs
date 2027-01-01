// DEV-01. Executable design examples only. This is not a game save schema.
// The season, cash, wages and project schedules belong to the game engine.
// This model only consumes evidence and demonstrates succession boundaries.
import {pathToFileURL} from 'node:url';

const competencies = ['tactics','development','finance','leadership'];
const measures = ['leagueMinutes','homeAttendance','academyDebuts'];
const validId = id => typeof id === 'string' && id.trim().length > 0;
const natural = n => Number.isSafeInteger(n) && n >= 0;

export function startMandate(club, manager) {
  if (!validId(club?.id) || !validId(manager?.id) || !natural(manager.assets)) throw Error('Identitate sau avere invalidă');
  return {
    season:1, club:structuredClone(club), managers:[{
      id:manager.id, assets:manager.assets, from:1, evidence:[]
    }], promises:[]
  };
}

// A commitment has an author even when it binds the club after succession.
export function promise(state, {id,owner,subject,measure,target,due}) {
  if (!validId(id) || state.promises.some(p=>p.id===id) || !['club','manager'].includes(owner) ||
      !validId(subject) || !measures.includes(measure) || !natural(target) || !target ||
      !natural(due) || due<state.season) throw Error('Promisiune invalidă');
  const next=structuredClone(state);
  next.promises.push({id,owner,subject,measure,target,due,author:next.managers.at(-1).id,
    created:state.season,status:'open'});
  return next;
}

// Evidence describes a completed season. Missing observations cannot turn
// into either failure or success by default. Resolve due promises first.
export function closeSeason(input, {season,observations=[],evidence=[],successor}={}) {
  if (season!==input.season) throw Error('Sezon neașteptat');
  const state=structuredClone(input), current=state.managers.at(-1);
  if (!Array.isArray(evidence) || new Set(evidence).size!==evidence.length ||
      evidence.some(key=>!competencies.includes(key))) throw Error('Dovadă invalidă');
  for (const skill of evidence) current.evidence.push({season,skill});
  for (const p of state.promises) {
    if (p.status!=='open') continue;
    if (p.due===season) {
      const facts=observations.filter(o=>o.measure===p.measure && o.subject===p.subject);
      if (facts.length!==1 || !natural(facts[0].value)) throw Error('Rezultat lipsă sau ambiguu');
      p.actual=facts[0].value;
      p.status=p.actual>=p.target?'kept':'missed';
      p.closed=season;
      p.responsible=current.id;
    } else if (successor && p.owner==='manager') {
      p.status='ended';
      p.closed=season;
      p.responsible=current.id;
    }
  }
  state.season++;
  if (successor) {
    if (!validId(successor.id) || state.managers.some(m=>m.id===successor.id) ||
        !natural(successor.assets)) throw Error('Succesor invalid');
    current.to=season;
    // No implicit inheritance of wealth, competencies, reputation or personal promises.
    state.managers.push({id:successor.id,assets:successor.assets,from:state.season,evidence:[]});
  }
  return state;
}

export function example() {
  let s=startMandate({id:'BKM',cash:10000,debt:1200,projects:['teren'],honours:[]},
    {id:'fondator',assets:4000});
  s=promise(s,{id:'minute',owner:'manager',subject:'junior-17',measure:'leagueMinutes',target:900,due:2});
  s=promise(s,{id:'debut',owner:'club',subject:'academie',measure:'academyDebuts',target:2,due:3});
  for(let season=1;season<=100;season++) {
    const observations=season===2?[{subject:'junior-17',measure:'leagueMinutes',value:920}]:
      season===3?[{subject:'academie',measure:'academyDebuts',value:2}]:[];
    const successor=season===2?{id:'căpitan',assets:500}:season===50?{id:'director',assets:1000}:undefined;
    s=closeSeason(s,{season,observations,successor,evidence:season===2?['development']:[]});
  }
  return s;
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href)
  console.log(JSON.stringify(example(),null,2));
