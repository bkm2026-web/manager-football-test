// R25.10.20 QA ONLY. Runtime is not modified; all variants are separate modules.
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),assert=require('node:assert/strict');
const previous=require('./organization-r25-10-19.cjs');
const variants=['baseline','connected','pressing','transitions','goalkeeper','team','team-gk','goalkeeper-refined','team-gk-refined'];
function replaceOnce(s,a,b){assert.equal(s.split(a).length,2,'patch anchor: '+a.slice(0,100));return s.replace(a,b);}
function sourceFor(source,variant){
 assert.ok(variants.includes(variant));if(variant==='baseline')return source;
 let s=previous.sourceFor(source,'connected');if(variant==='connected')return s;
 const press=['pressing','team','team-gk','team-gk-refined'].includes(variant),transition=['transitions','team','team-gk','team-gk-refined'].includes(variant),gk=['goalkeeper','team-gk','goalkeeper-refined','team-gk-refined'].includes(variant);
 if(press){
  // Compact longitudinally: the back line pushes when the ball is far away;
  // the front line retreats when defending. Keep duty and tactical line effects.
  s=replaceOnce(s,"const x=r==='GK'?base+shift*.16:base+shift+depth+ment+(possessing?22:-20)+dutyShift+stagger+link+run;",`const squeeze=!possessing?(r==='DEF'?30+clamp((progress(k,ball[0])-350)*.07,-20,35):r==='FWD'?-42:0):0;
  const x=r==='GK'?base+shift*.16:base+shift+depth+ment+(possessing?22:-20)+dutyShift+stagger+link+run+squeeze;`);
  // One primary presser and a goal-side screening player, not two chasers.
  s=replaceOnce(s,"for(let i=0;i<Math.min(2,candidates.length);i++){const q=candidates[i],d=distance(q.at,ball),step=Math.min(i?35:q.role==='DEF'?65:95,d*(i?.15:p.press==='high'?.44:p.press==='low'?.19:.31));if(d>0)q.at=point(q.at[0]+(ball[0]-q.at[0])*step/d,q.at[1]+(ball[1]-q.at[1])*step/d);}",`if(candidates.length){const q=candidates[0],d=distance(q.at,ball),step=Math.min(q.role==='DEF'?56:92,d*(p.press==='high'?.46:p.press==='low'?.18:.30));if(d>0)q.at=point(q.at[0]+(ball[0]-q.at[0])*step/d,q.at[1]+(ball[1]-q.at[1])*step/d);}
  if(candidates.length>1){const screen=toWorld(k,progress(k,ball[0])-100,ball[1]+(ball[1]<300?52:-52));const cover=candidates.slice(1).filter(q=>q.role!=='DEF'||progress(k,q.at[0])>=progress(k,ball[0])-145);const q=(cover.length?cover:candidates.slice(1)).sort((a,b)=>distance(a.at,screen)-distance(b.at,screen)||a.slot-b.slot)[0];const d=distance(q.at,screen),step=Math.min(48,d*.26);if(d>0)q.at=point(q.at[0]+(screen[0]-q.at[0])*step/d,q.at[1]+(screen[1]-q.at[1])*step/d);}`);
 }
 if(transition){
  // A turnover in the previous minute starts a two-action transition window.
  // Derive it from the journal, including replay; no extra mutable RNG/state.
  s=replaceOnce(s,'function spatialPositions(s,k,ball,owner,possessing){',`function turnoverTransition(previous,side,t){return t!==46&&!!previous&&previous.minute===t-1&&previous.side!==side&&previous.pitch?.end==='interception';}
function spatialPositions(s,k,ball,owner,possessing,transition=false){`);
  const anchor=press?'const x=r===\'GK\'?base+shift*.16:base+shift+depth+ment+(possessing?22:-20)+dutyShift+stagger+link+run+squeeze;':'const x=r===\'GK\'?base+shift*.16:base+shift+depth+ment+(possessing?22:-20)+dutyShift+stagger+link+run;';
  s=replaceOnce(s,anchor,`const burst=transition?(possessing?(r==='FWD'?18:r==='MID'?22:0):(r==='MID'?-24:r==='FWD'?-30:0)):0;
  ${anchor.slice(0,-1)}+burst;`);
  s=replaceOnce(s,'const limit=s.plan.tempo',`const previous=m.events.findLast(e=>e.pitch||e.pitchSet),transition=turnoverTransition(previous,k,t);
 const limit=s.plan.tempo`);
  if(s.includes('own=teamPositions(m,s,k,ball,carrier.id,true);const opposition=teamPositions(m,opp,op,ball,null,false);'))s=replaceOnce(s,'own=teamPositions(m,s,k,ball,carrier.id,true);const opposition=teamPositions(m,opp,op,ball,null,false);', 'own=teamPositions(m,s,k,ball,carrier.id,true,transition&&i<2);const opposition=teamPositions(m,opp,op,ball,null,false,transition&&i<2);');
  else s=replaceOnce(s,'own=spatialPositions(s,k,ball,carrier.id,true);const opposition=spatialPositions(opp,op,ball,null,false);', 'own=spatialPositions(s,k,ball,carrier.id,true,transition&&i<2);const opposition=spatialPositions(opp,op,ball,null,false,transition&&i<2);');
  s=replaceOnce(s,'+(q.role===\'FWD\'&&p>=500&&forward>0?clamp((space-45)*.07,0,10):0)',`+(q.role==='FWD'&&p>=500&&forward>0?clamp((space-45)*.07,0,10):0)+(transition&&i<2&&forward>0&&q.role!=='DEF'?Math.min(16,forward*.09):0)+(passer&&q.id!==passer&&q.role==='MID'&&forward>0?7:0)`);
  if(press&&variant.endsWith('-refined'))s=replaceOnce(s,"d*(p.press==='high'?.46:p.press==='low'?.18:.30)","d*(transition&&p.press==='high'&&d<=155?.57:p.press==='high'?.46:p.press==='low'?.18:.30)");
  // Reconstruct the very same transition geometry even when filtering highlights.
  s=replaceOnce(s,'const frames=[],goals=[0,0];','const frames=[],goals=[0,0];let previous=null;');
  if(s.includes('positions[k]=teamPositions(m,sides[k],k,step.from,k===e.side?step.actor:null,k===e.side);'))s=replaceOnce(s,"for(const step of (e.pitch?e.pitch.steps:[e.pitchSet])){const positions={};for(const k of ['home','away'])positions[k]=teamPositions(m,sides[k],k,step.from,k===e.side?step.actor:null,k===e.side);",`for(const [i,step] of (e.pitch?e.pitch.steps:[e.pitchSet]).entries()){const positions={};for(const k of ['home','away'])positions[k]=teamPositions(m,sides[k],k,step.from,k===e.side?step.actor:null,k===e.side,!!e.pitch&&i<2&&turnoverTransition(previous,e.side,e.minute));`);
  else s=replaceOnce(s,"for(const step of (e.pitch?e.pitch.steps:[e.pitchSet])){const positions={};for(const k of ['home','away'])positions[k]=spatialPositions(sides[k],k,step.from,k===e.side?step.actor:null,k===e.side);",`for(const [i,step] of (e.pitch?e.pitch.steps:[e.pitchSet]).entries()){const positions={};for(const k of ['home','away'])positions[k]=spatialPositions(sides[k],k,step.from,k===e.side?step.actor:null,k===e.side,!!e.pitch&&i<2&&turnoverTransition(previous,e.side,e.minute));`);
  s=replaceOnce(s,"if(e.type==='shot'&&e.outcome==='goal')goals[e.side==='home'?0:1]++;","if(e.pitch||e.pitchSet)previous=e;\n  if(e.type==='shot'&&e.outcome==='goal')goals[e.side==='home'?0:1]++;");
 }
 if(gk){
  // Sweeper/support depth is bounded and tied to line/ball, not team ownership.
  s=replaceOnce(s,"const x=r==='GK'?base+shift*.16:",`const nominalDepth=clamp(48+progress(k,ball[0])*.073+(p.line==='high'?16:p.line==='low'?-9:0)+(possessing?12:0),42,132);
  const keeperDepth=possessing?nominalDepth:Math.min(nominalDepth,Math.max(12,progress(k,ball[0])-15));
  const x=r==='GK'?keeperDepth:`);
  s=replaceOnce(s,"const y=r==='GK'?300+(ball[1]-300)*.12:",`const keeperY=300+(ball[1]-300)*clamp(keeperDepth/Math.max(120,progress(k,ball[0])),.08,.40);
  const y=r==='GK'?keeperY:`);
  // Safe return ball only in the own third, under pressure, with a clear lane.
  s=replaceOnce(s,"const candidates=own.filter(x=>x.id!==carrier.id&&x.role!=='GK');",`const candidates=own.filter(x=>x.id!==carrier.id&&x.role!=='GK');
  const outlet=own.find(x=>x.role==='GK'&&x.id!==carrier.id&&p<315&&progress(k,x.at[0])<p&&distance(x.at,ball)<260&&gap<120&&!pitch.steps.some(z=>z.actor===x.id||z.target===x.id));`);
  s=replaceOnce(s,"let best=null,rank=-Infinity;",`if(outlet&&laneClearance(outlet.at)>=45)candidates.push(outlet);
  let best=null,rank=-Infinity;`);
  s=replaceOnce(s,"const v=forward*.45", "let v=forward*.45");
  s=replaceOnce(s,"+rand(m)*55;if(v>rank)",`+rand(m)*55;
   if(q.role==='GK')v=35+laneClearance(q.at)*.40+space*.22-Math.abs(d-105)*.22;
   if(carrier.role==='GK'&&s.plan.build!=='direct')v+=(q.role==='DEF'?18:q.role==='MID'?8:0);
   if(v>rank)`);
  if(variant.endsWith('-refined')){
   s=replaceOnce(s,'p<315&&progress(k,x.at[0])<p&&distance(x.at,ball)<260&&gap<120','p<333&&progress(k,x.at[0])<p&&distance(x.at,ball)<300&&gap<170');
   s=replaceOnce(s,'v=35+laneClearance(q.at)*.40+space*.22-Math.abs(d-105)*.22','v=125+laneClearance(q.at)*.35+space*.25-Math.abs(d-105)*.22+(170-gap)*.50');
  }
  // A caught open-play shot restarts at the actual keeper position; misses
  // remain goal kicks. No catch/parry distinction in the existing journal.
  s=replaceOnce(s,"spatialKick(m,op,outcome==='goal');return;",`if(outcome==='save'&&keeper.role==='GK')m.flow={side:op,player:keeper.id,at:keeper.at.slice()};else spatialKick(m,op,outcome==='goal');return;`);
  // Keeper geometry affects coverage of the shooting angle, bounded so it
  // never replaces keeper skill. No changes to set pieces or shot RNG.
  s=replaceOnce(s,"const xg=Number(clamp(.043+contextualChance(m,def,gap)",`const shotDepth=Math.max(100,1000-p),keeperProgress=progress(op,keeper.at[0]);
   const idealY=300+(ball[1]-300)*clamp(keeperProgress/shotDepth,0,.40);
   const keeperPosition=keeper.role==='GK'?clamp((Math.abs(keeper.at[1]-idealY)-Math.abs(300+(ball[1]-300)*.12-idealY))/2600,-.018,.018):0;
   const xg=Number(clamp(.043+keeperPosition+contextualChance(m,def,gap)`);
 }
 return s;
}
function loadMatch(root,variant){const filename=path.join(root,'js/r23-match.js'),original=fs.readFileSync(filename,'utf8');if(variant==='baseline')return require(filename);const mod=new Module(filename,module);mod.filename=filename;mod.paths=Module._nodeModulePaths(path.dirname(filename));mod._compile(sourceFor(original,variant),filename);return mod.exports;}
const progress=(side,x)=>side==='home'?x:1000-x,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function diagnostics(M,m){
 const counts={...previous.diagnostics(M,m),gkPass:0,gkPassOk:0,gkShortPass:0,gkDirectPass:0,gkReturn:0,gkReturnOk:0,gkSaves:0,gkSaveRestarts:0,gkSaveRestartSameSpot:0,gkDepthSum:0,gkSamples:0,transitionPossessions:0,transitionEntries:0,transitionShots:0,transitionGoals:0,transitionTurnovers:0,thirdPlayer:0,thirdPlayerForward:0,pressClose:0,pressScreen:0};
 const frames=M.spatialFrames(m);let fi=0,prev=null;
 for(const e of m.events){
  if(!e.pitch){if(e.pitchSet){fi++;prev=e;}continue;}
  const trans=e.minute!==46&&prev?.minute===e.minute-1&&prev.side!==e.side&&prev.pitch?.end==='interception';let entry=false,prevPass=null;
  if(trans)counts.transitionPossessions++;
  if(e.minute!==46&&prev?.minute===e.minute-1&&prev.side!==e.side&&prev.pitch&&prev.outcome==='save'&&prev.keeper===e.pitch.owner){counts.gkSaveRestarts++;counts.gkSaveRestartSameSpot+=+ (dist(prev.pitch.steps.at(-1).to,e.pitch.start)===0);}
  for(const z of e.pitch.steps){const f=frames[fi++],own=f.positions[e.side],op=f.positions[e.side==='home'?'away':'home'],actor=own.find(p=>p.id===z.actor),target=own.find(p=>p.id===z.target),p=progress(e.side,z.from[0]),q=progress(e.side,z.to[0]);assert.ok(actor);assert.equal(f.actor,z.actor);const keeper=op.find(p=>p.role==='GK');if(keeper){counts.gkSamples++;counts.gkDepthSum+=1000-progress(e.side,keeper.at[0]);}
   const close=op.filter(p=>p.role!=='GK'&&dist(p.at,z.from)<100);counts.pressClose+=+(close.length>0);counts.pressScreen+=+ (close.length>0&&op.some(x=>x.role!=='GK'&&x.id!==close[0].id&&progress(e.side,x.at[0])>=p&&dist(x.at,z.from)<170));
   if(z.kind==='pass'){
    assert.deepEqual(target.at,z.to); // replay must match actual target geometry
    if(actor.role==='GK'){counts.gkPass++;counts.gkPassOk+=+z.ok;counts[dist(z.from,z.to)<=180?'gkShortPass':'gkDirectPass']++;}
    if(target.role==='GK'){counts.gkReturn++;counts.gkReturnOk+=+z.ok;}
    if(z.ok&&prevPass&&prevPass.target===z.actor&&prevPass.actor!==z.target){counts.thirdPlayer++;counts.thirdPlayerForward+=+(q-p>35);}
    prevPass=z.ok?z:null;
   }else if(z.kind==='shot'){assert.notEqual(actor.role,'GK');if(e.outcome==='save'&&keeper?.id===z.defender){counts.gkSaves++;assert.deepEqual(keeper.at,z.to);}if(trans){counts.transitionShots++;counts.transitionGoals+=+(e.outcome==='goal');}prevPass=null;}
   else prevPass=null;
   if(trans&&z.ok&&z.kind!=='shot'&&p<667&&q>=667)entry=true;
  }
  if(trans){counts.transitionEntries+=+entry;counts.transitionTurnovers+=+(e.pitch.end==='interception');}prev=e;
 }
 assert.equal(fi,frames.length);assert.equal(counts.gkShortPass+counts.gkDirectPass,counts.gkPass);assert.ok(counts.gkPassOk<=counts.gkPass&&counts.gkReturnOk<=counts.gkReturn&&counts.transitionGoals<=counts.transitionShots&&counts.transitionEntries<=counts.transitionPossessions&&counts.gkSaveRestartSameSpot<=counts.gkSaveRestarts);
 return counts;
}
module.exports={variants,sourceFor,loadMatch,diagnostics};
