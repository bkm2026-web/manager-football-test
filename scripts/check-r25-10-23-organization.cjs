// Opening-roster paired audit. All variants run on the same fixtures, plans, XIs and RNG seeds.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {variants,loadMatch,diagnostics}=require('./team-shape-r25-10-23.cjs');
const [rootArg='.',country='AND',tierArg='1',seedArg='20001',countArg='20',outArg='/tmp/mfw120',variantArg='baseline,keeper,compact,keeper-return,combined',contextArg='1']=process.argv.slice(2);
const root=path.resolve(rootArg),tier=+tierArg,rosterSeed=+seedArg,count=+countArg,out=path.resolve(outArg),selected=variantArg.split(','),contextual=+contextArg===1;
assert.ok(selected.every(v=>variants.includes(v)));const C=require(path.join(root,'js/r23-career.js')),M=loadMatch(root,'baseline'),engines=Object.fromEntries(selected.map(v=>[v,loadMatch(root,v)]));
const mix=x=>{x>>>=0;x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);return (x^(x>>>16))>>>0||1;};
const s=C.create({country,seed:rosterSeed,manager:'QA',name:'Organization QA',color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1,advancedDefaults:true});
const ids=new Set(s.journey.divisions.find(d=>d.tier===tier).ids),ts=[...s.teams,...s.journey.inactive].filter(t=>t.id!==C.USER&&ids.has(t.id));assert.ok(ts.length>1&&ts.every(t=>t.players));
const plans=[{mentality:'balanced',width:'balanced',tempo:'balanced'},{mentality:'attacking',width:'wide',tempo:'quick',press:'high'},{mentality:'defensive',width:'narrow',tempo:'slow',press:'low'},{mentality:'balanced',width:'balanced',tempo:'quick',build:'direct'}],shapes=Object.keys(M.formations);
const rows=[];const basic={home:{blocked:[],restricted:[]},away:{blocked:[],restricted:[]}},rules={version:1,calibration:1,spatial:1,managedId:'__ai__',realism:1,venue:'league',progression:1,...(contextual?{chanceQuality:1}:{})};
for(let i=0;i<count;i++){
 const a=mix(rosterSeed+i*2)%ts.length,b=(a+1+mix(rosterSeed+i*2+1)%(ts.length-1))%ts.length,h=ts[a],v=ts[b];
 const plan=(t,salt)=>M.checkPlan({...M.advancedDefaults,...C.aiPlan(t),...plans[mix(rosterSeed*3+i*8+salt)%plans.length],formation:shapes[mix(rosterSeed*5+i*8+salt)%shapes.length]});
 const hp=plan(h,1),ap=plan(v,2),hx=M.recommend(h.players,hp),ax=M.recommend(v.players,ap),seed=mix(rosterSeed*100+i);
 const quality=(t,xi)=>xi.reduce((n,id)=>n+M.quality(t.players.find(p=>p.id===id)),0)/11;
 const input={country,tier,rosterSeed,seed,home:h.id,away:v.id,homeQuality:quality(h,hx),awayQuality:quality(v,ax),homePlan:hp,awayPlan:ap,contextual};
 for(const [variant,E] of Object.entries(engines)){
  const final=E.advance(E.create(h,v,hx,ax,hp,ap,seed,basic,2,{...rules,...(variant==='baseline'?{}:{teamShape:1})}),'full');E.validateBasic(final);const [hg,ag]=E.score(final),d=diagnostics(E,final),goals=final.events.filter(e=>e.type==='shot'&&e.outcome==='goal'),hh=goals.filter(e=>e.minute<=45&&e.side==='home').length,ha=goals.filter(e=>e.minute<=45&&e.side==='away').length;
  assert.equal(d.goals+d.setPieceGoals,hg+ag);rows.push({...input,variant,h:hg,a:ag,htH:hh,htA:ha,first:goals[0]?.side||'',...d});
 }
}
assert.equal(rows.length,count*selected.length);fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,JSON.stringify(rows));console.log('PASS',country,tier,rosterSeed,count,selected.join(','),'contextual',contextual,rows.length);
