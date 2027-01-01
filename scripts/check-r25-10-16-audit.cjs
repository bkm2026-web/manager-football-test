/* R25.10.16 paired 10k audit. Run: node scripts/check-r25-10-16-audit.cjs /path/to/repo output-directory [workers] */
'use strict';
const {Worker,isMainThread,workerData,parentPort}=require('node:worker_threads');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const cohorts=[['equal',1000],['gap5',1000],['gap10',1000],['gap20',1000],['tactics',2000],['fatigue',1000],['AND',1500],['ROU',1500]];
function mix(x){x>>>=0;x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);return (x^(x>>>16))>>>0||1;}
if(isMainThread){
 const root=path.resolve(process.argv[2]||'.'),out=path.resolve(process.argv[3]||'.'),n=+(process.argv[4]||4);fs.mkdirSync(out,{recursive:true});
 const pilot=process.env.MFW_PILOT==='1',holdout=process.env.MFW_HOLDOUT==='1',legacy=process.env.MFW_LEGACY==='1',venue=process.env.MFW_NEUTRAL==='1'?'neutral':'league';const jobs=[];let offset=0;for(const [cohort,count] of cohorts){for(let i=0;i<(pilot||holdout?count/5:count);i++)jobs.push({cohort,i,seed:mix((holdout?760000:160000)+offset+i)});offset+=count;}
 const t=Date.now(),rows=[];let done=0,validated=0;const hashes=Object.fromEntries(['r23-match.js','r23-career.js'].map(x=>[x,crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'js',x))).digest('hex')]));
 const chunks=Array.from({length:n},()=>[]);jobs.forEach((v,i)=>chunks[i%n].push(v));
 Promise.all(chunks.map((chunk,i)=>new Promise((resolve,reject)=>{const w=new Worker(__filename,{workerData:{root,jobs:chunk,id:i,venue,holdout,legacy}});w.on('message',m=>{if(m.rows){rows.push(...m.rows);validated+=m.validated;resolve();}else{done+=m.done;console.log(JSON.stringify({done,total:jobs.length,seconds:((Date.now()-t)/1000).toFixed(1)}));}});w.on('error',reject);w.on('exit',code=>{if(code!==0)reject(Error('worker '+i+' '+code));});}))).then(()=>{assert.equal(rows.length,pilot||holdout?2000:10000);assert.equal(new Set(rows.map(r=>r.seed)).size,rows.length);rows.sort((a,b)=>cohorts.findIndex(x=>x[0]===a.cohort)-cohorts.findIndex(x=>x[0]===b.cohort)||a.index-b.index);const cols=Object.keys(rows[0]),csv=v=>v==null?'':typeof v==='string'?'"'+v.replace(/"/g,'""')+'"':String(v);fs.writeFileSync(path.join(out,'matches.csv'),cols.join(',')+'\n'+rows.map(r=>cols.map(c=>csv(r[c])).join(',')).join('\n')+'\n');fs.writeFileSync(path.join(out,'run.json'),JSON.stringify({version:legacy?'R25.10.15/diagnostic':'R25.10.16',count:rows.length,validated,cohorts:cohorts.map(([k,n])=>[k,pilot||holdout?n/5:n]),uniqueSeeds:true,hashes,seconds:(Date.now()-t)/1000,rosterSeeds:holdout?[83,119,331,619,997]:[42,73,101,271,509],mode:'auto',venue:legacy?'legacy':venue,pilot,holdout,legacy,workers:n},null,2));console.log('PASS '+rows.length+' matches '+validated+' deterministic replay validations');}).catch(e=>{console.error(e);process.exit(1);});
}else{
 const {root,jobs,venue,holdout,legacy}=workerData,M=require(path.join(root,'js/r23-match.js')),C=require(path.join(root,'js/r23-career.js'));
 const base={...M.defaults,...M.advancedDefaults};
 const profiles=[['4-3-3','short','high','high','attacking','wide','quick'],['4-4-2','mixed','balanced','mid','balanced','balanced','balanced'],['4-5-1','direct','low','low','defensive','narrow','slow'],['3-5-2','short','balanced','mid','balanced','narrow','balanced'],['5-3-2','direct','balanced','low','defensive','wide','slow']].map(([formation,build,press,line,mentality,width,tempo])=>({...base,formation,build,press,line,mentality,width,tempo}));
 function team(id,skill,energy){return {id,name:id,players:['GK','GK',...Array(5).fill('DEF'),...Array(6).fill('MID'),...Array(5).fill('FWD')].map((role,i)=>({id:`${id}:${i}`,name:`${id} ${i}`,role,age:25,pace:skill,pass:skill,defend:skill,finish:skill,save:skill,stamina:65,energy,minutes:0,apps:0,goals:0}))};}
 const pools={};
 function opening(country,seed){let key=country+':'+seed;if(pools[key])return pools[key];const s=C.create({country,seed,manager:'QA',name:'MFW Audit',color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1,advancedDefaults:true});const ts=[...s.teams,...s.journey.inactive].filter(t=>t.id!==C.USER);const tiers={};for(const t of ts){const tier=+t.id.split(':')[1];if(!tiers[tier])tiers[tier]=[];tiers[tier].push(t);}return pools[key]=tiers;}
 // Mirror career's pre-match XI selection for fully available opening-day squads.
 function initial(t){const ps=t.players,basePlan=C.aiPlan(t);let hash=2166136261;for(const c of t.id)hash=Math.imul(hash^c.charCodeAt(0),16777619)>>>0;const shapes=Object.keys(M.formations),preferred=shapes[hash%shapes.length];let best=null;for(const formation of shapes){let xi;try{xi=M.recommend(ps,formation);}catch(e){if(e.message==='lineup')continue;throw e;}const starters=xi.map(id=>ps.find(p=>p.id===id));const rating=starters.reduce((sum,p)=>sum+M.quality(p)*(.65+.35*p.energy/100),0)/11+(formation===preferred?1.1:0);if(!best||rating>best.rating)best={formation,xi,starters,rating};}assert.ok(best);const avg=(ps,k)=>ps.reduce((s,p)=>s+p[k],0)/ps.length;const mids=best.starters.filter(p=>p.role==='MID'),fwds=best.starters.filter(p=>p.role==='FWD'),defs=best.starters.filter(p=>p.role==='DEF');const energy=avg(best.starters,'energy'),stamina=avg(best.starters,'stamina'),passing=avg(mids,'pass'),pace=avg(fwds,'pace');return {xi:best.xi,plan:{...M.advancedDefaults,formation:best.formation,build:passing>=pace+7?'short':pace>=passing+7?'direct':basePlan.build,press:energy<78?'low':basePlan.press==='high'&&(energy<87||stamina<58)?'balanced':basePlan.press,line:basePlan.line==='high'&&(avg(defs,'pace')<48||energy<80)?'mid':basePlan.line}};}
 const rows=[];let validated=0;
 for(const {cohort,i,seed} of jobs){
  let h=team('H',55,100),a=team('A',55,100),hp={...base},ap={...base},hx,ax,country='',tier='',rosterSeed='';
  const managedHome=cohort==='tactics'?Math.floor(i/20)%2===0:i%4<2;
  if(cohort.startsWith('gap')){const gap=+cohort.slice(3);if(i%2===0)h=team('H',55+gap,100);else a=team('A',55+gap,100);}
  if(cohort==='fatigue'){if(i%2===0)h=team('H',55,65);else a=team('A',55,65);}
  if(cohort==='tactics'){
   const pairs=profiles.flatMap((p,j)=>profiles.map((q,k)=>[j,k]).filter(([j,k])=>j!==k));const [j,k]=pairs[i%20];hp={...profiles[j]};ap={...profiles[k]};
  }
  if(cohort==='AND'||cohort==='ROU'){
   country=cohort;rosterSeed=(holdout?[83,119,331,619,997]:[42,73,101,271,509])[Math.floor(i/2)%5];const pools=opening(country,rosterSeed),keys=Object.keys(pools).sort();tier=+keys[Math.floor(i/10)%keys.length];const ts=pools[tier];const x=mix(300000+i)%ts.length,y=(x+1+mix(900000+i)%(ts.length-1))%ts.length;h=ts[x];a=ts[y];const hs=initial(h),as=initial(a);hp=hs.plan;ap=as.plan;hx=hs.xi;ax=as.xi;
  }
  hx??=M.recommend(h.players,hp);ax??=M.recommend(a.players,ap);
  const managed=managedHome?'home':'away';
  const m=M.create(h,a,hx,ax,hp,ap,seed,{home:{blocked:[],restricted:[]},away:{blocked:[],restricted:[]}},2,{version:1,calibration:1,spatial:1,managedId:managedHome?h.id:a.id,assistantMode:'auto',...(legacy?{}:{realism:1,venue})});
  const avg=(t,xi,f)=>xi.reduce((n,id)=>n+f(t.players.find(p=>p.id===id)),0)/11;
  const r={cohort,index:i,seed,country,tier,rosterSeed,home:h.id,away:a.id,managed,homeSkill:+avg(h,hx,M.quality).toFixed(3),awaySkill:+avg(a,ax,M.quality).toFixed(3),homeEnergy:+avg(h,hx,p=>p.energy).toFixed(3),awayEnergy:+avg(a,ax,p=>p.energy).toFixed(3)};
  for(const [side,p] of [['home',m.home.plan],['away',m.away.plan]])for(const key of ['formation','build','press','line','mentality','width','tempo'])r[side+key[0].toUpperCase()+key.slice(1)]=p[key]??'4-3-3';
  const final=M.advance(m,'full'),[hg,ag]=M.score(final),s=M.stats(final);assert.equal(M.minute(final),90);assert.equal(hg,s.home.goals);assert.equal(ag,s.away.goals);assert.ok(final.home.subs<=5&&final.away.subs<=5);
  M.validateBasic(final);validated++;
  const goals=final.events.filter(e=>e.type==='shot'&&e.outcome==='goal'),count=(side,type)=>final.events.filter(e=>e.side===side&&e.type===type).length;
  Object.assign(r,{hg,ag,hshots:s.home.shots,ashots:s.away.shots,hxg:s.home.xg,axg:s.away.xg,hsubs:final.home.subs,asubs:final.away.subs,hred:s.home.red,ared:s.away.red,hinj:s.home.injuries,ainj:s.away.injuries,htg:goals.filter(e=>e.side==='home'&&e.minute<=45).length,atg:goals.filter(e=>e.side==='away'&&e.minute<=45).length,first:goals[0]?.side||'',hTactics:count('home','tactic'),aTactics:count('away','tactic'),hReforms:count('home','reform'),aReforms:count('away','reform'),homePoss:s.home.possession,hOnTarget:s.home.onTarget,aOnTarget:s.away.onTarget});rows.push(r);
  if(rows.length%100===0)parentPort.postMessage({done:100});
 }
 if(rows.length%100)parentPort.postMessage({done:rows.length%100});parentPort.postMessage({rows,validated});
}
