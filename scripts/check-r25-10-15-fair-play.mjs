// Same 128 seeds and neutral teams as .14 side-balance; exact old reader as control.
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import M from '../js/r23-match.js';
const n=Number(process.argv[2]||128),zip=resolve(process.argv[3]||'/mnt/data/MF-Football-World-R25.10.14-Repo-Complet.zip'),tmp=mkdtempSync(join(tmpdir(),'mfw115-fair-'));
const plan={...M.defaults,...M.advancedDefaults};
function team(id){return {id,name:id,players:['GK','GK',...Array(5).fill('DEF'),...Array(6).fill('MID'),...Array(5).fill('FWD')].map((role,i)=>({id:`${id}:${i}`,name:`${id} ${i}`,role,age:25,pace:55,pass:55,defend:55,finish:55,save:55,stamina:65,energy:100,minutes:0,apps:0,goals:0}))};}
function seed(i){let x=(i+1)>>>0;x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);return (x^(x>>>16))>>>0||1;}
function game(E,i,managedId,assistantMode){const h=team('H'),a=team('A');return E.create(h,a,E.recommend(h.players,plan),E.recommend(a.players,plan),plan,plan,seed(i),{home:{blocked:[],restricted:[]},away:{blocked:[],restricted:[]}},2,{version:1,calibration:1,spatial:1,managedId,...(assistantMode?{assistantMode}:{})});}
const row=(managedId,mode)=>({managedId,mode,n,homeWins:0,draws:0,awayWins:0,homeGoals:0,awayGoals:0,homeSubs:0,awaySubs:0});
function add(r,m){const [h,a]=M.score(m);r.homeGoals+=h;r.awayGoals+=a;r.homeWins+=+(h>a);r.draws+=+(h===a);r.awayWins+=+(a>h);r.homeSubs+=m.home.subs;r.awaySubs+=m.away.subs;}
const neutral=({assistantMode,aiSides,...m})=>m;
try{execFileSync('unzip',['-q',zip,'js/r23-match.js','-d',tmp]);const Old=createRequire(import.meta.url)(join(tmp,'js/r23-match.js'));const rows=[row('H','manual'),row('A','manual'),row('__ai__','both-ai'),row('H','auto'),row('A','auto')];let unchanged=0,exact=0;
 for(let i=0;i<n;i++){
  const baseline=Old.advance(game(Old,i,'__ai__'),'full'),newBaseline=M.advance(game(M,i,'__ai__'),'full');assert.deepEqual(newBaseline,baseline);unchanged++;add(rows[2],baseline);
  for(const [j,id] of ['H','A'].entries()){
   const old=Old.advance(game(Old,i,id),'full'),manual=M.advance(game(M,i,id),'full');assert.deepEqual(manual,old);unchanged++;add(rows[j],manual);
   const auto=M.advance(game(M,i,id,'auto'),'full');M.validateBasic(auto);assert.deepEqual(neutral(auto),neutral(baseline));exact++;add(rows[3+j],auto);
  }
 }
 for(const r of rows)console.log(JSON.stringify(r));console.log(JSON.stringify({status:'PASS',seeds:n,archivedManualAndAIUnchanged:unchanged,automaticExactBothAI:exact,simulations:n*8,archive:zip.split('/').at(-1)}));
}finally{rmSync(tmp,{recursive:true,force:true});}
