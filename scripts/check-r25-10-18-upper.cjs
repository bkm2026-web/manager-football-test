// Controlled opening-roster audit of the highest catalog tier. Not persistent league seasons.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||'.'),out=path.resolve(process.argv[3]||'/tmp/mfw118-upper.json'),M=require(path.join(root,'js/r23-match.js')),C=require(path.join(root,'js/r23-career.js'));
const mix=x=>{x>>>=0;x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);return (x^(x>>>16))>>>0||1;};
const rows=[];for(const country of ['AND','ROU','ENG','GER','GIB'])for(const rosterSeed of [18101,18102]){
 const s=C.create({country,seed:rosterSeed,manager:'QA',name:'Upper Tier QA',color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1,advancedDefaults:true});
 const ids=new Set(s.journey.divisions.find(d=>d.tier===1).ids),ts=[...s.teams,...s.journey.inactive].filter(t=>t.id!==C.USER&&ids.has(t.id));assert.ok(ts.length>1&&ts.every(t=>t.players));
 for(let i=0;i<50;i++){
  const a=mix(rosterSeed+i*2)%ts.length,b=(a+1+mix(rosterSeed+i*2+1)%(ts.length-1))%ts.length,h=ts[a],v=ts[b],hp={...M.advancedDefaults,...C.aiPlan(h)},ap={...M.advancedDefaults,...C.aiPlan(v)},hx=M.recommend(h.players,hp),ax=M.recommend(v.players,ap),seed=mix(rosterSeed*100+i),base={version:1,calibration:1,spatial:1,managedId:'__ai__',realism:1,venue:'league'},basic={home:{blocked:[],restricted:[]},away:{blocked:[],restricted:[]}};
  const quality=(t,xi)=>xi.reduce((n,id)=>n+M.quality(t.players.find(p=>p.id===id)),0)/11;
  const result={country,rosterSeed,seed,home:h.id,away:v.id,homeQuality:quality(h,hx),awayQuality:quality(v,ax)};
  for(const [key,flag] of [['baseline',{}],['contextual',{chanceQuality:1}]]){const final=M.advance(M.create(h,v,hx,ax,hp,ap,seed,basic,2,{...base,...flag}),'full');M.validateBasic(final);const [hg,ag]=M.score(final);result[key]={h:hg,a:ag};}rows.push(result);
 }
}
assert.equal(rows.length,500);fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,JSON.stringify({status:'PASS',scenarios:rows.length,replays:rows.length*2,rows}));console.log('PASS',rows.length,'paired opening-roster scenarios');
