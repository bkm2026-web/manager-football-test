// BAL-20. Synthetic starts only. Every decision uses the ordinary career commands.
import {fileURLToPath,pathToFileURL} from 'node:url';
import {writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {C,M,USER,power,nextAction,args,list,parallel} from './bal-lib.mjs';
import {annualEngine} from './bal-annual.mjs';
import H from '../js/r24-club.js';
import B from '../js/r24-calendar.js';

export const modes=['manual','staff','full'];
const tasks=['lineup','training','contracts','transfers','academy'];
const plans=[
  {mentality:'defensive',line:'low',press:'low',tempo:'slow'},
  {mentality:'balanced',line:'mid',press:'balanced',tempo:'balanced'},
  {mentality:'attacking',line:'high',press:'high',tempo:'quick'}
];

function manualClub(s,season,play){
  const c=C.clubBasic(s),a=c.advanced;
  if(!c.canManage)return s;
  const due=a.projects.find(p=>p.ready);
  if(due)return play(s,{type:'club-complete',project:due.id});
  const f=C.finance(s);
  if(f.operationsArrears||f.wageArrears)return s;
  const yearStart=(season-1)*B.SEASON_DAYS+1;
  const events=s.clubBasic.events.filter(e=>e.day>=yearStart);
  const safe=(fee,period)=>f.available-fee>=4*(f.periodExpense+period);
  if(a.canContract&&!events.some(e=>e.kind==='staff-contract')&&a.day-yearStart<180){
    const hire=a.candidates.find(p=>p.focus==='youth'&&safe(p.fee,p.wage));
    if(hire)return play(s,{type:'staff-contract',id:hire.id});
  }
  if(events.filter(e=>e.kind==='project').length>=2||a.projects.some(p=>!p.completedDay))return s;
  for(const key of ['coach','academy','training','medical']){
    const item=c.investments.find(x=>x.target===key);
    if(item&&!item.busy&&item.cost!==null&&item.visibleLevel<2&&safe(item.cost,item.extraUpkeep))
      return play(s,{type:'club-invest',target:key});
  }
  return s;
}

// One reproducible manager policy, without automatic delegation. No future fixtures or RNG.
function manualMatch(s,season,play){
  const contracts=C.contractPlan(s);
  if(contracts.due)for(const r of contracts.rows.filter(r=>r.approve))
    s=play(s,{type:'renew-contract',id:r.id,years:r.years,wagePercent:100,quote:r.quote});
  const youth=C.academyPlan(s);
  if(youth?.canManage&&youth.candidate)s=play(s,{type:'academy-promote',id:youth.candidate.id});
  const proposal=C.transferPlan(s);
  if(proposal){
    const candidate=play(s,{type:'market-accept',proposal});
    const f=C.finance(candidate);
    if(f.available>=3*f.periodExpense)s=candidate;
  }
  s=manualClub(s,season,play);
  const advice=C.trainingRecommendation(s);
  if(advice)s=play(s,advice.action);
  s=play(s,{type:'recommend'});
  const {gap}=C.opponentForecast(s,C.opponent(s));
  if(!Number.isFinite(gap))throw Error('Estimare indisponibilă');
  const plan=plans[gap>2?2:gap< -2?0:1];
  if(Object.keys(plan).some(k=>s.tactics[k]!==plan[k]))s=play(s,{type:'plan',plan:M.checkPlan({...s.tactics,...plan})});
  return s;
}

export function bills(s,entries,opening){
  const upkeep=H.upkeepSchedule(s);
  const staff=s.clubBasic.events.filter(e=>e.kind==='staff-contract');
  let cash=opening,low=opening,maintenance=0,specialists=0,payroll=0,investment=0,fees=0;
  for(const e of entries){
    cash+=e.amount;
    low=Math.min(low,cash);
    if(e.kind==='operations'){
      const wage=staff.reduce((n,x)=>n+(x.day<e.day&&e.day<=x.endDay?x.wage:0),0);
      specialists+=wage;
      maintenance+=upkeep(e.day)-wage;
    }
    if(e.kind==='wages')payroll-=e.amount;
    if(e.kind==='clubInvestment')investment-=e.amount;
    if(e.kind==='transferPurchase')fees-=e.amount;
  }
  if(cash!==s.finance.balance||low<0||maintenance<0)throw Error('Registru financiar inconsistent');
  return {opening,closing:cash,low,maintenance,specialists,payroll,investment,fees};
}

export function simulate({country,seed,mode,seasons,annual=true},onSeason){
  if(!modes.includes(mode))throw Error('Profil invalid');
  const play=annual?annualEngine():C.commandCurrent;
  let s=C.createCurrent({country,seed,name:'BAL QA',manager:'QA',color:'#15803d',inauguralWorldVersion:1,
    nationalBlockVersion:5,globalCapitalVersion:1,globalEconomyVersion:1,clubAppealVersion:1,tacticDepthVersion:1,
    balanceCD:1,tacticalContextVersion:1,tacticalShapeVersion:1,rpgVersion:1,pyramidVersion:1,leagueStrengthVersion:1,
    ...(process.env.EVO_01C==='1'?{backgroundD1Version:1,rivalIntakeVersion:2}:
        process.env.EVO_01B==='1'?{backgroundD1Version:1,rivalIntakeVersion:1}:
        process.env.EVO_01==='1'?{backgroundD1Version:1}:{}),
    recruitmentVersion:1,retentionVersion:1,starterTalksVersion:1,promotionPlanVersion:1,academyPathVersion:1});
  const start=createHash('sha256').update(C.pack(s)).digest('hex'),rows=[];
  for(let season=1;season<=seasons;season++){
    const tier=s.tier,opening=s.finance.balance,cursor=s.finance.entries.length,events=s.clubBasic.events.length;
    const strength=power(C.user(s));
    if(season===1&&mode!=='manual'){
      for(const task of mode==='full'?[...tasks,'campus','staff']:tasks)
        s=play(s,{type:'management-delegate',task,...(task==='contracts'?{mode:'auto'}:{enabled:true})});
    }
    let end,steps=0;
    while(C.seasonNumber(s)===season){
      if(++steps>6000)throw Error('Calendar blocat');
      const action=nextAction(s);
      if(action.type==='kickoff'){
        if(s.round===0&&!C.clubBasic(s).sponsor&&C.clubBasic(s).canSignSponsor)s=play(s,{type:'club-sponsor',plan:'local'});
        if(mode==='manual')s=manualMatch(s,season,play);
      }
      if(mode==='manual'&&action.type==='cup-kickoff')s=play(s,{type:'cup-recommend'});
      end=s;
      s=play(s,action);
    }
    C.validate(s);
    const h=s.journey.history.at(-1),matches=h.directScores.filter(([,a,b])=>a===USER||b===USER);
    const points=matches.reduce((n,[,a,,gf,ga])=>n+(gf===ga?1:(gf>ga)===(a===USER)?3:0),0);
    if(h.season!==season||tier!==h.tier||h.to!==s.tier||matches.length!==38||points!==h.points||
        C.seasonNumber(s)!==season+1)throw Error('Sezon inconsistent');
    const divisions=s.competitionBasic.seasons.at(-1).divisions;
    const table=divisions.find(d=>d.tier===tier).table;
    if(table[h.rank-1]?.id!==USER||table[h.rank-1].pts!==points)throw Error('Clasament inconsistent');
    const top=table.filter(t=>t.id!==USER).slice(0,2).map(t=>t.id);
    const headToHead=matches.filter(([,a,b])=>top.includes(a)||top.includes(b))
      .reduce((n,[,a,,gf,ga])=>n+(gf===ga?1:(gf>ga)===(a===USER)?3:0),0);
    const destination=new Map(s.journey.divisions.flatMap(d=>d.ids.map(id=>[id,d.tier])));
    const ai=divisions.map(d=>{
      const clubs=d.table.filter(t=>t.id!==USER);
      if(clubs.some(t=>!destination.has(t.id)||t.p!==38))throw Error('Divizie incompletă');
      return {tier:d.tier,count:clubs.length,up:clubs.filter(t=>destination.get(t.id)<d.tier).length};
    });
    const ledger=bills(s,s.finance.entries.slice(cursor),opening);
    const orders=s.clubBasic.events.slice(events).filter(e=>['project','investment','staff-contract'].includes(e.kind));
    if(orders.reduce((n,e)=>n+(e.fee??e.cost),0)!==ledger.investment)throw Error('Investiții inconsistente');
    const staff=orders.filter(e=>e.kind==='staff-contract');
    const graduates=end.academy.promotions.filter(p=>p.season===season);
    const players=C.seasonPlayers(end),minutes=graduates.reduce((n,g)=>n+(players.find(p=>p.id===g.id)?.minutes??0),0);
    const club=C.clubBasic(s),f=C.finance(s);
    const recruits=s.marketBasic.deals.filter(e=>e.season===season&&e.in);
    rows.push({season,tier,to:s.tier,rank:h.rank,points,headToHead,ai,strength,finalStrength:power(C.user(s)),
      ...ledger,available:f.available,debt:f.wageArrears+f.operationsArrears,
      hires:staff.length,hiringFees:staff.reduce((n,e)=>n+e.fee,0),
      projects:orders.filter(e=>e.kind!=='staff-contract').map(e=>e.target),
      academy:club.investments.find(x=>x.target==='academy').visibleLevel,
      coach:club.investments.find(x=>x.target==='coach').visibleLevel,
      graduates:graduates.length,minutes,recruits:recruits.map(d=>d.in.ability)});
    onSeason?.(s,rows.at(-1));
  }
  return {country,seed,mode,start,rows};
}

async function main(){
  const o=args(process.argv.slice(2),{countries:'ROU,ENG,BRA,CAN,GIB,SMR',seeds:'2,7,11',seasons:5});
  const countries=list(o.countries),seeds=list(o.seeds),seasons=Number(o.seasons);
  if(!countries.length||!seeds.length||new Set(countries).size!==countries.length||new Set(seeds).size!==seeds.length||
     countries.some(c=>!/^[A-Z]{3}$/.test(c))||seeds.some(k=>!Number.isSafeInteger(k)||k<1)||
     !Number.isSafeInteger(seasons)||seasons<1||o.seasons===true||o.json===true)throw Error('Argumente invalide');
  const jobs=countries.flatMap(country=>seeds.flatMap(seed=>modes.map(mode=>({country,seed,mode,seasons,annual:!o.strict}))));
  const runs=await parallel(fileURLToPath(import.meta.url),jobs,4);
  for(const [i,r] of runs.entries()){
    if(!r||r.start!==runs[i-i%modes.length].start||r.rows.length!==seasons)throw Error('Pereche incompletă');
  }
  if(o.json)writeFileSync(o.json,JSON.stringify({countries,seeds,seasons,runs}));
  console.log(runs.length,'cariere',runs.length*seasons,'sezoane');
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  if(process.argv[2]==='--worker'){
    const run=simulate(JSON.parse(process.argv[3]));
    console.log(run.country,run.seed,run.mode,run.rows.map(r=>r.tier+'/'+r.rank).join(' '));
    process.send(run);
  }else await main();
}
