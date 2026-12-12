// AEII-02A experimental pure planner. QA/design only; not imported by the game.
// No state writes, matches, RNG, qualification decisions or new save schema.
const SEASON_DAYS=365,MIN_GAP=3,LEAGUE_START=6,VERSION=1;
function planSeason(input){
  if(!input||typeof input!=='object')throw new Error('calendarInput');
  const {season,leagueKey,clubs,worldEdition,domesticSuper}=input;
  if(!Number.isSafeInteger(season)||season<1||season>Math.floor(Number.MAX_SAFE_INTEGER/SEASON_DAYS)||
     typeof leagueKey!=='string'||!/^[A-Z]{2,4}:[1-9][0-9]*$/.test(leagueKey)||
     !Number.isSafeInteger(clubs)||clubs<2||clubs>120||
     typeof worldEdition!=='boolean'||typeof domesticSuper!=='boolean')throw new Error('calendarInput');
  const rounds=2*(clubs+clubs%2-1),offset=(season-1)*SEASON_DAYS;
  const id=(kind,round)=>kind==='league'?[season,'calendar',kind,leagueKey,round].join(':'):[season,'calendar',kind,round].join(':');
  const slot=(kind,round,requires=[])=>({id:id(kind,round),kind,round,requires:[...requires]});
  const national=Array.from({length:3},(_,i)=>slot('national',i+1,i?[id('national',i)]:[]));
  const continental=Array.from({length:7},(_,i)=>({...slot('continental',i+1,[i?id('continental',i):id('national',3)]),alternatives:['elite','federation','horizon','regional']}));
  const superCup=slot('super',1,[id('continental',7)]);
  const midseason=[...national,...continental,superCup];
  const shares=[12,20,28,34,42,50,58,66,74,82,90];
  const gaps=new Map();
  for(let i=0;i<midseason.length;i++){
    const after=Math.max(1,Math.min(rounds-1,Math.floor(rounds*shares[i]/100)));
    if(!gaps.has(after))gaps.set(after,[]);
    gaps.get(after).push(midseason[i]);
  }
  const order=[];
  for(let i=1;i<=rounds;i++){
    order.push(slot('league',i,i>1?[id('league',i-1)]:domesticSuper?[id('national-super',1)]:[]));
    order.push(...(gaps.get(i)||[]));
  }
  // Existing global prerequisites must be resolved, even when the managed
  // club has been eliminated. These are reserved windows, not entrants.
  for(let i=1;i<=3;i++)order.push(slot('intercontinental',i,i>1?[id('intercontinental',i-1)]:[id('super',1),id('league',rounds)]));
  if(worldEdition)for(let i=1;i<=7;i++)order.push(slot('club-world',i,[i>1?id('club-world',i-1):id('intercontinental',3)]));
  const minimumEnd=LEAGUE_START+MIN_GAP*(order.length-1);
  if(minimumEnd>SEASON_DAYS)throw new Error('calendarCapacity');
  // Seven days is preferred between uninterrupted league rounds; midweek
  // cups prefer 3 then 4. Distribute any scarce extra days proportionally
  // across all gaps, preserving the hard minimum and deterministic order.
  const extras=order.slice(1).map((next,i)=>{
    const prior=order[i];
    return (prior.kind==='league'&&next.kind==='league'?7:prior.kind==='league'?3:4)-MIN_GAP;
  });
  const wanted=extras.reduce((a,b)=>a+b,0),budget=Math.min(wanted,SEASON_DAYS-minimumEnd);
  let cumulative=0,day=LEAGUE_START;
  const windows=order.map((entry,i)=>{
    if(i){
      const previous=cumulative;cumulative+=extras[i-1];
      day+=MIN_GAP+(wanted?Math.floor(cumulative*budget/wanted)-Math.floor(previous*budget/wanted):0);
    }
    return {...entry,day:offset+day,seasonDay:day,status:'reserved',fixture:null,result:null};
  });
  if(domesticSuper)windows.unshift({...slot('national-super',1),day:offset+1,seasonDay:1,status:'reserved',fixture:null,result:null});
  return {version:VERSION,season,leagueKey,clubs,rounds,worldEdition,domesticSuper,minimumGap:MIN_GAP,windows};
}
export {planSeason};
