// BAL-17. Snapshot of locally trained U20s. Never change a player, career or its RNG.
(function(root){
'use strict';
const M=typeof module!=='undefined'&&module.exports?require('./r23-match.js'):root.MFR23Match;
const places={GK:2,DEF:6,MID:6,FWD:4};
const attributes=['pace','pass','defend','finish','save','stamina'];
const user='r23:club';
const compare=(a,b)=>b.ovr-a.ovr||(a.id<b.id?-1:a.id>b.id?1:0);

function selection(s){
 const youth=s.academyEvolution,academy=s.academy;
 if(!youth?.ai||!academy?.players)return null;
 const teams=[...s.teams,...(s.journey?.inactive??[])];
 const names=new Map(teams.map(t=>[t.id,t.name])),pool=new Map();
 function add(p,club,senior){
  if(!p||p.age<17||p.age>=20||!Object.hasOwn(places,p.role)||pool.has(p.id))return;
  pool.set(p.id,{id:p.id,name:p.name,age:p.age,role:p.role,club,school:names.get(club)??club,
   ovr:M.quality(p),senior,skills:attributes.map(k=>p[k])});
 }
 for(const v of academy.players)add(v.player,user,false);
 for(const [club,a] of Object.entries(youth.ai))for(const v of a.players)add(v.player,club,false);
 // Follow graduates by academy of origin, including after a domestic transfer.
 const origin=new Map((youth.graduates??[]).map(g=>[g.id,g.club]));
 for(const v of academy.promotions??[])origin.set(v.id,user);
 for(const team of teams)for(const p of team.players)if(origin.has(p.id))add(p,origin.get(p.id),true);
 const called=[],own=[],cut={},xi=[],bench=[];
 for(const [role,count] of Object.entries(places)){
  const ranked=[...pool.values()].filter(p=>p.role===role).sort(compare);
  if(ranked.length<count)return null;
  const starters=M.roles.filter(r=>r===role).length;
  cut[role]=ranked[count-1].ovr;
  ranked.forEach((p,i)=>{
   p.rank=i+1;p.called=i<count;p.starter=i<starters;
   if(p.called){called.push(p);(p.starter?xi:bench).push(p);}
   if(p.club===user)own.push(p);
  });
 }
 own.sort((a,b)=>Number(b.called)-Number(a.called)||a.rank-b.rank||compare(a,b));
 return {country:s.country,total:pool.size,cut,own,called,xi,roster:[...xi,...bench].map(p=>p.skills)};
}

function generations(s){
 return (s.academyEvolution?.history??[]).map(h=>{
  const players=h.players??[];
  const promoted=(s.academy?.promotions??[]).filter(p=>p.season===h.season);
  return {season:h.season,count:players.length,promoted:promoted.length,
   gains:players.reduce((n,p)=>n+p.gains,0),
   best:players.slice().sort((a,b)=>b.gains-a.gains||compare(a,b))[0]};
 }).reverse();
}

// Only the six attributes cross the boundary into the neutral friendly.
// Both teams have full energy, identical tactics and the same match policy.
const positions=[...M.roles,'GK','DEF','DEF','MID','MID','MID','FWD'];
function friendly(a,b,seed){
 function team({country,roster}){
  if(roster.length!==positions.length)throw Error('U20 roster');
  const players=roster.map((skills,i)=>({id:country+'-'+i,name:country+' '+(i+1),role:positions[i],
   ...Object.fromEntries(attributes.map((k,j)=>[k,skills[j]])),energy:100,minutes:0,goals:0,apps:0}));
  return {id:country,name:country,players,xi:players.slice(0,11).map(p=>p.id)};
 }
 const home=team(a),away=team(b),plan={...M.defaults,...M.advancedDefaults};
 const limits={home:{blocked:[],restricted:[]},away:{blocked:[],restricted:[]}};
 const policy={version:1,managedId:'u20:auto',calibration:1,spatial:1,realism:1,unified:1,venue:'neutral'};
 const match=M.advance(M.create(home,away,home.xi,away.xi,plan,plan,seed,limits,2,policy),'full');
 const [gf,ga]=M.score(match);
 return {gf,ga,minutes:match.home.players.map(p=>p.minutes)};
}
const api=Object.freeze({selection,generations,friendly,places:Object.freeze(places)});
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else root.MFWAcademySelection=api;
})(globalThis);
