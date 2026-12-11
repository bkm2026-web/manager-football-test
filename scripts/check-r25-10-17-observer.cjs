// Verify that read-only telemetry has not changed career evolution.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(process.argv[2]||'.'),country=process.argv[3]||'AND',seed=17000,qa=path.resolve(process.argv[4]||'docs/r25-10-17-qa');
const C=require(path.join(root,'js/r23-career.js')),M=require(path.join(root,'js/r23-match.js'));
let s=C.create({country,seed,manager:'QA',name:'MFW League Audit',color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1,advancedDefaults:true});
const go=(type,p={})=>s=C.command(s,{type,...p});
if(!C.clubBasic(s).sponsor)go('club-sponsor',{plan:'local'});
go('plan',{plan:{...s.tactics,...M.advancedDefaults,mentality:'balanced',press:'balanced',tempo:'balanced'}});go('recommend');
const j=C.academy(s).players.find(v=>v.canPromote&&v.player.role!=='GK');if(j&&C.user(s).players.length<21)go('academy-promote',{id:j.player.id});
while(s.phase!=='complete'){const adopt=s.matchRealismVersion===1?{}:{matchRealism:1};if(C.fixture(s))go('kickoff',{mode:'full',assistantMode:'auto',...adopt});else go('bye',adopt);go('next');}
while(C.worldView(s).next.length){go('cup-open',{kind:C.worldView(s).next[0]});while(s.world.current.status!=='complete'){const phase=s.world.current.status;go(phase==='ready'?'cup-kickoff':phase==='live'?'cup-advance':'cup-next',phase==='report'?{}:{mode:'full',...(phase==='ready'?{assistantMode:'auto'}:{})});}}
go('season');const hash=crypto.createHash('sha256').update(C.pack(s)).digest('hex'),expected=JSON.parse(fs.readFileSync(path.join(qa,'runs',country+'-'+seed,'seasons.json')))[0].hash;assert.equal(hash,expected);console.log(JSON.stringify({country,seed,season:1,status:'PASS',hash,expected}));
