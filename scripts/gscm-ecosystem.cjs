'use strict';
// GSCM-03 candidate only. No runtime asset or save-policy migration.
// Nation factors are frozen for contract/fee replay; league factors use the
// archived tier of each settled period. All amounts are integer EUR.
const VERSION='gscm-v2-ecosystem-candidate';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function buildPolicy(engine){
 const {Catalog,model}=engine,nations=new Map(),leagues=new Map();
 for(const c of Catalog.countries){
  const first=c.divisions[0],top=model.quote(c.code,first.tier,first.clubs[0].rating),E=top.economy;
  const commercial=clamp(.65*E+.35*Math.sqrt(top.league),.78,1.30);
  const cost=clamp(.65+.35*E,.90,1.11);
  const transfer=clamp(.65+.35*E*top.league,.80,1.40);
  const n=Object.freeze({country:c.code,economy:E,commercial,cost,transfer,macroSource:top.pppSource});
  nations.set(c.code,n);
  for(const d of c.divisions){
   const L=model.quote(c.code,d.tier,d.clubs[0].rating).league;
   leagues.set(c.code+':'+d.tier,Object.freeze({...n,tier:d.tier,league:L,central:clamp(.70+.30*E*L,.85,1.40)}));
  }
 }
 const nation=country=>{const n=nations.get(country);if(!n)throw Error('gscmNation');return n;};
 const profile=(country,tier)=>{const l=leagues.get(country+':'+tier);if(!l)throw Error('gscmTier');return l;};
 const monetary=(amount,factor)=>{if(!Number.isFinite(amount)||amount<0)throw Error('gscmAmount');return Math.round(amount*factor);};
 // Omitted country is only for legacy pure helper calls and GSCM-01 reserve quote.
 const scaled=(amount,country,key)=>monetary(amount,country===undefined?1:nation(country)[key]);
 const central=(amount,country,tier)=>monetary(amount,country===undefined?1:profile(country,tier).central);
 return Object.freeze({version:VERSION,nation,profile,nations:()=>[...nations.values()],leagues:()=>[...leagues.values()],central,commercial:(amount,country)=>scaled(amount,country,'commercial'),cost:(amount,country)=>scaled(amount,country,'cost'),transfer:(amount,country)=>scaled(amount,country,'transfer')});
}
function transform(name,source){
 let s=source;
 const edit=(a,b)=>{if(!s.includes(a)||s.indexOf(a)!==s.lastIndexOf(a))throw Error('gscmEcosystemHook '+name+' '+a.slice(0,90));s=s.replace(a,b);};
 const all=(a,b,count)=>{if(s.split(a).length-1!==count)throw Error('gscmEcosystemCount '+name+' '+a);s=s.replaceAll(a,b);};
 if(name==='r24-finance'){
  edit('function leagueTerms(tier,clubs,upkeep=0){const factor=Math.max(0,4-tier),base=OPERATIONS+100*factor;return {income:1400+25*Math.max(0,14-(clubs-1))+125*factor,operating:base+upkeep,base,upkeep};}',
   'function leagueTerms(tier,clubs,upkeep=0,s){const factor=Math.max(0,4-tier),base=ECON.cost(OPERATIONS+100*factor,s?.country);return {income:ECON.central(1400+25*Math.max(0,14-(clubs-1))+125*factor,s?.country,tier),operating:base+upkeep,base,upkeep};}');
  edit('core=leagueTerms(tier,clubs,upkeep),commercial=', 'core=leagueTerms(tier,clubs,upkeep,s),commercial=');
  edit('return leagueTerms(league.tier,league.clubs,upkeep(day));','return leagueTerms(league.tier,league.clubs,upkeep(day),s);');
  edit('const prize=(r,s)=>s?.basicEdition?500+200*(r.clubs-r.rank):1000+500*(r.clubs-r.rank);','const prize=(r,s)=>{const amount=s?.basicEdition?500+200*(r.clubs-r.rank):1000+500*(r.clubs-r.rank);return ECON.central(amount,s?.country,r.tier??s?.tier);};');
  edit('const ticket=2*Math.min(c.capacity,c.supporters)+(c.services?.level?c.services.perHome:0);','const ticket=ECON.commercial(2*Math.min(c.capacity,c.supporters),s.country)+(c.services?.level?c.services.perHome:0);');
  edit('H.pendingUpkeep(c,d)','H.pendingUpkeep(c,d,s)');
 }else if(name==='r24-club'){
  edit('const upkeepRates=Object.freeze({stadium:35,academy:20,training:20,medical:20,coach:25,physio:25,scout:25,services:15});','const upkeepRates=Object.freeze({stadium:35,academy:20,training:20,medical:20,coach:25,physio:25,scout:25,services:15});\nconst upkeepRate=(k,s)=>ECON.cost(upkeepRates[k],s?.country);');
  edit('upkeepRates[e.target]','upkeepRate(e.target,s)');
  edit('const offer=(plan,reputation,s)=>','const rawOffer=(plan,reputation,s)=>');
  edit("const int=(n,a,b)=>", "const offer=(plan,reputation,s)=>{const o=rawOffer(plan,reputation,s),scale=x=>ECON.commercial(x,s?.country);return {...o,period:scale(o.period),win:scale(o.win),...(o.attendanceCap!==undefined?{attendanceCap:scale(o.attendanceCap)}:{})};};\nconst int=(n,a,b)=>");
  edit('const attendanceReceipt=attendance=>Math.floor(Math.min(500,attendance)/4);','const attendanceReceipt=(attendance,s)=>ECON.commercial(Math.floor(Math.min(500,attendance)/4),s?.country);');
  edit('const serviceReceipt=attendance=>Math.floor(Math.min(500,attendance)/4);','const serviceReceipt=(attendance,s)=>ECON.commercial(Math.floor(Math.min(500,attendance)/4),s?.country);');
  edit("gate:gateReceipt(initialSupporters(tier),capacity(initialLevels()),ticketPrice(s)),sponsor:", "gate:ECON.commercial(gateReceipt(initialSupporters(tier),capacity(initialLevels()),ticketPrice(s)),s?.country),sponsor:");
  edit('function stadiumProjection(seats,fans,ticket,cost,nextSeats=seats*2){const gain=demand=>(Math.min(nextSeats,demand)-Math.min(seats,demand))*ticket;', 'function stadiumProjection(seats,fans,ticket,cost,nextSeats=seats*2,s){const gain=demand=>ECON.commercial(Math.min(nextSeats,demand)*ticket,s?.country)-ECON.commercial(Math.min(seats,demand)*ticket,s?.country);');
  edit('const price=(k,l)=>specs[k].cost*2**(l[k]-specs[k].initial);','const price=(k,l,s)=>ECON.cost(specs[k].cost*2**(l[k]-specs[k].initial),s?.country);');
  edit('const upgradeCost=(k,n,to)=>rangeSum(n,to,i=>price(k,{[k]:i}));','const upgradeCost=(k,n,to,s)=>rangeSum(n,to,i=>price(k,{[k]:i},s));');
  edit('upgradeCost(k,levels[k],e.level)','upgradeCost(k,levels[k],e.level,s)');
  edit('price(k,levels)','price(k,levels,s)');
  edit('upgradeCost(k,c.levels[k],to)','upgradeCost(k,c.levels[k],to,s)');
  edit('upgradeCost(k,level,to)','upgradeCost(k,level,to,s)');
  edit('fee:[600,900,900][i],wage:[20,35,35][i]','fee:ECON.cost([600,900,900][i],s.country),wage:ECON.cost([20,35,35][i],s.country)');
  edit('fee:[450,750][i],wage:[15,30][i]','fee:ECON.cost([450,750][i],s.country),wage:ECON.cost([15,30][i],s.country)');
  edit("const academyCost=level=>price('academy',{academy:level}),academyUpkeep=level=>(level-1)*upkeepRates.academy;","const academyCost=(level,s)=>price('academy',{academy:level},s),academyUpkeep=(level,s)=>(level-1)*upkeepRate('academy',s);");
  edit("income:attendance*ticket};add('gate:'+e.id,e.day,'gate',attendance*ticket);","income:ECON.commercial(attendance*ticket,s.country)};add('gate:'+e.id,e.day,'gate',lastAttendance.income);");
  edit('const amount=serviceReceipt(attendance);','const amount=serviceReceipt(attendance,s);');
  edit('const amount=attendanceReceipt(attendance);','const amount=attendanceReceipt(attendance,s);');
  edit('serviceReceipt(Math.min(capacity(m.levels),m.fans)),perCup=serviceReceipt(Math.min(capacity(m.levels),Math.floor(m.fans*1.25))),cost=specs.services.cost,upkeep=upkeepRates.services;', "serviceReceipt(Math.min(capacity(m.levels),m.fans),s),perCup=serviceReceipt(Math.min(capacity(m.levels),Math.floor(m.fans*1.25)),s),cost=price('services',{services:0},s),upkeep=upkeepRate('services',s);");
  edit('(to===null?0:to-level)*upkeepRates[k],downUpkeep:(down===null?0:level-down)*upkeepRates[k]', '(to===null?0:to-level)*upkeepRate(k,s),downUpkeep:(down===null?0:level-down)*upkeepRate(k,s)');
  edit('function pendingUpkeep(c,dueDay){','function pendingUpkeep(c,dueDay,s){');
  edit('*upkeepRates[p.target]:0)','*upkeepRate(p.target,s):0)');
  edit("x.plan==='attendance'?attendanceReceipt(attendance):0","x.plan==='attendance'?attendanceReceipt(attendance,s):0");
  edit('ticketPrice(s),stadium.cost,nextCapacity):null','ticketPrice(s),stadium.cost,nextCapacity,s):null');
 }else if(name==='r24-squad'){
  edit('Math.round(q/2+(version===2?Math.max(0,q-44)*.22:0))','ECON.cost(Math.round(q/2+(version===2?Math.max(0,q-44)*.22:0)),s?.country)');
 }else if(name==='r24-market'){
  edit('Math.round(base*ageFactor*(1+Math.max(0,upside)*.025)/50)*50','Math.round(ECON.transfer(Math.round(base*ageFactor*(1+Math.max(0,upside)*.025)),s?.country)/50)*50');
  all('H.academyUpkeep(level)','H.academyUpkeep(level,s)',3);
  all('H.academyUpkeep(level+1)','H.academyUpkeep(level+1,s)',2);
  edit('H.academyCost(level)','H.academyCost(level,s)');
  edit('const scoutConfig=(mode,level)=>','const scoutConfig=(mode,level,s)=>');
  edit('return m?{cost:m.cost,days:', 'return m?{cost:ECON.cost(m.cost,s?.country),days:');
  edit('scoutConfig(k,level)','scoutConfig(k,level,s)');
  edit('scoutConfig(a.mode,level)','scoutConfig(a.mode,level,s)');
  edit('scoutConfig(r.mode,r.level)','scoutConfig(r.mode,r.level,s)');
 }else if(name==='r23-career'){
  edit("F.clubProjection(s,tier,clubs,day,t.players.reduce((n,p)=>n+Q.wage(p,s),0))","F.clubProjection({basicEdition:s.basicEdition,balanceVersion:s.balanceVersion,country:code},tier,clubs,day,t.players.reduce((n,p)=>n+Q.wage(p,{basicEdition:s.basicEdition,country:code}),0))");
 }
 return s;
}
function extension(engine){return {policy:buildPolicy(engine),transform};}
module.exports=Object.freeze({VERSION,buildPolicy,transform,extension});
