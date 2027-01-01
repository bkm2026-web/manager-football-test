// Controlled synthetic kernel sample: identical attributes, matched mixed seeds.
// This measures directionality, not fitness to real-world league statistics.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
const require=createRequire(import.meta.url),root=resolve(process.argv[2]||'.'),M=require(root+'/js/r23-match.js');
const count=Number(process.argv[3]||512),calibration=Number(process.argv[4]||0);
assert.ok(Number.isInteger(count)&&count>0&&[0,1].includes(calibration));
function seed(i){let x=(i+1)>>>0;x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);return (x^(x>>>16))>>>0||1;}
const team=(id,skill=55,energy=100)=>({id,name:id,players:['GK','GK',...Array(5).fill('DEF'),...Array(6).fill('MID'),...Array(5).fill('FWD')].map((role,i)=>({id:`${id}:${i}`,name:`${id} ${i}`,role,age:25,pace:skill,pass:skill,defend:skill,finish:skill,save:skill,stamina:65,energy,minutes:0,apps:0,goals:0}))});
function sample(label,over={}){const totals={matches:0,homeWins:0,draws:0,awayWins:0,homeGoals:0,awayGoals:0,homeAttacks:0,awayAttacks:0,homeShots:0,awayShots:0,homeOpenShots:0,awayOpenShots:0,homeXg:0,awayXg:0,homeOpenXg:0,awayOpenXg:0,homePasses:0,homeCompleted:0,awayPasses:0,awayCompleted:0,reds:0,injuries:0};
 for(let i=0;i<count;i++){
  const h=team('H',over.homeSkill??55,over.homeEnergy??100),a=team('A',over.awaySkill??55,over.awayEnergy??100),hp={...M.defaults,...M.advancedDefaults,...over.homePlan},ap={...M.defaults,...M.advancedDefaults,...over.awayPlan};
  let m=M.create(h,a,M.recommend(h.players,hp),M.recommend(a.players,ap),hp,ap,seed(i),{home:{blocked:[],restricted:[]},away:{blocked:[],restricted:[]}},2,{version:1,managedId:'H',...(calibration?{calibration}: {})});
  m=M.playHalf(m);if(!over.half)m=M.playHalf(m);M.validateBasic(m);
  const st=M.stats(m);totals.matches++;totals.homeWins+=Number(st.home.goals>st.away.goals);totals.draws+=Number(st.home.goals===st.away.goals);totals.awayWins+=Number(st.home.goals<st.away.goals);totals.reds+=st.home.red+st.away.red;totals.injuries+=st.home.injuries+st.away.injuries;
  for(const k of ['home','away']){const a=st[k],open=m.events.filter(e=>e.side===k&&e.type==='shot'&&e.attack);for(const [field,v] of [['Goals',a.goals],['Attacks',a.attacks],['Shots',a.shots],['Xg',a.xg],['OpenShots',open.length],['OpenXg',open.reduce((n,e)=>n+e.xg,0)],['Passes',a.passes],['Completed',a.completed]])totals[k+field]+=v;}
 }
 const r={label,calibration,...totals,goalsPerMatch:(totals.homeGoals+totals.awayGoals)/count,shotsPerMatch:(totals.homeShots+totals.awayShots)/count,homeOpenXgPerAttack:totals.homeOpenXg/totals.homeAttacks,homeOpenShotRate:totals.homeOpenShots/totals.homeAttacks,homeOpenXgPerShot:totals.homeOpenXg/totals.homeOpenShots,awayOpenXgPerAttack:totals.awayOpenXg/totals.awayAttacks,homePassRate:totals.homeCompleted/totals.homePasses};console.log(JSON.stringify(r));return r;
}
sample('equal');sample('strong-home',{homeSkill:70,awaySkill:40});sample('weak-home',{homeSkill:40,awaySkill:70});sample('tired-home',{homeEnergy:55});
// First half prevents AI score response from contaminating the formation comparison.
sample('defence-3',{half:true,awayPlan:{formation:'3-5-2'}});sample('defence-4',{half:true,awayPlan:{formation:'4-4-2'}});sample('defence-5',{half:true,awayPlan:{formation:'5-3-2'}});sample('press-high',{half:true,homePlan:{build:'short'},awayPlan:{press:'high'}});sample('press-low',{half:true,homePlan:{build:'short'},awayPlan:{press:'low'}});
