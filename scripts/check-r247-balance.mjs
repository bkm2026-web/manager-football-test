// Controlled synthetic formation experiment, Basic incidents enabled. No real-world calibration claim.
import {writeFileSync} from 'node:fs';
import M from '../js/r23-match.js';
import C from '../js/r23-career.js';
const out=process.argv[2], n=Number(process.argv[3]||80), shapes=Object.keys(M.formations);
const roles=C.user(C.create({country:'AND',seed:42,manager:'QA',name:'FC Formation Lab',color:'#15803d',clubBasic:true})).players.map(p=>p.role);
const squad=id=>({id,name:id,players:roles.map((role,i)=>({id:id+':'+i,name:id+' '+i,role,age:25,pace:60,pass:60,defend:60,finish:60,save:60,stamina:60,energy:100,minutes:0,apps:0,goals:0}))});
const h=squad('H'),a=squad('A'),outcomes={};
for(const shape of shapes){const p={...M.defaults,formation:shape};outcomes[shape]={};for(const opp of shapes){const q={...M.defaults,formation:opp};const row={matches:0,points:0,goals:0,against:0,shots:0,againstShots:0,w:0,d:0,l:0};for(let seed=1;seed<=n;seed++){
 const rng=Math.imul(seed,0x9e3779b1)>>>0||1;const m=M.playHalf(M.playHalf(M.create(h,a,M.recommend(h.players,shape),M.recommend(a.players,opp),p,q,rng,{home:{blocked:[],restricted:[]},away:{blocked:[],restricted:[]}})));const s=M.stats(m);row.matches++;row.points+=s.home.goals>s.away.goals?3:s.home.goals===s.away.goals?1:0;row.goals+=s.home.goals;row.against+=s.away.goals;row.shots+=s.home.shots;row.againstShots+=s.away.shots;row[s.home.goals>s.away.goals?'w':s.home.goals<s.away.goals?'l':'d']++;
 }outcomes[shape][opp]=row;}}
const summary=Object.fromEntries(shapes.map(f=>{const rows=Object.values(outcomes[f]),sum=k=>rows.reduce((n,r)=>n+r[k],0),matches=sum('matches');return [f,{matches,pointsPerMatch:sum('points')/matches,goalsPerMatch:sum('goals')/matches,againstPerMatch:sum('against')/matches,shotsPerMatch:sum('shots')/matches}]}));
writeFileSync(out,JSON.stringify({seedCount:n,totalMatches:shapes.length**2*n,scope:'Equal artificial squads, every home and away formation, balanced plans, paired seeds, Basic match incidents, no real data',summary,outcomes},null,2)+'\n');console.log(summary);
