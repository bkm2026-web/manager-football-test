// R25.10.21: isolated QA experiments, never loaded by the shipped PWA.
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),assert=require('node:assert/strict');
const old=require('./organization-r25-10-20.cjs');
const variants=['baseline','team-gk-refined','team-no-gk','geometry-only','restart-only','selective','selective-fast','distribution-only','selective-fast-v2','distribution-only-v2','selective-fast-v3','selective-risk','selective-context','selective-risk-context'];
function patch(s,a,b){assert.equal(s.split(a).length,2,'anchor: '+a.slice(0,100));return s.replace(a,b);}
function block(s,a,b){const start=s.indexOf(a),end=s.indexOf(b,start);assert.ok(start>=0&&end>start,a);return s.slice(start,end);}
function sourceFor(source,variant){
 assert.ok(variants.includes(variant));
 if(variant==='selective-risk-context'){
  let s=sourceFor(source,'selective-risk');
  // Allow the emergency outlet after a deep regain only if the expected
  // forward pass is unsafe. The same completion comparison applies.
  return patch(s,"gap<150&&p<333&&!(transition&&i<2)&&!recentKeeper","gap<150&&p<333&&!recentKeeper");
 }
 if(variant==='selective-context'){
  let s=sourceFor(source,'selective-fast-v2');
  // The earlier blanket transition ban excluded almost every return. A
  // deep recovery is not always a viable counterattack. Allow an outlet
  // only when the forward AND lateral safe options are absent, including
  // those first two actions; preserve the recent-GK and same-pitch guards.
  s=patch(s,"gap<135&&p<333&&!(transition&&i<2)&&!recentKeeper","gap<135&&p<333&&!recentKeeper");
  return s;
 }
 if(variant==='selective-risk'){
  let s=sourceFor(source,'selective-fast-v2');
  // Select an outlet by comparing the predicted completion probabilities
  // of all available forward passes with the keeper's return. This is a
  // risk estimate, not an outcome override; the normal RNG decides the pass.
  s=patch(s,block(s,'  const useful=','  let best=null,rank=-Infinity;'),`  const estimated=q=>{const travel=distance(ball,q.at),near=spatialNearest(opposition,q.at),space=distance(near.at,q.at),receiver=spatialPlayer(s,q.id,q.slot),marker=spatialPlayer(opp,near.id,near.slot),clear=laneClearance(q.at);return clamp(.90-.065*clamp((45-clear)/45,0,1)+(effective(actor,'pass')-effective(marker,'defend'))/240+(effective(receiver,'pace')-effective(marker,'pace'))/450-(travel-130)/1500+(space-55)/780-(opp.plan.press==='high'?.07:opp.plan.press==='low'?-.025:0)-(s.plan.tempo==='quick'?.025:0)+(m.realismVersion===1&&m.venue==='league'?(k==='home'?.018:-.018):0),.38,.98);};
  const recentKeeper=previous?.side===k&&previous?.minute===t-1&&previous.pitch?.steps.some(z=>own.some(q=>q.role==='GK'&&z.target===q.id));
  const outlet=(gap<150&&p<333&&!(transition&&i<2)&&!recentKeeper)?own.find(q=>q.role==='GK'&&q.id!==carrier.id&&p-progress(k,q.at[0])>=20&&distance(q.at,ball)<=300&&laneClearance(q.at)>=45&&freeSpace(q)>=80&&!pitch.steps.some(z=>z.actor===q.id||z.target===q.id)):null;
`);
  s=patch(s,'  if(outlet)best=outlet;',`  if(outlet){const safe=estimated(outlet),preferred=estimated(best),progressBest=progress(k,best.at[0])-p;
   const goodForward=candidates.some(q=>progress(k,q.at[0])-p>=70&&laneClearance(q.at)>=45&&estimated(q)>=.84);
   if(!goodForward&&safe>=.88&&safe-preferred>=(progressBest>=50?.10:.055))best=outlet;
  }`);
  return s;
 }
 if(variant==='selective-fast-v3'){
  let s=sourceFor(source,'selective-fast-v2');
  // In genuinely pressured build-up, require enough space for the receiver
  // to continue forward. A merely open sideways lane is not equivalent to
  // a progressive outlet; it only prevents a return when exceptionally safe.
  s=patch(s,"progress(k,q.at[0])-p>=65&&distance(q.at,ball)<=320&&laneClearance(q.at)>=62&&freeSpace(q)>=110","progress(k,q.at[0])-p>=95&&distance(q.at,ball)<=300&&laneClearance(q.at)>=72&&freeSpace(q)>=135");
  s=patch(s,"progress(k,q.at[0])-p>=-20&&distance(q.at,ball)<=155&&laneClearance(q.at)>=65&&freeSpace(q)>=130","progress(k,q.at[0])-p>=-15&&distance(q.at,ball)<=145&&laneClearance(q.at)>=75&&freeSpace(q)>=160");
  s=patch(s,"gap<135&&p<333","gap<150&&p<333");
  s=patch(s,"distance(q.at,ball)<=300&&laneClearance(q.at)>=50&&freeSpace(q)>=95","distance(q.at,ball)<=300&&laneClearance(q.at)>=45&&freeSpace(q)>=80");
  return s;
 }
 if(variant.endsWith('-v2')){
  let s=sourceFor(source,variant.slice(0,-3));
  // More discriminating definition of a RELIABLY safe forward/lateral lane.
  s=patch(s,"progress(k,q.at[0])-p>=30&&distance(q.at,ball)<=365&&laneClearance(q.at)>=38&&freeSpace(q)>=72","progress(k,q.at[0])-p>=65&&distance(q.at,ball)<=320&&laneClearance(q.at)>=62&&freeSpace(q)>=110");
  s=patch(s,"progress(k,q.at[0])-p>=-28&&distance(q.at,ball)<=175&&laneClearance(q.at)>=50&&freeSpace(q)>=100","progress(k,q.at[0])-p>=-20&&distance(q.at,ball)<=155&&laneClearance(q.at)>=65&&freeSpace(q)>=130");
  s=patch(s,"gap<105&&p<333","gap<135&&p<333");
  s=patch(s,"distance(q.at,ball)<=280&&laneClearance(q.at)>=55&&freeSpace(q)>=105","distance(q.at,ball)<=300&&laneClearance(q.at)>=50&&freeSpace(q)>=95");
  if(variant==='selective-fast-v2')s=patch(s,"const nominalDepth=clamp(48+progress(k,ball[0])*.073+(p.line==='high'?16:p.line==='low'?-9:0)+(possessing?12:0),42,132);",`const sweeper=p.line==='high'||(p.line!=='low'&&p.build==='short'&&p.mentality!=='defensive');
  const nominalDepth=sweeper?clamp(57+progress(k,ball[0])*.085+(possessing?12:0),50,142):clamp(39+progress(k,ball[0])*.042+(possessing?8:0),35,86);`);
  return s;
 }
 if(variant==='baseline'||variant==='team-gk-refined')return old.sourceFor(source,variant);
 let s=old.sourceFor(source,'team-gk-refined');
 const gk=['geometry-only','selective','selective-fast'].includes(variant),restart=['restart-only','selective','selective-fast'].includes(variant),selective=['selective','selective-fast','distribution-only'].includes(variant);
 if(!gk){s=patch(s,block(s,'const nominalDepth=','base+shift+depth+ment'),"const x=r==='GK'?base+shift*.16:");s=patch(s,block(s,'const keeperY=','300+lateral*240*wide*defensiveScale'),"const y=r==='GK'?300+(ball[1]-300)*.12:");s=patch(s,block(s,'const shotDepth=','contextualChance(m,def,gap)'), 'const xg=Number(clamp(.043+');}
 if(!restart)s=patch(s,"if(outcome==='save'&&keeper.role==='GK')m.flow={side:op,player:keeper.id,at:keeper.at.slice()};else spatialKick(m,op,outcome==='goal');return;","spatialKick(m,op,outcome==='goal');return;");
 const lane=block(s,'const laneClearance=','  // All candidate positions');
 s=patch(s,block(s,'  const outlet=','  // All candidate positions'), '  '+lane);
 s=patch(s,'  if(outlet&&laneClearance(outlet.at)>=45)candidates.push(outlet);\n','');
 s=patch(s,block(s,"   if(q.role==='GK')v=",'   if(v>rank)'), '');
 if(variant==='distribution-only'){
  // Use untouched production geometry, finishing and outfield policy. Add
  // lane geometry ONLY to keeper decisions; actual pass execution unchanged.
  s=patch(source,'const candidates=own.filter(x=>x.id!==carrier.id&&x.role!==\'GK\');',"const candidates=own.filter(x=>x.id!==carrier.id&&x.role!=='GK');\n  "+lane+'  const previous=m.events.findLast(e=>e.pitch||e.pitchSet),transition=t!==46&&!!previous&&previous.minute===t-1&&previous.side!==k&&previous.pitch?.end===\'interception\';');
  s=patch(s,'const v=forward*.53','let v=forward*.53');
  s=patch(s,'+rand(m)*55;if(v>rank)', '+rand(m)*55;\n   if(v>rank)');
 }
 if(selective){
  // A return is a safety outlet, never the default. Do not spend the first
  // two actions of a counterattack recycling; do not loop through the GK.
  // Gate by pressure and lack of an available progressive/safe lateral pass.
  s=patch(s,'  let best=null,rank=-Infinity;',`  const freeSpace=q=>distance(spatialNearest(opposition,q.at).at,q.at);
  const useful=candidates.some(q=>progress(k,q.at[0])-p>=30&&distance(q.at,ball)<=365&&laneClearance(q.at)>=38&&freeSpace(q)>=72);
  const lateral=candidates.some(q=>progress(k,q.at[0])-p>=-28&&distance(q.at,ball)<=175&&laneClearance(q.at)>=50&&freeSpace(q)>=100);
  const recentKeeper=previous?.side===k&&previous?.minute===t-1&&previous.pitch?.steps.some(z=>own.some(q=>q.role==='GK'&&(z.actor===q.id||z.target===q.id)));
  const outlet=(!useful&&!lateral&&gap<105&&p<333&&!(transition&&i<2)&&!recentKeeper)?own.find(q=>q.role==='GK'&&q.id!==carrier.id&&p-progress(k,q.at[0])>=20&&distance(q.at,ball)<=280&&laneClearance(q.at)>=55&&freeSpace(q)>=105&&!pitch.steps.some(z=>z.actor===q.id||z.target===q.id)):null;
  let best=null,rank=-Infinity;`);
  s=patch(s,'   if(v>rank){rank=v;best=q;}}',`   if(carrier.role==='GK'){
    // Estimate the actual pass probability, not simply distance. Three
    // bands (<=180, <=360, >360). Long open outlets remain useful in
    // direct play or under pressure. No new RNG draws for GK selection.
    const receiver=spatialPlayer(s,q.id,q.slot),marker=spatialPlayer(opp,near.id,near.slot),clear=laneClearance(q.at);
    const expected=clamp(.90-.065*clamp((45-clear)/45,0,1)+(effective(actor,'pass')-effective(marker,'defend'))/240+(effective(receiver,'pace')-effective(marker,'pace'))/450-(d-130)/1500+(space-55)/780-(opp.plan.press==='high'?.07:opp.plan.press==='low'?-.025:0)-(s.plan.tempo==='quick'?.025:0),.38,.98);
    const short=d<=180,medium=d<=360,direct=s.plan.build==='direct',urgent=gap<95;
    const preference=direct?(short?-15:medium?12:20):s.plan.build==='short'?(short?32:medium?12:-16):(short?12:medium?20:-8);
    v=expected*160+forward*(direct||urgent?.16:.085)+clear*.20+preference-(urgent&&short&&space<95?36:0)+(q.role==='DEF'&&!direct?8:0);
   }
   if(v>rank){rank=v;best=q;}}
  // A keeper outside the original candidate list also needs his marker.
  if(outlet){outlet.marker=spatialNearest(opposition,outlet.at);outlet.space=distance(outlet.marker.at,outlet.at);}
  if(outlet)best=outlet;`);
 }
 if(variant==='selective-fast'){
  // Preserve central rest defense during attack; avoid pulling the last
  // central defender away. Moderate the deepest squeeze near own goal.
  s=patch(s,"const squeeze=!possessing?(r==='DEF'?30+clamp((progress(k,ball[0])-350)*.07,-20,35):r==='FWD'?-42:0):0;",`const squeeze=!possessing?(r==='DEF'?clamp((progress(k,ball[0])-230)*.16,-20,48):r==='FWD'?-36:0):(r==='DEF'&&Math.abs(lateral)<.55&&progress(k,ball[0])>500?-27:0);`);
  s=patch(s,"Math.min(16,forward*.09)","Math.min(32,forward*.16)");
  s=patch(s,"(r==='FWD'?18:r==='MID'?22:0)","(r==='FWD'?34:r==='MID'?29:0)");
  s=patch(s,"const cover=candidates.slice(1).filter(q=>q.role!=='DEF'||progress(k,q.at[0])>=progress(k,ball[0])-145);","const cover=candidates.slice(1).filter(q=>q.role!=='DEF'||progress(k,q.at[0])>=progress(k,ball[0])-100);");
 }
 return s;
}
function loadMatch(root,variant){const filename=path.join(root,'js/r23-match.js');if(variant==='baseline')return require(filename);const mod=new Module(filename,module);mod.filename=filename;mod.paths=Module._nodeModulePaths(path.dirname(filename));mod._compile(sourceFor(fs.readFileSync(filename,'utf8'),variant),filename);return mod.exports;}
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),progress=(k,x)=>k==='home'?x:1000-x;
function diagnostics(M,m){const d=old.diagnostics(M,m),extra={gkMediumPass:0,gkLongPass:0,gkMediumOk:0,gkLongOk:0,gkShortOk:0,gkReturnTransition:0,gkReturnOwnThird:0,gkReturnUnderPressure:0,gkReturnSafeProgress:0,gkReturnSafeLateral:0,gkReturnStrictProgress:0,gkReturnStrictLateral:0,gkReturnPressure135:0,gkReturnPressure150:0,gkReturnV3Progress:0,gkReturnV3Lateral:0,defShots:0,transitionFirstForward:0,transitionFirstPass:0,gkDistributionForward:0};const frames=M.spatialFrames(m);let fi=0,prev=null;
 for(const e of m.events){if(!e.pitch){if(e.pitchSet){fi++;prev=e;}continue;}const trans=e.minute!==46&&prev?.minute===e.minute-1&&prev.side!==e.side&&prev.pitch?.end==='interception';let i=0;
  for(const z of e.pitch.steps){const f=frames[fi++],own=f.positions[e.side],op=f.positions[e.side==='home'?'away':'home'],actor=own.find(q=>q.id===z.actor),target=own.find(q=>q.id===z.target),p=progress(e.side,z.from[0]),q=progress(e.side,z.to[0]);
   if(z.kind==='pass'){
    if(actor.role==='GK'){const travel=dist(z.from,z.to),band=travel<=180?'Short':travel<=360?'Medium':'Long';if(band!=='Short')extra['gk'+band+'Pass']++;extra['gk'+band+'Ok']+=+z.ok;extra.gkDistributionForward+=+(z.ok&&q-p>=100);}
    if(target.role==='GK'){
     extra.gkReturnTransition+=+(trans&&i<2);extra.gkReturnOwnThird+=+(p<333);extra.gkReturnUnderPressure+=+(Math.min(...op.map(r=>dist(r.at,z.from)))<105);extra.gkReturnPressure135+=+(Math.min(...op.map(r=>dist(r.at,z.from)))<135);extra.gkReturnPressure150+=+(Math.min(...op.map(r=>dist(r.at,z.from)))<150);
     const clearance=t=>{const dx=t[0]-z.from[0],dy=t[1]-z.from[1],l=dx*dx+dy*dy;if(l<1)return 100;let clear=100;for(const r of op){if(r.role==='GK')continue;const u=((r.at[0]-z.from[0])*dx+(r.at[1]-z.from[1])*dy)/l;if(u>.12&&u<.88)clear=Math.min(clear,Math.hypot(r.at[0]-z.from[0]-u*dx,r.at[1]-z.from[1]-u*dy));}return clear;};const space=t=>Math.min(...op.map(r=>dist(r.at,t)));
     const options=own.filter(r=>r.id!==actor.id&&r.role!=='GK');extra.gkReturnSafeProgress+=+options.some(r=>progress(e.side,r.at[0])-p>=30&&dist(r.at,z.from)<=365&&clearance(r.at)>=38&&space(r.at)>=72);extra.gkReturnSafeLateral+=+options.some(r=>progress(e.side,r.at[0])-p>=-28&&dist(r.at,z.from)<=175&&clearance(r.at)>=50&&space(r.at)>=100);extra.gkReturnStrictProgress+=+options.some(r=>progress(e.side,r.at[0])-p>=65&&dist(r.at,z.from)<=320&&clearance(r.at)>=62&&space(r.at)>=110);extra.gkReturnStrictLateral+=+options.some(r=>progress(e.side,r.at[0])-p>=-20&&dist(r.at,z.from)<=155&&clearance(r.at)>=65&&space(r.at)>=130);extra.gkReturnV3Progress+=+options.some(r=>progress(e.side,r.at[0])-p>=95&&dist(r.at,z.from)<=300&&clearance(r.at)>=72&&space(r.at)>=135);extra.gkReturnV3Lateral+=+options.some(r=>progress(e.side,r.at[0])-p>=-15&&dist(r.at,z.from)<=145&&clearance(r.at)>=75&&space(r.at)>=160);
    }
    if(trans&&i===0){extra.transitionFirstPass++;extra.transitionFirstForward+=+(z.ok&&q-p>=35);}
   }else if(z.kind==='shot'&&actor.role==='DEF')extra.defShots++;
   i++;
  }prev=e;
 }
 assert.equal(fi,frames.length);assert.equal(d.gkShortPass+extra.gkMediumPass+extra.gkLongPass,d.gkPass);assert.equal(extra.gkShortOk+extra.gkMediumOk+extra.gkLongOk,d.gkPassOk);return {...d,...extra};}
module.exports={variants,sourceFor,loadMatch,diagnostics};
