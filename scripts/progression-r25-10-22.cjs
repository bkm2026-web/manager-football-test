// R25.10.22: isolated incremental pass-selection experiments.
// One base engine. No extra RNG, no changed shot or pass completion formula.
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),assert=require('node:assert/strict');
const previous=require('./organization-r25-10-21.cjs');
const variants=['baseline','gk','def','mid','att','outfield','combined'];
const helper=`// Contextual outlet selection. Existing RNG chooses a candidate first; only
// override when the geometry/estimated execution offers a clear advantage.
function progressiveOutlet(m,k,s,opp,carrier,actor,ball,p,gap,candidates,opposition,best,flags){
 const gk=carrier.role==='GK';
 if(gk?!flags.gk:!flags[carrier.role.toLowerCase()])return best;
 const clearTo=at=>{const dx=at[0]-ball[0],dy=at[1]-ball[1],l=dx*dx+dy*dy;if(l<1)return 100;let clear=100;for(const z of opposition){if(z.role==='GK')continue;const u=((z.at[0]-ball[0])*dx+(z.at[1]-ball[1])*dy)/l;if(u>.12&&u<.88)clear=Math.min(clear,Math.hypot(z.at[0]-ball[0]-u*dx,z.at[1]-ball[1]-u*dy));}return clear;};
 const direct=s.plan.build==='direct',short=s.plan.build==='short';
 const score=q=>{const d=distance(ball,q.at),forward=progress(k,q.at[0])-p,near=spatialNearest(opposition,q.at),space=distance(near.at,q.at),receiver=spatialPlayer(s,q.id,q.slot),marker=spatialPlayer(opp,near.id,near.slot),clear=clearTo(q.at);
  const expected=clamp(.90+(effective(actor,'pass')-effective(marker,'defend'))/240+(effective(receiver,'pace')-effective(marker,'pace'))/450-(d-130)/1500+(space-55)/780-(opp.plan.press==='high'?.07:opp.plan.press==='low'?-.025:0)-(s.plan.tempo==='quick'?.025:0)+(m.realismVersion===1&&m.venue==='league'?(k==='home'?.018:-.018):0),.38,.98);
  if(gk){const band=d<=180?0:d<=360?1:2,preference=(direct?[-16,2,18]:short?[20,13,-8]:[7,17,0])[band];return expected*160+forward*(direct||gap<95?.27:.22)+clear*.18+preference-(gap<95&&band===0&&space<95?30:0);}
  const ideal=direct?240:short?105:170;
  const base=forward*.53-Math.abs(d-ideal)*.37+space*.33+(q.duty==='support'?18:0)+(q.duty==='attack'?12:0)+(s.plan.width==='wide'?Math.abs(q.at[1]-300)*.12:0);
  const connection=carrier.role==='DEF'&&q.role==='MID'&&forward>=35&&clear>=35?24:carrier.role==='MID'&&q.role==='FWD'&&forward>=35&&clear>=35?16:carrier.role==='FWD'&&p>=620&&q.role==='MID'&&forward>=-90&&space>=85?14:0;
  return base+expected*45+clear*.28+connection-(forward< -110&&p>=600?18:0);
 };
 let chosen=best,rank=score(best)+(gk?9:13);for(const q of candidates){if(q===best)continue;const v=score(q);if(v>rank){rank=v;chosen=q;}}return chosen;
}
`;
function flags(v){assert.ok(variants.includes(v));return {gk:['gk','combined'].includes(v),def:['def','outfield','combined'].includes(v),mid:['mid','outfield','combined'].includes(v),fwd:['att','outfield','combined'].includes(v)};}
function sourceFor(s,v){if(v==='baseline')return s;assert.equal(s.split('function spatialPossession(m,t){').length,2);s=s.replace('function spatialPossession(m,t){',helper+'function spatialPossession(m,t){');const anchor='  const q=best,marker=spatialNearest(opposition,q.at)';assert.equal(s.split(anchor).length,2);return s.replace(anchor,`  best=progressiveOutlet(m,k,s,opp,carrier,actor,ball,p,gap,candidates,opposition,best,${JSON.stringify(flags(v))});\n`+anchor);}
function loadMatch(root,v){const filename=path.join(root,'js/r23-match.js');if(v==='baseline')return require(filename);const mod=new Module(filename,module);mod.filename=filename;mod.paths=Module._nodeModulePaths(path.dirname(filename));mod._compile(sourceFor(fs.readFileSync(filename,'utf8'),v),filename);return mod.exports;}
module.exports={variants,sourceFor,loadMatch,helper,flags,diagnostics:previous.diagnostics};
