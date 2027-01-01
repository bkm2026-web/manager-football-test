// BAL-08c. Compare only the first season after D5, including the rollover
// command. No client saves, snapshots or external fixtures are required.
import {fileURLToPath,pathToFileURL} from 'node:url';
import {writeFileSync} from 'node:fs';
import {C,M,USER,newCareer,nextAction,args,list,parallel} from './bal-lib.mjs';
import {annualEngine} from './bal-annual.mjs';

const modes={team:[],campus:['campus'],staff:['staff'],both:['campus','staff']};

export function opening(country,seed,current,play=annualEngine()){
  // Pin the original pyramid so BAL-08c remains reproducible after BAL-08d.
  let s=newCareer(seed,country,true,true,current,false);
  if (!!s.promotionPlanVersion!==current || s.tier!==5) throw Error('Profil invalid');
  for(const task of ['lineup','training','contracts','transfers','academy'])
    s=C.commandCurrent(s,{type:'management-delegate',task,...(task==='contracts'?{mode:'auto'}:{enabled:true})});
  while(C.seasonNumber(s)<=4){
    const action=nextAction(s);
    if(action.type==='season' && C.summary(s).to===4){
      C.validate(s);
      return s;
    }
    s=play(s,action);
  }
  throw Error('Start fără promovare până în S4. Păstrează separat starturile neeligibile.');
}

function positions(s){
  const roles=M.shapeRoles(M.shapeOf(s.tactics));
  return Object.fromEntries([...new Set(roles)].map(role=>{
    const slot=roles.filter(r=>r===role).length-1;
    const value=t=>t.players.filter(p=>p.role===role).map(M.quality).sort((a,b)=>b-a)[slot];
    const peers=s.teams.filter(t=>t.id!==USER).map(value).filter(Number.isFinite).sort((a,b)=>a-b);
    const mid=Math.floor(peers.length/2);
    return [role,{own:value(C.user(s))??null,median:peers.length?(peers[mid]+peers[peers.length-1-mid])/2:null}];
  }));
}

export function promoted(input,mode,play=annualEngine()){
  const season=C.seasonNumber(input)+1;
  let s=input;
  for(const task of modes[mode]) s=C.commandCurrent(s,{type:'management-delegate',task,enabled:true});
  s=play(s,{type:'season'});
  if(s.tier!==4 || C.seasonNumber(s)!==season) throw Error('Lipsește promovarea');
  const gaps=positions(s),openingCash=s.finance.balance;
  let steps=0;
  while(C.seasonNumber(s)===season && nextAction(s).type!=='season'){
    if(++steps>6000) throw Error('Calendar blocat');
    s=play(s,nextAction(s));
  }
  C.validate(s);
  const {rank,points,to}=C.summary(s),players=C.seasonPlayers(s);
  const deals=s.marketBasic.deals.filter(d=>d.season===season&&d.delegated&&d.in);
  const recruits=deals.map(d=>{
    const p=players.find(p=>p.id===d.in.id);
    if(!p||!Number.isFinite(p.minutes)) throw Error('Lipsesc minutele achiziției');
    return {window:d.window,role:p.role,fee:-d.amount,quality:d.in.ability,minutes:p.minutes};
  });
  const orders=s.clubBasic.events.slice(input.clubBasic.events.length)
    .filter(e=>e.kind==='project'||e.kind==='staff-contract').map(e=>({day:e.day,target:e.target??e.kind,cost:e.cost??e.fee}));
  const entries=s.finance.entries.slice(input.finance.entries.length);
  const closing=input.finance.balance+entries.reduce((n,e)=>n+e.amount,0);
  if(s.round!==38||closing!==s.finance.balance||!Number.isInteger(points)||
    orders.reduce((n,e)=>n+e.cost,0)!==-entries.filter(e=>e.kind==='clubInvestment').reduce((n,e)=>n+e.amount,0))
    throw Error('Sezon incomplet sau sold inconsistent');
  return {mode,season,gaps,openingCash,recruits,orders,closing,rank,points,to};
}

export function compare(start,profiles=Object.keys(modes)){
  const {promotionPlanVersion,...legacy}=start;
  if(promotionPlanVersion!==1) throw Error('Este necesar un start BAL-08c');
  // Counterfactual QA on an isolated synthetic state. The flag has no effect in D5.
  return profiles.map(mode=>{
    const before=promoted(legacy,mode),after=promoted(start,mode);
    if(JSON.stringify(before.gaps)!==JSON.stringify(after.gaps)) throw Error('Loturi diferite');
    return {before,after};
  });
}

async function main(){
  const o=args(process.argv.slice(2),{countries:'ROU,ENG,BRA,GIB',seeds:'2,7,11'});
  const jobs=list(o.countries).flatMap(country=>list(o.seeds).map(seed=>({country,seed})));
  if(!jobs.length||jobs.some(j=>!/^[A-Z]{3}$/.test(j.country)||!Number.isSafeInteger(j.seed))||
     new Set(jobs.map(j=>j.country+j.seed)).size!==jobs.length) throw Error('Starturi invalide');
  const runs=await parallel(fileURLToPath(import.meta.url),jobs);
  if(o.json)writeFileSync(o.json,JSON.stringify(runs));
  for (const mode of Object.keys(modes)){
    const pairs=runs.flatMap(r=>r.pairs).filter(p=>p.before.mode===mode);
    for(const key of ['before','after']){
      const rows=pairs.map(p=>p[key]);
      console.log(mode,key,'starturi',rows.length,'puncte',rows.reduce((n,r)=>n+r.points,0),
        'retrogradări',rows.filter(r=>r.to===5).length,'achiziții',rows.flatMap(r=>r.recruits).length);
    }
  }
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  if(process.argv[2]==='--worker'){
    const {country,seed}=JSON.parse(process.argv[3]);
    const pairs=compare(opening(country,seed,true));
    console.log(country,seed,pairs.map(p=>p.before.points+'→'+p.after.points).join(' '));
    process.send({country,seed,pairs});
  }else await main();
}
