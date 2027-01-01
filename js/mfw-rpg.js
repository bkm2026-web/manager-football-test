/* MFW RPG-01: progresia vizibilă (nivel jucători, trăsături, nivel club, nivel manager, misiuni de sezon).
 * Strat de citire peste cariera curentă. Nu folosește RNG, nu schimbă meciurile, finanțele sau transferurile.
 * Se activează doar pentru carierele noi cu marcajul `rpgVersion:1` (AGENTS §3). Carierele vechi nu primesc nimic.
 * Registrul `s.rpg` păstrează doar ce nu poate fi recalculat din salvare: XP-ul sezoanelor încheiate
 * și misiunile îndeplinite. Tot restul (niveluri, trăsături, progres) se derivă la afișare.
 */
(function(root,factory){
 const api=factory();
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MFWRPG=api;
})(globalThis,function(){
'use strict';
const VERSION=1,MAX_LEVEL=30;

// ---------- Curba de nivel ----------
// XP cumulat pentru nivelul L: k·L·(L−1). Jucători k=25 (L2=50, L3=150, L5=500, L10=2.250, L20=9.500);
// club și manager k=60. Un titular dintr-o ligă mică strânge ~180–350 XP pe sezon: nivelul 5 după 2–3 sezoane,
// nivelul 10 după ~10. Progresul e des la început și rar, dar semnificativ, spre final.
const PLAYER_SCALE=25,CLUB_SCALE=60;
const xpFor=(L,k=PLAYER_SCALE)=>k*L*(L-1);
function levelOf(xp,k=PLAYER_SCALE){let L=1;while(L<MAX_LEVEL&&xp>=xpFor(L+1,k))L++;const from=xpFor(L,k),to=L<MAX_LEVEL?xpFor(L+1,k):from;
 return {level:L,xp,from,to,pct:to>from?Math.round(100*(xp-from)/(to-from)):100,max:L>=MAX_LEVEL};}

// XP de meci pentru jucător: 1 XP la 10 minute, 5 XP pe apariție, 15 XP pe gol.
const playerXp=(apps,goals,minutes)=>Math.floor(minutes/10)+apps*5+goals*15;

// ---------- Trăsături ----------
// Se deblochează la nivelurile 3, 6, 10 și 15. Prima urmează atributul dominant, următoarele o ordine
// stabilă derivată din ID-ul jucătorului. Faza RPG-01: identitate vizibilă, fără efect în simulare.
const TRAIT_LEVELS=[3,6,10,15];
const TRAITS={
 GK:[['reflexe','save','Reflexe','Reflexes','Salvări din unghiuri imposibile.','Saves from impossible angles.'],
     ['distributie','pass','Distribuție precisă','Accurate distribution','Pornește atacul din careu.','Starts attacks from the box.'],
     ['comandant','defend','Comandant de careu','Box commander','Organizează apărarea la faze fixe.','Organises the defence at set pieces.'],
     ['rezistent','stamina','Concentrare 90 de minute','Full-match focus','Nu cedează în final de meci.','Stays sharp until the final whistle.']],
 DEF:[['zid','defend','Zid','The Wall','Câștigă duelurile unu la unu.','Wins one-on-one duels.'],
     ['sprinter-def','pace','Recuperare rapidă','Recovery pace','Prinde din urmă atacanții rapizi.','Catches fast forwards.'],
     ['construieste','pass','Construcție din spate','Ball-playing defender','Pasează sigur sub presiune.','Passes safely under pressure.'],
     ['neobosit-def','stamina','Neobosit','Tireless','Aleargă la fel în minutul 90.','Runs the same in the 90th minute.']],
 MID:[['motor','stamina','Motorul echipei','Engine','Acoperă tot terenul.','Covers every blade of grass.'],
     ['playmaker','pass','Pasă de geniu','Playmaker','Vede culoare pe care alții nu le văd.','Sees passes others miss.'],
     ['recuperator','defend','Recuperator','Ball winner','Taie jocul adversarului.','Breaks up opposition play.'],
     ['sut-distanta','finish','Șut de la distanță','Long shot','Periculos din afara careului.','Dangerous from outside the box.']],
 FWD:[['finalizator','finish','Finalizator','Finisher','Transformă puținele ocazii.','Converts the few chances.'],
     ['sprinter','pace','Sprinter','Speedster','Pleacă primul pe contraatac.','First away on the counter.'],
     ['pivot','pass','Pivot','Target man','Ține mingea și pune colegii în joc.','Holds up play for team-mates.'],
     ['presing','stamina','Presing sus','High presser','Fură mingi în treimea adversă.','Wins the ball high up the pitch.']]
};
const LEGACY=['legenda','Legenda clubului','Club legend','Nivelul 15: numele lui rămâne în istoria clubului.','Level 15: his name stays in club history.'];
function hash(t){let h=2166136261;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function traitsOf(p,level,en){
 const pool=TRAITS[p.role]||TRAITS.MID;
 const best=[...pool].sort((a,b)=>(p[b[1]]??0)-(p[a[1]]??0)||a[0].localeCompare(b[0]))[0];
 const rest=pool.filter(t=>t!==best).sort((a,b)=>hash(p.id+a[0])-hash(p.id+b[0]));
 const order=[best,...rest.slice(0,2)];
 const out=[];
 TRAIT_LEVELS.forEach((L,i)=>{
  const t=i<3?order[i]:null;
  const unlocked=level>=L;
  if(t)out.push({id:t[0],name:en?t[3]:t[2],text:en?t[5]:t[4],level:L,unlocked});
  else out.push({id:LEGACY[0],name:en?LEGACY[2]:LEGACY[1],text:en?LEGACY[4]:LEGACY[3],level:L,unlocked});
 });
 return out;
}

// ---------- Manager ----------
const RANKS=[[1,'Antrenor de sat','Village coach'],[4,'Antrenor local','Local coach'],[8,'Antrenor regional','Regional coach'],
 [12,'Antrenor național','National coach'],[17,'Antrenor continental','Continental coach'],[23,'Legendă a fotbalului','Football legend']];
const rankOf=(L,en)=>{let r=RANKS[0];for(const x of RANKS)if(L>=x[0])r=x;return en?r[2]:r[1];};

// ---------- Adaptor peste cariera curentă ----------
// `C` este API-ul public din r23-career.js. Folosim doar funcții de citire.
function read(C,s){
 const season=C.seasonNumber(s);
 let rows=[];try{rows=C.seasonPlayers(s)||[];}catch{rows=[];}
 let players=[];try{players=C.user(s).players||[];}catch{players=[];}
 let sum=null;try{sum=C.summary(s);}catch{sum=null;}
 let fin=null;try{fin=C.finance(s);}catch{fin=null;}
 let prof=null;try{prof=C.managerProfile(s);}catch{prof=null;}
 return {season,rows,players,sum,fin,prof};
}

// ---------- Misiuni (regula de 3: exact trei pe sezon) ----------
// Alese determinist la primul pas al sezonului, din situația clubului. Nu se schimbă în timpul sezonului.
function planMissions(C,s,L){
 const r=read(C,s),sum=r.sum||{},clubs=sum.clubs||16,played=sum.played||0;
 const history=s.journey?.history||[],last=history.at(-1);
 const lastRank=Number.isSafeInteger(last?.rank)?last.rank:null;
 const promo=sum.promotionPlaces||0;
 // 1 · Sportiv: urcă două locuri față de sezonul trecut; primul sezon: jumătatea de sus.
 let target=lastRank?Math.max(1,lastRank-2):Math.ceil(clubs/2);
 if(promo&&lastRank&&lastRank<=promo+3)target=Math.min(target,promo);
 target=Math.max(1,Math.min(clubs,target));
 // 2 · Lot: minute pentru jucătorii de cel mult 21 de ani.
 const youth=900;
 // 3 · Club: alternează între goluri și disciplina salarială.
 const matches=Math.max(played,2*(clubs-1));
 const third=r.season%2===1?{id:'goals',target:Math.max(10,Math.round(matches*1.2))}:{id:'wages',target:0};
 return {season:r.season,list:[{id:'rank',target},{id:'youth',target:youth},third]};
}
function missionProgress(C,s,m){
 const r=read(C,s);
 if(m.id==='rank'){const rank=r.sum?.played?r.sum.rank:null;return {value:rank,done:rank!==null&&rank<=m.target,pct:rank===null?0:Math.max(0,Math.min(100,Math.round(100*(1-(rank-m.target)/Math.max(1,(r.sum.clubs||16)-m.target)))))};}
 if(m.id==='youth'){const byId=new Map(r.players.map(p=>[p.id,p]));const v=r.rows.filter(x=>(byId.get(x.id)?.age??x.age)<=21).reduce((n,x)=>n+(x.minutes||0),0);return {value:v,done:v>=m.target,pct:Math.min(100,Math.round(100*v/m.target))};}
 if(m.id==='goals'){const v=r.sum?.gf||0;return {value:v,done:v>=m.target,pct:Math.min(100,Math.round(100*v/m.target))};}
 if(m.id==='wages'){const a=(r.fin?.wageArrears||0)+(s.squad?.arrears||0);return {value:a,done:a===0,pct:a===0?100:0};}
 return {value:null,done:false,pct:0};
}
const MISSION_XP={rank:250,youth:200,goals:150,wages:150};
function missionText(m,en){
 if(m.id==='rank')return en?`Finish ${m.target}${m.target===1?'st':m.target===2?'nd':m.target===3?'rd':'th'} or higher`:`Termină pe locul ${m.target} sau mai sus`;
 if(m.id==='youth')return en?`Give ${m.target} minutes to players aged 21 or under`:`Oferă ${m.target} de minute jucătorilor de cel mult 21 de ani`;
 if(m.id==='goals')return en?`Score at least ${m.target} league goals`:`Marchează cel puțin ${m.target} goluri în campionat`;
 if(m.id==='wages')return en?'End the season with no wage arrears':'Încheie sezonul fără restanțe salariale';
 return m.id;
}

// ---------- Registrul din salvare ----------
// p: {id:[xpSezoaneÎncheiate, sezon, apariții, goluri, minute]}; club: XP din sezoanele încheiate;
// done: misiuni îndeplinite (total); seasons: ultimele 30 de bilanțuri.
function init(C,s){
 const L={v:VERSION,season:C.seasonNumber(s),p:{},club:0,done:0,seasons:[],missions:null};
 L.missions=planMissions(C,s,L);
 return L;
}
function clubSeasonXp(sum){if(!sum)return 0;const pts=(sum.points||0)*10;const promoted=sum.promotionPlaces&&sum.played&&sum.rank<=sum.promotionPlaces?500:0;const champion=sum.played&&sum.rank===1?300:0;return pts+promoted+champion;}
function closeSeason(C,before,L){
 const r=read(C,before),done=[];
 for(const m of L.missions?.list||[])if(missionProgress(C,before,m).done)done.push(m.id);
 const missionXp=done.reduce((n,id)=>n+(MISSION_XP[id]||0),0),base=clubSeasonXp(r.sum);
 L.club+=base+missionXp;L.done+=done.length;
 for(const [id,x] of Object.entries(L.p)){if(x[1]===L.season){x[0]+=playerXp(x[2],x[3],x[4]);x[2]=x[3]=x[4]=0;}}
 L.seasons.push({season:L.season,rank:r.sum?.rank??null,tier:r.sum?.tier??null,missions:done,xp:base+missionXp});
 if(L.seasons.length>30)L.seasons.splice(0,L.seasons.length-30);
}
// Chemat după fiecare comandă a carierei curente. Pur: primește starea dinainte și cea rezultată,
// întoarce starea rezultată cu registrul actualizat. Fără efect dacă marcajul lipsește.
function observe(C,before,after){
 if(!after||after.rpgVersion!==VERSION)return after;
 const L=after.rpg&&after.rpg.v===VERSION?JSON.parse(JSON.stringify(after.rpg)):init(C,after);
 const season=C.seasonNumber(after);
 if(season!==L.season){
  if(before&&before.rpgVersion===VERSION&&C.seasonNumber(before)===L.season)closeSeason(C,before,L);
  L.season=season;L.missions=planMissions(C,after,L);
 }
 if(!L.missions||L.missions.season!==season)L.missions=planMissions(C,after,L);
 const r=read(C,after),inSquad=new Set(r.players.map(p=>p.id));
 for(const x of r.rows){
  if(!inSquad.has(x.id))continue;
  let rec=L.p[x.id];
  if(!rec)rec=L.p[x.id]=[0,season,0,0,0];
  if(rec[1]!==season){rec[0]+=playerXp(rec[2],rec[3],rec[4]);rec[1]=season;rec[2]=rec[3]=rec[4]=0;}
  // Statisticile sezonului doar cresc; folosim maximul ca să nu pierdem XP la o corecție de afișare.
  rec[2]=Math.max(rec[2],x.apps||0);rec[3]=Math.max(rec[3],x.goals||0);rec[4]=Math.max(rec[4],x.minutes||0);
 }
 after.rpg=L;
 return after;
}

// ---------- Vedere pentru interfață ----------
function view(C,s,en=false){
 if(!s||s.rpgVersion!==VERSION||!s.rpg)return null;
 const L=s.rpg,r=read(C,s),season=C.seasonNumber(s);
 const players=r.players.map(p=>{
  const rec=L.p[p.id]||[0,season,0,0,0],live=rec[1]===season?playerXp(rec[2],rec[3],rec[4]):0;
  const lv=levelOf(rec[0]+live),startLv=levelOf(rec[0]).level;
  return {id:p.id,name:p.name,role:p.role,age:p.age,...lv,seasonXp:live,gained:lv.level-startLv,traits:traitsOf(p,lv.level,en)};
 }).sort((a,b)=>b.xp-a.xp||a.name.localeCompare(b.name));
 const clubLive=clubSeasonXp(r.sum),club={...levelOf(L.club+clubLive,CLUB_SCALE),seasonXp:clubLive};
 const t=r.prof?.totals||{w:0,d:0,l:0},cups=r.prof?.cups||{w:0},honours=r.prof?.honours?.length||0;
 const mgrXp=t.w*30+t.d*10+(cups.w||0)*40+honours*400+L.done*150;
 const mlv=levelOf(mgrXp,CLUB_SCALE),manager={...mlv,rank:rankOf(mlv.level,en),name:r.prof?.name||s.manager,honours};
 const missions=(L.missions?.list||[]).map(m=>({id:m.id,target:m.target,text:missionText(m,en),xp:MISSION_XP[m.id]||0,...missionProgress(C,s,m)}));
 return {season,manager,club,missions,players,history:L.seasons.slice().reverse(),done:L.done};
}
return Object.freeze({VERSION,MAX_LEVEL,xpFor,levelOf,playerXp,traitsOf,init,observe,view,missionText,TRAIT_LEVELS});
});
