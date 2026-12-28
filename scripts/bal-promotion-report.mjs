// Treat an unfinished observation as censored, never as a made-up promotion.
export function firstPromotion(rows, tier) {
  const start = rows.findIndex(r=>r.tier===tier);
  if (start < 0) return {outcome:'unreached'};
  for (let i=start;i<rows.length;i++) {
    const {to} = rows[i];
    if (to !== tier) return {outcome:to < tier ? 'up' : 'down', years:i-start+1};
  }
  return {outcome:'open',years:rows.length-start};
}

export function promotionReport(runs,seasons) {
  const groups = new Map();
  for (const {country,mode,rows,error} of runs) {
    const key = country+'/'+mode;
    if (!groups.has(key)) groups.set(key,{country,mode,S1:0,S2:0,S3:0,later:0,open:0,relegations:0,errors:0});
    const group = groups.get(key);
    if (error || rows.length!==seasons) {group.errors++;continue;}
    const {outcome,years} = firstPromotion(rows,5);
    if (!['up','open'].includes(outcome)) throw Error('Traseu D5 invalid');
    group[outcome==='open' ? 'open' : years<=3 ? 'S'+years : 'later']++;
    group.relegations += rows.filter(r=>r.to>r.tier).length;
  }
  return [...groups.values()];
}

// A club relegated from a tier and later returning has a new spell. First
// entry for the founder and all annual transitions for AI have different bases.
export function divisionReport({runs,seasons}) {
  const groups = new Map();
  for (const {country,seed,mode,rows,error} of runs) {
    if (error || rows.length!==seasons) continue;
    const get = tier => {
      const key = [country,mode,tier].join('/');
      if (!groups.has(key)) groups.set(key,{country,mode,tier,founder:[],active:[],background:[]});
      return groups.get(key);
    };
    for(let tier=5;tier>=1;tier--) {
      const first = firstPromotion(rows,tier);
      if (first.outcome!=='unreached') get(tier).founder.push({seed,...first});
    }
    for (const r of rows) {
      if (r.ai.length!==99 || new Set(r.ai.map(c=>c.id)).size!==99)
        throw Error('Cluburi AI lipsă sau duplicate');
      const all = [...r.ai,r];
      for(let tier=5;tier>=1;tier--) {
        const group = get(tier), league = all.filter(t=>t.tier===tier);
        if (league.length!==20 || new Set(league.map(t=>t.rank)).size!==20 ||
            league.some(t=>!Number.isInteger(t.rank) || t.rank<1 || t.rank>20 || t.to!==(t.rank<=2 && tier>1 ? tier-1 : t.rank>=19 && tier<5 ? tier+1 : tier)))
          throw Error('Mișcare între divizii inconsistentă');
        const ai = league.filter(t=>t!==r);
        const data = tier===r.tier ? group.active : group.background;
        data.push({seed,season:r.season,clubs:ai.length,
          up:ai.filter(t=>t.to<t.tier).length,down:ai.filter(t=>t.to>t.tier).length,
          second:league.find(t=>t.rank===2).pts ?? r.points});
      }
    }
  }
  return [...groups.values()];
}

// Compare like with like at the start. In later seasons the clubs may already
// play in different divisions, so compare only time to first promotion.
export function pairedReport({runs,seasons}) {
  const starts = new Map();
  for (const {country,seed,mode,rows,error} of runs) {
    if (error || rows.length!==seasons) continue;
    const key = country+'/'+seed;
    if (!starts.has(key)) starts.set(key,{country,seed,profiles:{}});
    const group=starts.get(key);
    if (group.profiles[mode]) throw Error('Profil duplicat');
    const r=rows[0];
    const {outcome,years}=firstPromotion(rows,5);
    group.profiles[mode]={
      promotion:outcome==='up'?years:null,xi:r.xi,budget:r.budget,
      points:r.points,vsSecond:r.points-r.second,direct:r.headToHead,
      wages:r.wages,purchases:r.spend,investment:r.investment,
      recruits:r.signings.length,quality:r.signings.length?
        r.signings.reduce((a,b)=>a+b,0)/r.signings.length:null
    };
  }
  return [...starts.values()].filter(({profiles:p})=>p.staff && p.adaptive && p.bal06)
    .map(({country,seed,profiles})=>{
      const {staff,adaptive,bal06}=profiles;
      if ([adaptive,bal06].some(p=>p.xi!==staff.xi || p.budget!==staff.budget))
        throw Error('Starturi diferite pentru '+country+'/'+seed);
      return {country,seed,profiles,pointsFromPlan:adaptive.points-staff.points,
        pointsFromRetention:staff.points-bal06.points};
    });
}
