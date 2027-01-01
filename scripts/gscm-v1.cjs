'use strict';
// GSCM-01 candidate, NOT a runtime asset. Frozen WDI-derived 2024 snapshot,
// rounded to nearest thousand international dollars; no live data dependency.
// Source: https://data.worldbank.org/indicator/NY.GDP.PCAP.PP.CD (CC BY 4.0).
// Table transcription: https://www.worldometers.info/gdp/gdp-per-capita/?metric=ppp&region=worldwide&source=wb&year=2024
// KOS: World Bank 2024 17,890; SMR: World Bank 2023 78,810.
// ENG/SCO/WAL/NIR: UK proxy; GIB unavailable (neutral, NOT an invented GDP).
const PPP_K=Object.freeze({ROU:49,ENG:62,ESP:58,ITA:62,GER:74,FRA:63,POR:52,NED:86,BEL:74,TUR:46,CZE:57,GRE:44,POL:51,DEN:82,NOR:102,SUI:96,AUT:74,ISR:57,SCO:62,CRO:50,CYP:63,SRB:33,SWE:72,HUN:49,UKR:19,SVN:57,AZE:25,BUL:42,SVK:48,KAZ:41,MDA:19,ARM:23,IRL:133,BIH:25,LAT:43,FIN:65,FRO:82,KOS:18,ISL:84,MKD:27,GEO:28,BLR:33,LTU:55,ALB:27,MLT:70,LUX:156,MNE:34,WAL:62,EST:50,NIR:62,GIB:null,AND:75,SMR:79,RUS:47,BRA:22,ARG:30,URU:36,COL:22,CHI:36,MEX:26,USA:86,CAN:65,CRC:31,HON:7,MAR:10,EGY:19,RSA:15,NGA:9,ALG:18,JPN:52,KOR:61,CHN:27,KSA:71,IRN:20,AUS:72,NZL:56,FIJ:15,SOL:3,PNG:5});
const POLICY=Object.freeze({version:'gscm-v1-candidate',reservePeriods:6,developmentBase:18000,founderFactor:.85,rounding:500,squadSize:18});
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const avg=xs=>xs.reduce((a,b)=>a+b,0)/xs.length;
const roundUp=(v,unit)=>Math.ceil(v/unit)*unit;
const quality=d=>avg(d.clubs.map(t=>t.rating));
function buildModel(Catalog,F,Q){
 const countries=Catalog.countries,known=countries.map(c=>PPP_K[c.code]).filter(Number.isFinite);
 if(countries.length!==Object.keys(PPP_K).length||countries.some(c=>!Object.hasOwn(PPP_K,c.code)))throw Error('gscmCoverage');
 const nationalMean=avg(known),divisionMean=avg(countries.flatMap(c=>c.divisions.map(quality))),topMean=avg(countries.map(c=>quality(c.divisions[0])));
 const leagueCache=new Map(),clubCache=new Map(),founderCache=new Map();
 function quote(country,tier,rating,founder=false){
  const c=countries.find(c=>c.code===country),d=c?.divisions.find(d=>d.tier===tier);
  if(!d||!Number.isFinite(rating)||rating<15||rating>95)throw Error('gscmInput');
  const ppp=PPP_K[country],pppSource=ppp===null?'neutral-missing':['ENG','SCO','WAL','NIR'].includes(country)?'UK-2024-proxy':country==='SMR'?'WDI-2023':'WDI-2024-rounded';
  const economy=ppp===null?1:clamp(Math.pow(ppp/nationalMean,.25),.75,1.30);
  const divisionRating=quality(d),topRating=quality(c.divisions[0]);
  const league=clamp(.70*Math.pow(divisionRating/divisionMean,2)+.30*Math.pow(topRating/topMean,2),.55,1.90);
  const club=clamp(Math.pow(rating/divisionRating,1.2),.75,1.30),status=founder?POLICY.founderFactor:1;
  // Projected opening payroll uses the CURRENT engine's actual wage function
  // on the catalogue rating; not future or generated roster data.
  const payroll=POLICY.squadSize*Q.wage({ability:rating},{basicEdition:1});
  const operating=F.leagueTerms(tier,d.clubs.length+(founder?1:0)).operating;
  const expense=payroll+operating,reserve=POLICY.reservePeriods*expense;
  const developmentRaw=POLICY.developmentBase*economy*league*club*status;
  const capital=roundUp(reserve+developmentRaw,POLICY.rounding);
  return Object.freeze({version:POLICY.version,country,tier,rating,founder,pppK:ppp,pppSource,economy,league,club,status,divisionRating,topRating,payroll,operating,expense,reserve,development:capital-reserve,capital});
 }
 for(const c of countries){
  const d=c.divisions.at(-1),q=quote(c.code,d.tier,Math.min(...d.clubs.map(t=>t.rating)),true);
  founderCache.set(c.code,q);
  for(const l of c.divisions){
   const rows=l.clubs.map(t=>Object.freeze({id:t.id,...quote(c.code,l.tier,t.rating,false)}));
   for(const r of rows)clubCache.set(r.id,r);
   leagueCache.set(c.code+':'+l.tier,Object.freeze(rows));
  }
 }
 const founder=country=>{const q=founderCache.get(country);if(!q)throw Error('gscmCountry');return q;};
 const existing=(country,id)=>{const q=clubCache.get(id);if(!q||q.country!==country)throw Error('gscmClub');return q;};
 const league=(country,tier)=>{const q=leagueCache.get(country+':'+tier);if(!q)throw Error('gscmLeague');return q;};
 return Object.freeze({policy:POLICY,benchmarks:Object.freeze({nationalMean,divisionMean,topMean,known:known.length,countries:countries.length,divisions:leagueCache.size,clubs:clubCache.size}),quote,founder,existing,league,founders:()=>[...founderCache.values()],clubs:()=>[...clubCache.values()]});
}
module.exports=Object.freeze({PPP_K,POLICY,buildModel});
