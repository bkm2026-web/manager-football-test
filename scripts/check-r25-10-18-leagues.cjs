// Read-only audit of public career commands, using the shipped match engine.
// Intercept exported match completion methods to record otherwise transient AI journals.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const [rootArg='.',country='AND',seedArg='17001',yearsArg='5',outArg='/tmp/mfw-league']=process.argv.slice(2),root=path.resolve(rootArg),seed=+seedArg,years=+yearsArg,out=path.resolve(outArg);fs.mkdirSync(out,{recursive:true});
const matchPath=path.join(root,'js/r23-match.js'),M=require(matchPath);let capture=null;
function report(m){if(capture&&M.minute(m)===90&&m.realismVersion===1&&m.venue==='league'&&m.chanceQualityVersion===1){
 const [h,a]=M.score(m),stats=M.stats(m),gs=m.events.filter(e=>e.type==='shot'&&e.outcome==='goal'),htH=gs.filter(e=>e.minute<=45&&e.side==='home').length,htA=gs.filter(e=>e.minute<=45&&e.side==='away').length;
 const quality=side=>side.players.filter(p=>side.xi.includes(p.id)).reduce((n,p)=>n+M.quality(p),0)/side.xi.length;
 capture.push({home:m.home.id,away:m.away.id,h,a,htH,htA,first:gs[0]?.side||'',shots:stats.home.shots+stats.away.shots,xg:stats.home.xg+stats.away.xg,homeSubs:m.home.subs,awaySubs:m.away.subs,homeQuality:quality(m.home),awayQuality:quality(m.away),homeStyle:M.spatialStyle(m.home.plan),awayStyle:M.spatialStyle(m.away.plan)});
 }return m;}
require.cache[matchPath].exports=Object.freeze({...M,advance:(...args)=>report(M.advance(...args)),playHalf:(...args)=>report(M.playHalf(...args))});
const C=require(path.join(root,'js/r23-career.js')),Z=require(path.join(root,'js/r24-save-codec.js'));
let s=C.create({country,seed,manager:'QA',name:'MFW League Audit',color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1,advancedDefaults:true});
const go=(type,p={})=>{s=C.command(s,{type,...p});};
const rows=[],seasons=[];const start=Date.now();
const policy=+seed%4;const plans=[{mentality:'balanced',press:'balanced',tempo:'balanced'},{mentality:'attacking',press:'high',tempo:'quick'},{mentality:'defensive',press:'low',tempo:'slow'},{mentality:'balanced',build:'direct',line:'low'}];
for(let y=1;y<=years;y++){
 const t=Date.now(),tier=s.tier,ids=s.teams.map(t=>t.id),beforeMembership=s.journey.divisions.map(d=>({tier:d.tier,ids:[...d.ids]}));
 if(!C.clubBasic(s).sponsor)go('club-sponsor',{plan:'local'});
 go('plan',{plan:{...s.tactics,...M.advancedDefaults,...plans[policy]}});go('recommend');
 const junior=C.academy(s).players.find(v=>v.canPromote&&v.player.role!=='GK');if(junior&&C.user(s).players.length<21)go('academy-promote',{id:junior.player.id});
 let cupMatches=0;while(s.phase!=='complete'){
  capture=[];const round=s.round;const adopt={...(s.matchRealismVersion===1?{}:{matchRealism:1}),...(s.chanceQualityVersion===1?{}:{chanceQuality:1})};
  if(C.fixture(s))go('kickoff',{mode:'full',assistantMode:'auto',...adopt});else go('bye',adopt);
  assert.equal(s.phase,'report');const rs=s.results.at(-1),by=new Map(capture.map(r=>[r.home+'|'+r.away,r]));assert.equal(capture.length,rs.length);assert.equal(by.size,rs.length);
  for(const r of rs){const a=by.get(r.home+'|'+r.away);assert.ok(a);assert.deepEqual([a.h,a.a],[r.h,r.a]);rows.push({country,seed,season:y,tier,round,...a});}
  capture=null;go('next');
 }
 const table=C.table(s),summary=C.summary(s),n=ids.length,seasonRows=rows.filter(r=>r.season===y);assert.equal(seasonRows.length,n*(n-1));assert.equal(table.reduce((a,r)=>a+r.gf,0),table.reduce((a,r)=>a+r.ga,0));assert.equal(table.reduce((a,r)=>a+r.pts,0),seasonRows.reduce((a,r)=>a+(r.h===r.a?2:3),0));assert.ok(table.every(r=>r.p===2*(n-1)));
 while(C.worldView(s).next.length){go('cup-open',{kind:C.worldView(s).next[0]});while(s.world.current.status!=='complete'){const phase=s.world.current.status;if(phase==='ready')cupMatches++;go(phase==='ready'?'cup-kickoff':phase==='live'?'cup-advance':'cup-next',phase==='report'?{}:{mode:'full',...(phase==='ready'?{assistantMode:'auto'}:{})});}}
 const youthMatches=s.academyEvolution.results.flat().length;assert.equal(youthMatches,n*(n-1));const cash=s.finance.balance;
 go('season');assert.equal(s.tier,summary.to);assert.equal(C.seasonNumber(s),y+1);const after=s.journey.divisions,old=new Map(beforeMembership.flatMap(d=>d.ids.map(id=>[id,d.tier]))),moved=after.flatMap(d=>d.ids.map(id=>[id,old.get(id),d.tier])).filter(x=>x[1]!==x[2]);assert.equal(moved.filter(x=>x[2]<x[1]).length,moved.filter(x=>x[2]>x[1]).length);assert.ok(moved.every(x=>Math.abs(x[1]-x[2])===1));assert.equal(new Set(after.flatMap(d=>d.ids)).size,old.size);
 C.validate(s);assert.equal(s.finance.balance,s.finance.openingCash+s.finance.entries.reduce((a,r)=>a+r.amount,0));const raw=C.pack(s),compact=Z.compress(raw);assert.equal(C.pack(C.unpack(raw)),raw);assert.equal(C.pack(C.unpack(Z.expand(compact))),raw);
 const row={country,seed,season:y,tier,teams:n,matches:seasonRows.length,cupMatches,youthMatches,manager:summary,table,moved,cash,saveBytes:Buffer.byteLength(raw),compactBytes:Buffer.byteLength(compact),hash:crypto.createHash('sha256').update(raw).digest('hex'),elapsedMs:Date.now()-t};seasons.push(row);
 fs.writeFileSync(path.join(out,'seasons.json'),JSON.stringify(seasons));fs.writeFileSync(path.join(out,'matches.json'),JSON.stringify(rows));console.log(JSON.stringify({country,seed,season:y,tier,rank:summary.rank,to:summary.to,matches:seasonRows.length,ms:row.elapsedMs}));
}
console.log(JSON.stringify({status:'PASS',country,seed,years,matches:rows.length,elapsedMs:Date.now()-start}));
