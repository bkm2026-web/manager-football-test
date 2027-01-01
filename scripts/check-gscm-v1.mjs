import Loader from './gscm-candidate-engine.cjs';
const {baseline,candidate}=Loader.loadEngines(),G=candidate.model;
const pilots=[];
for(const country of ['ENG','ROU','ESP','GER','AND','SMR','CAN','BRA','NGA','GIB','SOL']){
 const opts={country,seed:42,manager:'Audit',name:'QA GSCM Opening',color:'#15803d'};
 const a=baseline.C.createCurrent(opts),b=candidate.C.createCurrent(opts),f=candidate.C.finance(b),q=G.founder(country),league=G.league(country,b.tier).map(x=>x.capital);
 pilots.push({country,tier:b.tier,old:a.finance.openingCash,new:q.capital,estimatedReserve:q.reserve,development:q.development,actualMonthly:f.periodExpense,actualRunway:Math.round(10*q.capital/f.periodExpense)/10,aiMin:Math.min(...league),aiMax:Math.max(...league),macro:q.pppSource,leagueRating:Math.round(q.divisionRating*10)/10});
}
console.log(JSON.stringify({version:G.policy.version,benchmarks:G.benchmarks,founders:G.founders(),clubs:G.clubs(),pilots},null,2));
