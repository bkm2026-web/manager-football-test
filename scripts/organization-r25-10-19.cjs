// R25.10.19: experimental geometry variants. Never load these from the PWA.
// A variant is evaluated in a separate CommonJS module, never in the runtime file.
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),assert=require('node:assert/strict');
const variants=['baseline','defense','midfield','attack','combined','connected'];
function replaceOnce(s,a,b){assert.equal(s.split(a).length,2,'patch anchor: '+a.slice(0,100));return s.replace(a,b);}
function sourceFor(source,variant){
 assert.ok(variants.includes(variant));let s=source;const d=['defense','combined','connected'].includes(variant),m=['midfield','combined','connected'].includes(variant),a=['attack','combined','connected'].includes(variant);
 if(d){
  // Ball-side compactness, with the line retained behind the pressing pair.
  s=replaceOnce(s,"const y=r==='GK'?300+(ball[1]-300)*.12:300+lateral*240*wide+(ball[1]-300)*(possessing?.16:.26);",`const defensiveScale=!possessing?(r==='DEF'?.86:r==='MID'?.90:1):1;
  const y=r==='GK'?300+(ball[1]-300)*.12:300+lateral*240*wide*defensiveScale+(ball[1]-300)*(possessing?.16:r==='DEF'?.38:.30);`);
  // The experimental cover choice needs the full ranking. The runtime
  // only keeps the closest pair, so this variant ranks the same positions.
  s=replaceOnce(s,' for(let i=0;i<2;i++){\n  const q=i?second:first;',` if(!possessing){const candidates=positions.filter(x=>x.role!=='GK').sort((a,b)=>distance(a.at,ball)-distance(b.at,ball)||a.slot-b.slot);
  // If the closest presser is a defender, prefer a nearby midfield/forward cover player to pulling out two defenders.
  if(candidates[0]?.role==='DEF'&&candidates[1]?.role==='DEF'){const j=candidates.findIndex((q,i)=>i>1&&q.role!=='DEF'&&distance(q.at,ball)<=distance(candidates[1].at,ball)+105);if(j>1)[candidates[1],candidates[j]]=[candidates[j],candidates[1]];}
  for(let i=0;i<Math.min(2,candidates.length);i++){const q=candidates[i],d=distance(q.at,ball),step=Math.min(i?35:q.role==='DEF'?65:95,d*(i?.15:p.press==='high'?.44:p.press==='low'?.19:.31));if(d>0)q.at=point(q.at[0]+(ball[0]-q.at[0])*step/d,q.at[1]+(ball[1]-q.at[1])*step/d);}
  return positions;
 }
 for(let i=0;i<2;i++){
  const q=i?second:first;`);
 }
 if(m){
  // Build two depths of midfield support; use actual lane obstruction, not just receiver space.
  s=replaceOnce(s,"const x=r==='GK'?base+shift*.16:base+shift+depth+ment+(possessing?22:-20)+dutyShift+stagger;",`const link=possessing&&r==='MID'?clamp((progress(k,ball[0])-500)*.20,-65,65)+(slots[i].j%2?24:-24):0;
  const x=r==='GK'?base+shift*.16:base+shift+depth+ment+(possessing?22:-20)+dutyShift+stagger+link;`);
  s=replaceOnce(s,"const candidates=own.filter(x=>x.id!==carrier.id&&x.role!=='GK');",`const candidates=own.filter(x=>x.id!==carrier.id&&x.role!=='GK');
  const laneClearance=target=>{const dx=target[0]-ball[0],dy=target[1]-ball[1],len2=dx*dx+dy*dy;if(len2<1)return 100;let clear=100;for(const rival of opposition){if(rival.role==='GK')continue;const u=((rival.at[0]-ball[0])*dx+(rival.at[1]-ball[1])*dy)/len2;if(u<=.12||u>=.88)continue;clear=Math.min(clear,Math.hypot(rival.at[0]-ball[0]-u*dx,rival.at[1]-ball[1]-u*dy));}return clear;};`);
  s=replaceOnce(s,"const v=forward*.53-Math.abs(d-ideal)*.37+space*.33",`const v=forward*.45-Math.abs(d-ideal)*.37+space*.30+laneClearance(q.at)*.36+(q.role==='MID'&&p<675&&forward>-90?14:0)`);
  s=replaceOnce(s,"const prob=clamp(.90+(effective(actor,'pass')",`const lanePenalty=.065*clamp((45-laneClearance(q.at))/45,0,1);
  const prob=clamp(.90-lanePenalty+(effective(actor,'pass')`);
 }
 if(a){
  // A staggered front line, one linking runner and other runners attacking space.
  const anchor=m?"const x=r==='GK'?base+shift*.16:base+shift+depth+ment+(possessing?22:-20)+dutyShift+stagger+link;":"const x=r==='GK'?base+shift*.16:base+shift+depth+ment+(possessing?22:-20)+dutyShift+stagger;";
  s=replaceOnce(s,anchor,`const run=possessing&&r==='FWD'?(slots[i].j===Math.floor((slots[i].count-1)/2)?(progress(k,ball[0])<570?-62:progress(k,ball[0])<760?24:5):clamp((progress(k,ball[0])-420)*.15,0,55)):0;
  ${anchor.slice(0,-1)}+run;`);
  s=replaceOnce(s,"+(q.duty==='support'?18:0)+(q.duty==='attack'?12:0)","+(q.duty==='support'?18:0)+(q.duty==='attack'?12:0)+(q.role==='FWD'&&p>=500&&forward>0?clamp((space-45)*.15,0,22):0)");
 }
 if(variant==='connected'){
  // Attenuate runs and receiving preference: allow structure, not permanent sprinting.
  s=replaceOnce(s,"<570?-62:progress(k,ball[0])<760?24:5):clamp((progress(k,ball[0])-420)*.15,0,55)","<570?-28:progress(k,ball[0])<760?12:2):clamp((progress(k,ball[0])-420)*.07,0,25)");
  s=replaceOnce(s,"clamp((space-45)*.15,0,22)","clamp((space-45)*.07,0,10)");
 }
 return s;
}
function loadMatch(root,variant){const filename=path.join(root,'js/r23-match.js'),original=fs.readFileSync(filename,'utf8');if(variant==='baseline')return require(filename);const mod=new Module(filename,module);mod.filename=filename;mod.paths=Module._nodeModulePaths(path.dirname(filename));mod._compile(sourceFor(original,variant),filename);return mod.exports;}
// Diagnostics reconstructed from the real journal and the same geometry function as playback.
const progress=(side,x)=>side==='home'?x:1000-x;
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const roleNames=['GK','DEF','MID','FWD'];
const median=xs=>{const x=xs.slice().sort((a,b)=>a-b);return x.length?x.length%2?x[x.length>>1]:(x[x.length/2-1]+x[x.length/2])/2:null;};
function clearance(from,to,op){const dx=to[0]-from[0],dy=to[1]-from[1],len2=dx*dx+dy*dy;if(len2<1)return 100;let min=100;for(const p of op){if(p.role==='GK')continue;const u=((p.at[0]-from[0])*dx+(p.at[1]-from[1])*dy)/len2;if(u<=.12||u>=.88)continue;min=Math.min(min,Math.hypot(p.at[0]-from[0]-u*dx,p.at[1]-from[1]-u*dy));}return min;}
function diagnostics(M,m){
 const counts={openPossessions:0,possessionsFromOwnThird:0,ownToMiddle:0,middleToFinal:0,entries:0,turnovers:0,turnoverOwn:0,turnoverMiddle:0,turnoverFinal:0,midPass:0,midPassOk:0,midForward:0,midForwardOk:0,midToFwd:0,midToFwdOk:0,pass:0,passOk:0,blockedLane:0,blockedLaneOk:0,clearLane:0,clearLaneOk:0,forward:0,forwardOk:0,backOrLateral:0,dribble:0,dribbleOk:0,shots:0,goals:0,xgMilli:0,centralShots:0,wideShots:0,closeShots:0,pressuredShots:0,shotsAfterMidPass:0,shotsFromFwd:0,shotsFromMid:0,shotsFromDef:0,shotsFromGK:0,setPieceShots:0,setPieceGoals:0,samples:0,defMidGapSum:0,midFwdGapSum:0,defWidthSum:0,defCoverSum:0,supportSum:0,midSupportSum:0,attackingWidthSum:0,defMidSamples:0,midFwdSamples:0,defWidthSamples:0,attWidthSamples:0};
 const frames=M.spatialFrames(m);let fi=0;
 for(const e of m.events){
  if(!e.pitch){if(e.pitchSet){fi++;counts.setPieceShots++;if(e.outcome==='goal')counts.setPieceGoals++;}continue;}
  counts.openPossessions++;const start=progress(e.side,e.pitch.start[0]);if(start<333)counts.possessionsFromOwnThird++;
  let toMiddle=false,toFinal=false,midPass=false;const other=e.side==='home'?'away':'home';
  for(const step of e.pitch.steps){const f=frames[fi++];assert.equal(f.actor,step.actor);assert.equal(f.kind,step.kind);assert.deepEqual(f.from,step.from);assert.deepEqual(f.to,step.to);
   const own=f.positions[e.side],op=f.positions[other],actor=own.find(p=>p.id===step.actor),target=own.find(p=>p.id===step.target),p=progress(e.side,step.from[0]),q=progress(e.side,step.to[0]);assert.ok(actor);counts.samples++;
   const od=median(op.filter(x=>x.role==='DEF').map(x=>progress(other,x.at[0]))),om=median(op.filter(x=>x.role==='MID').map(x=>progress(other,x.at[0]))),of=median(op.filter(x=>x.role==='FWD').map(x=>progress(other,x.at[0])));
   if(od!==null&&om!==null){counts.defMidGapSum+=Math.abs(om-od);counts.defMidSamples++;}if(om!==null&&of!==null){counts.midFwdGapSum+=Math.abs(of-om);counts.midFwdSamples++;}
   const defenders=op.filter(x=>x.role==='DEF');if(defenders.length){counts.defWidthSum+=Math.max(...defenders.map(x=>x.at[1]))-Math.min(...defenders.map(x=>x.at[1]));counts.defWidthSamples++;}
   counts.defCoverSum+=defenders.filter(x=>progress(e.side,x.at[0])>=p&&dist(x.at,step.from)<170).length;
   const support=own.filter(x=>x.id!==actor.id&&x.role!=='GK'&&dist(x.at,step.from)>=55&&dist(x.at,step.from)<=180);counts.supportSum+=support.length;counts.midSupportSum+=support.filter(x=>x.role==='MID').length;
   const forwards=own.filter(x=>x.role==='FWD');if(forwards.length){counts.attackingWidthSum+=Math.max(...forwards.map(x=>x.at[1]))-Math.min(...forwards.map(x=>x.at[1]));counts.attWidthSamples++;}
   if(step.kind==='pass'){assert.ok(target);counts.pass++;counts.passOk+=+step.ok;const lane=clearance(step.from,step.to,op);if(lane<45){counts.blockedLane++;counts.blockedLaneOk+=+step.ok;}else{counts.clearLane++;counts.clearLaneOk+=+step.ok;}const forward=q-p>35;if(forward){counts.forward++;counts.forwardOk+=+step.ok;}else counts.backOrLateral++;
    if(actor.role==='MID'){counts.midPass++;counts.midPassOk+=+step.ok;if(step.ok)midPass=true;if(forward){counts.midForward++;counts.midForwardOk+=+step.ok;}if(target.role==='FWD'){counts.midToFwd++;counts.midToFwdOk+=+step.ok;}}
   }else if(step.kind==='dribble'){counts.dribble++;counts.dribbleOk+=+step.ok;}
   if(step.kind!=='shot'&&step.ok){if(start<333&&q>=333)toMiddle=true;if(p<667&&q>=667)toFinal=true;}
   if(step.kind==='shot'){counts.shots++;counts.goals+=+(e.outcome==='goal');counts.xgMilli+=Math.round(e.xg*1000);counts.shotsAfterMidPass+=+midPass;counts['shotsFrom'+(actor.role==='GK'?'GK':actor.role[0]+actor.role.slice(1).toLowerCase())]++;if(Math.abs(step.from[1]-300)<=150)counts.centralShots++;else counts.wideShots++;if(p>=850)counts.closeShots++;if(op.some(x=>x.role!=='GK'&&dist(x.at,step.from)<80))counts.pressuredShots++;}
   if(step.kind!=='shot'&&!step.ok){counts.turnovers++;counts[q<333?'turnoverOwn':q<667?'turnoverMiddle':'turnoverFinal']++;}
  }
  if(toMiddle)counts.ownToMiddle++;if(toFinal){counts.entries++;if(start<667)counts.middleToFinal++;}
 }
 assert.equal(fi,frames.length);assert.equal(counts.pass+counts.dribble+counts.shots,counts.samples);assert.equal(counts.centralShots+counts.wideShots,counts.shots);assert.equal(counts.turnovers,counts.turnoverOwn+counts.turnoverMiddle+counts.turnoverFinal);assert.equal(counts.shots,roleNames.reduce((n,r)=>n+counts['shotsFrom'+(r==='GK'?'GK':r[0]+r.slice(1).toLowerCase())],0));assert.equal(counts.shots+counts.setPieceShots,M.stats(m).home.shots+M.stats(m).away.shots);
 return counts;
}
module.exports={variants,sourceFor,loadMatch,diagnostics};
