// Focused reproduction, UI fixtures and optional A/B performance probe; no historical tests.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
const require=createRequire(import.meta.url),C=require('../js/r23-career.js'),M=require('../js/r23-match.js'),S=require('../js/r23-slots.js'),Z=require('../js/r24-save-codec.js'),L=require('../js/r24-local-session.js');
const [baseDir,longPath,fixturePath,output]=process.argv.slice(2);assert.ok(output);
const make=(country='AND',seed=42)=>C.create({country,seed,manager:'QA',name:'FC Precision',color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1});
const go=(s,type,args={})=>C.command(s,{type,...args});
const own=s=>C.user(s).players,avg=ps=>ps.reduce((a,p)=>a+p.energy,0)/ps.length;
let s=make(),commands=0;
function act(type,args={}){s=go(s,type,args);commands++;}
// Controlled registration fixture from audit, valid state with one restricted reserve goalkeeper.
const o=C.market(s).offers.find(o=>!o.clubId&&o.player.role==='GK');act('market-free',{mode:'expand',id:o.player.id,quote:o.quote,years:3});const ids=own(s).filter(p=>p.id!==o.player.id).map(p=>p.id);act('registration-set',{competition:'league',ids});const active=own(s).find(p=>p.role==='GK'&&s.lineup.includes(p.id)),blocked=own(s).find(p=>p.role==='GK'&&ids.includes(p.id)&&p.id!==active.id);s.basic.availability[blocked.id]={until:0,league:1,national:0,international:0};C.validate(s);const transfer={raw:C.pack(s),out:active.id,extra:o.player.id,blocked:blocked.id};
// Reproduce a financial shortfall through actual commands; controlled absences on distinct positions.
s=make('CAN',2026);act('renew-expiring');for(;;){const v=C.market(s),o=v.offers.filter(o=>o.clubId&&o.canBuy&&o.cost<=v.budget).sort((a,b)=>b.cost-a.cost)[0];if(!v.open||!v.canExpand||!o)break;act('market-buy',{mode:'expand',id:o.player.id,quote:o.quote,years:3});}for(;;){const o=C.clubBasic(s).investments.filter(x=>x.affordable).sort((a,b)=>b.cost-a.cost)[0];if(!o)break;act('club-invest',{target:o.target});}
while(s.phase!=='complete'&&!(s.phase==='ready'&&s.squad.arrears>0)){if(s.phase==='ready')act(C.fixture(s)?'start':'bye');else if(['live','half'].includes(s.phase))act('finish',{plan:s.match[C.userSide(s)].plan});else act('next');}
if(s.phase==='complete'&&!s.squad.arrears){while(C.worldView(s).next.length){act('cup-open',{kind:C.worldView(s).next[0]});while(s.world.current.status!=='complete'){const c=s.world.current;act(c.status==='ready'?'cup-kickoff':c.status==='live'?'cup-advance':'cup-next',{mode:'period'});}}act('season');}
console.log('financial fixture',s.phase,s.finance.balance,s.squad.arrears,C.calendarClock(s));assert.ok(s.squad.arrears>0);const healthy=new Set(own(s).filter(p=>!C.availability(s,p.id).eligible).map(p=>p.role));for(const role of ['GK','DEF','MID','FWD']){if(healthy.has(role))continue;const p=own(s).find(p=>p.role===role&&!s.lineup.includes(p.id));if(!p)continue;s.basic.availability[p.id]={until:C.calendarClock(s).day+7,league:0,national:0,international:0};healthy.add(role);}
C.validate(s);const adapter={getItem:()=>null},l=L.forSlot(adapter,1),b=l.view(s,'briefing');assert.equal(b.messages[0].kind,'wage-arrears');assert.ok(b.messages.filter(m=>m.kind==='availability').length>=3);const warning={raw:C.pack(s),arrears:s.squad.arrears,messages:b.messages};
writeFileSync(fixturePath,JSON.stringify({transfer,warning,commands}));
// Performance: same actual checkpoint, alternate order and verify identical summaries and message contents.
const old=createRequire(resolve(baseDir,'package.json')),OC=old('./js/r23-career.js'),OS=old('./js/r23-slots.js'),OL=old('./js/r24-local-session.js');
const raw=readFileSync(longPath,'utf8'),long=C.unpack(raw),compact=Z.compress(raw),mem=new Map(S.ids.map(i=>[S.key(i),compact])),a={getItem:k=>mem.get(k)??null};
const project=x=>({name:C.user(x).name,manager:x.manager,country:x.country,tier:x.tier,season:C.seasonNumber(x),rev:x.rev}),oldProject=x=>({name:OC.user(x).name,manager:x.manager,country:x.country,tier:x.tier,season:OC.seasonNumber(x),rev:x.rev});
const base=()=>OS.list(a).map(i=>({id:i.id,status:i.status,summary:i.state?oldProject(i.state):null})),next=()=>S.summaryList(a,'ro',project);assert.deepEqual(next(),base());
// Compare the same already parsed state, not decoding time.
const oldState=OC.unpack(raw),oldSession=OL.forSlot(a,1),newSession=L.forSlot(a,1),ob=()=>oldSession.view(oldState,'briefing'),nb=()=>newSession.view(long,'briefing');
const p=ob(),q=nb(),sort=x=>x.messages.slice().sort((a,b)=>a.id.localeCompare(b.id));assert.deepEqual(sort(p),sort(q));assert.deepEqual(p.training,q.training);
function timedPair(f,g,n=12){for(let i=0;i<5;i++){f();g();}const samples=[[],[]];for(let i=0;i<7;i++)for(const k of i%2?[1,0]:[0,1]){global.gc?.();const start=performance.now(),fn=k?g:f;for(let j=0;j<n;j++)fn();samples[k].push((performance.now()-start)/n);}const med=x=>x.slice().sort((a,b)=>a-b)[3];return {baseMs:med(samples[0]),candidateMs:med(samples[1]),samplesBase:samples[0],samplesCandidate:samples[1],iterationsPerSample:n};}
const report={node:process.version,scope:'Natural five-season checkpoint, same process and storage in memory; seven alternating median samples, no browser/mobile latency claim',seasons:long.journey.season-1,bytes:Buffer.byteLength(raw),compactBytes:Buffer.byteLength(compact),warning:{commands,arrears:warning.arrears,availabilityCount:warning.messages.filter(m=>m.kind==='availability').length,first:warning.messages[0].kind},menuWarm:timedPair(base,next,8),briefing:timedPair(ob,nb,16)};
// Sports evaluation only. Reuse an actual cup-ready state by running one natural season with the current engine.
s=make();let sportCommands=0;function sport(type,args={}){s=go(s,type,args);sportCommands++;}while(s.phase!=='complete'){if(s.phase==='ready')sport(C.fixture(s)?'start':'bye');else if(s.phase==='half')sport('finish',{plan:s.match[C.userSide(s)].plan});else sport('next');}
const leagueEnergy=avg(own(s)),leagueMin=Math.min(...own(s).map(p=>p.energy));sport('cup-open',{kind:'national'});const c=s.world.current,cp=c.teams.find(t=>t.id===C.USER).players;report.cupEnergy={commands:sportCommands,leagueMean:leagueEnergy,leagueMin,cupMean:avg(cp),cupMin:Math.min(...cp.map(p=>p.energy)),illustrativeCarryMean:avg(own(s).map(p=>({...p,energy:Math.min(100,p.energy+5)}))),note:'5 energy is an illustrative sensitivity probe, not calibrated; league has already applied +17 recovery. Existing cups use separate snapshots and reset energy per competition.'};
// Prototype AI rotation in isolated match copies. No runtime rule or save changes.
assert.ok(C.cupFixture(s));sport('cup-kickoff');let seedMatch=s.world.current.match;const ai=seedMatch.home.id===C.USER?'away':'home';const rotation=[];
const points=m=>{const [h,a]=M.score(m),x=ai==='home'?h:a,y=ai==='home'?a:h;return x>y?3:x===y?1:0;};
for(const [threshold,tired] of [[70,false],[80,false],[70,true]]){const stats={tiredStart:tired,trials:40,rotations:0,matchesWithRotation:0,goalsBase:0,goalsTrial:0,pointsBase:0,pointsTrial:0,threshold,minutes:[60,75]};
for(let i=0;i<stats.trials;i++){
 let baseline=M.clone(seedMatch),trial=M.clone(seedMatch);baseline.rng=trial.rng=(12345+i*2654435761)>>>0||1;if(tired){for(const game of [baseline,trial])for(const p of M.on(game[ai]))if(p.role!=='GK')p.energy=Math.min(p.energy,65);}let rotated=0;
 while(M.minute(baseline)<90){if([60,75].includes(M.minute(trial))){const side=trial[ai],candidates=M.on(side).filter(p=>p.role!=='GK'&&p.energy<stats.threshold).sort((a,b)=>a.energy-b.energy||a.id.localeCompare(b.id));for(const p of candidates){const bench=side.players.filter(q=>q.role===p.role&&!side.used.includes(q.id)&&!side.blocked.includes(q.id)&&q.energy>=p.energy+15).sort((a,b)=>M.quality(b)*b.energy-M.quality(a)*a.energy||a.id.localeCompare(b.id));if(side.subs>=4||!bench.length)continue;trial=M.coach(trial,ai,side.plan,[{slot:side.xi.indexOf(p.id),in:bench[0].id}]);rotated++;break;}}
 baseline=M.advance(baseline);trial=M.advance(trial);}
 M.validateBasic(baseline);M.validateBasic(trial);stats.rotations+=rotated;if(rotated)stats.matchesWithRotation++;stats.goalsBase+=M.score(baseline)[ai==='home'?0:1];stats.goalsTrial+=M.score(trial)[ai==='home'?0:1];stats.pointsBase+=points(baseline);stats.pointsTrial+=points(trial);
}
rotation.push(stats);}
report.aiRotation={thresholds:rotation,note:'Controlled continuations from minute 15, one cup roster pair, seeds varied; tiredStart is a deliberately controlled 65-energy cap for AI outfield starters at minute 15, not a naturally generated fixture. No inference about overall balance. Prototype uses ordinary legal coach action, not enabled in runtime.'};
writeFileSync(output,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({menu:report.menuWarm,briefing:report.briefing,warning:report.warning,cup:report.cupEnergy,rotation:report.aiRotation},null,2));
