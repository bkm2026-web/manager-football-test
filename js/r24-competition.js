/* Competition Basic: opt-in edition, persistent national division standings. */
(function(root,factory){const n=typeof module!=='undefined'&&module.exports;const api=factory(n?require('./r23-catalog.js'):root.MFR23Catalog);if(n)module.exports=api;else root.MFWCompetition=api;})(globalThis,function(Catalog){
'use strict';
const VERSION=1;
const season=s=>s.journey?.season||1;
const country=s=>Catalog.forCareer(s).find(c=>c.code===s.country);
const enabled=(s,year=season(s))=>!!s.competitionBasic&&year>=s.competitionBasic.openingSeason;
const boundary=s=>!!s.marketBasic&&!s.competitionBasic&&s.phase==='ready'&&s.round===0&&!s.world?.current;
function enable(s){if(!boundary(s))throw Error('competitionBoundary');s.competitionBasic={version:VERSION,openingSeason:season(s),seasons:[]};}
// The foreign tables are actual results of the deterministic fast league simulator.
// Store stable club IDs + W/D/GF/GA; P, L and points are derived losslessly.
function encode(c,rows){return rows.map(r=>[r.id,r.w,r.d,r.gf,r.ga]);}
function decode(c,rows){const clubs=new Map(c.divisions.flatMap(d=>d.clubs.map(t=>[t.id,t.name]))),p=2*(rows.length-1);return rows.map(([id,w,d,gf,ga])=>({id,name:clubs.get(id),p,w,d,l:p-w-d,gf,ga,pts:3*w+d}));}
// R25.8: foreign pyramids share the existing top-tier archive; only lower tiers are new.
// Membership is a deterministic projection of completed tables, never an extra mutable roster.
const worldActive=(s,year=season(s))=>!!s.worldAdvanced&&year>=s.worldAdvanced.openingSeason;
const worldBoundary=s=>s.basicEdition===1&&!!s.competitionBasic&&!s.worldAdvanced&&s.phase==='ready'&&s.round===0&&!s.world?.current;
function enableWorld(s){if(!worldBoundary(s))throw Error('worldBoundary');s.worldAdvanced={version:1,openingSeason:season(s),seasons:[]};}
const initialMembership=c=>c.divisions.map(d=>({tier:d.tier,ids:d.clubs.map(t=>t.id)}));
const movementPlaces=(a,b)=>Math.min(2,Math.floor(a/3),Math.floor(b/3));
function movementCount(ds,i){return movementPlaces(ds[i].ids.length,ds[i+1].ids.length);}
function move(ds,rows){if(ds.length===1)return ds;const destinations=new Map();for(let i=0;i<ds.length-1;i++){const k=movementCount(ds,i);if(!k)continue;for(const r of rows[i].slice(-k))destinations.set(r[0],ds[i+1].tier);for(const r of rows[i+1].slice(0,k))destinations.set(r[0],ds[i].tier);}const next=ds.map(d=>({tier:d.tier,ids:[]})),byTier=new Map(next.map(d=>[d.tier,d]));for(const d of ds)for(const id of d.ids)byTier.get(destinations.get(id)||d.tier).ids.push(id);return next;}
function worldMembership(s,c,year=season(s)){let ds=initialMembership(c);if(!worldActive(s,year))return ds;const opening=s.worldAdvanced.openingSeason,offset=opening-s.competitionBasic.openingSeason;for(let i=0;i<year-opening;i++){const a=s.competitionBasic.seasons[offset+i],b=s.worldAdvanced.seasons[i];if(!a||!b)throw Error('worldState');ds=move(ds,[a.foreign[c.code],...(b.lower[c.code]||[])]);}return ds;}
// EVO-01b · The D1 entry list for a new season follows from only the
// preceding D1 and D2 tables. Avoid replaying an entire pyramid per recruit.
function foreignD1Intakes(s,c,id,through){
 const top=c.divisions[0],places=movementPlaces(top.clubs.length,c.divisions[1]?.clubs.length??0);
 const founder=top.clubs.some(t=>t.id===id);
 let history='';
 for(let year=2;year<=through;year++){
  if(!worldActive(s,year)||year<=s.worldAdvanced.openingSeason){
   history+=founder?'1':'0';
   continue;
  }
  const i=year-1;
  const first=s.competitionBasic.seasons[i-s.competitionBasic.openingSeason]?.foreign[c.code];
  const second=s.worldAdvanced.seasons[i-s.worldAdvanced.openingSeason]?.lower[c.code]?.[0];
  if(!first||!second)throw Error('worldState');
  const rank=first.findIndex(r=>r[0]===id);
  const stayed=rank>=0&&rank<first.length-places;
  let promoted=false;
  for(let j=0;!stayed&&j<places;j++)if(second[j]?.[0]===id)promoted=true;
  history+=stayed||promoted?'1':'0';
 }
 return history;
}
function foreignClubs(s,c,tier=1,year=season(s)){const ds=worldMembership(s,c,year),d=ds.find(x=>x.tier===tier);if(!d)return [];const all=new Map(c.divisions.flatMap(x=>x.clubs.map(t=>[t.id,t])));return d.ids.map(id=>all.get(id));}
// Ephemeral lookup for one chronological history validation. No cache survives a state or validation.
function foreignLookup(s){const cursors=new Map();return (c,tier,year)=>{let v=cursors.get(c.code);if(!v||year<v.year){v={year,ds:worldMembership(s,c,year),all:v?.all||new Map(c.divisions.flatMap(x=>x.clubs.map(t=>[t.id,t])))};cursors.set(c.code,v);}else if(year>v.year){if(worldActive(s,year)){const opening=s.worldAdvanced.openingSeason,offset=opening-s.competitionBasic.openingSeason;for(let i=Math.max(v.year,opening)-opening;i<year-opening;i++){const a=s.competitionBasic.seasons[offset+i],b=s.worldAdvanced.seasons[i];if(!a||!b)throw Error('worldState');v.ds=move(v.ds,[a.foreign[c.code],...(b.lower[c.code]||[])]);}}v.year=year;}const d=v.ds.find(x=>x.tier===tier);return d?d.ids.map(id=>v.all.get(id)):[];};}
function record(s,ds,ranked,foreignTable){if(!enabled(s))return;const x=s.competitionBasic;const foreign={},lower={};for(const c of Catalog.forCareer(s)){if(c.code===s.country)continue;const ds=worldMembership(s,c),all=new Map(c.divisions.flatMap(x=>x.clubs.map(t=>[t.id,t]))),rank=d=>encode(c,foreignTable(c,d.tier,d.ids.map(id=>all.get(id))));foreign[c.code]=rank(ds[0]);if(worldActive(s)&&ds.length>1)lower[c.code]=ds.slice(1).map(rank);}x.seasons.push({season:season(s),divisions:ds.map((d,i)=>({tier:d.tier,table:ranked[i].map(r=>({...r}))})),foreign});if(worldActive(s))s.worldAdvanced.seasons.push({season:season(s),lower});}
function archivedTable(s,code,year,tier=1){const a=s.competitionBasic,candidate=a?.seasons[year-a.openingSeason],y=candidate?.season===year?candidate:a?.seasons.find(y=>y.season===year);if(!y)return null;if(code===s.country)return y.divisions.find(d=>d.tier===tier)?.table||null;const c=Catalog.forCareer(s).find(c=>c.code===code);if(!c)return null;const rows=tier===1?y.foreign?.[code]:worldActive(s,year)?s.worldAdvanced.seasons[year-s.worldAdvanced.openingSeason]?.lower?.[code]?.[tier-2]:null;return rows?decode(c,rows):null;}
function worldSummary(s){if(!s.worldAdvanced)return null;const now=season(s),w=s.worldAdvanced,foreign=Catalog.forCareer(s).filter(c=>c.code!==s.country);let lastPromotions=0,lastRelegations=0;if(now>w.openingSeason){const index=now-1-w.openingSeason,a=s.competitionBasic.seasons[now-1-s.competitionBasic.openingSeason],b=w.seasons[index];if(!a||!b)throw Error('worldState');for(const c of foreign){if(c.divisions.length===1)continue;const before=worldMembership(s,c,now-1),after=move(before,[a.foreign[c.code],...(b.lower[c.code]||[])]),dest=new Map();for(const d of after)for(const id of d.ids)dest.set(id,d.tier);for(const d of before)for(const id of d.ids){const tier=dest.get(id);if(tier<d.tier)lastPromotions++;if(tier>d.tier)lastRelegations++;}}}return {openingSeason:w.openingSeason,completedSeasons:w.seasons.length,associations:Catalog.forCareer(s).length,divisions:Catalog.forCareer(s).reduce((n,c)=>n+c.divisions.length,0),clubs:1+Catalog.forCareer(s).reduce((n,c)=>n+c.divisions.reduce((m,d)=>m+d.clubs.length,0),0),lastPromotions,lastRelegations};}

const integer=n=>Number.isSafeInteger(n)&&n>=0;
function validate(s){if(s.competitionBasic===undefined){if(s.worldAdvanced!==undefined)throw Error('worldState');return;}const x=s.competitionBasic,now=season(s),c=country(s),fail=()=>{throw Error('competitionState');};if(!s.marketBasic||!x||x.version!==VERSION||!integer(x.openingSeason)||x.openingSeason<s.marketBasic.openingSeason||x.openingSeason>now||!Array.isArray(x.seasons)||x.seasons.length!==now-x.openingSeason)fail();
 const clubs=new Map(c.divisions.flatMap(d=>d.clubs.map(t=>[t.id,t.name])));clubs.set(s.clubId,s.teams.find(t=>t.id===s.clubId).name);
 // Static membership is shared across this validation pass, never across save revisions.
 const w=s.worldAdvanced;if(w!==undefined&&(!s.basicEdition||!w||w.version!==1||!integer(w.openingSeason)||w.openingSeason<x.openingSeason||w.openingSeason>now||!Array.isArray(w.seasons)||w.seasons.length!==now-w.openingSeason||Object.keys(w).length!==3))fail();
 // The validation path needs only membership, not the ordered club arrays used
 // by the public simulator. Build one dense index per association for this
 // pass, and update it from the same promotion/relegation rows after checks.
 // No unchecked state or cache survives the validation.
 const foreignCatalog=x.seasons.length?Catalog.forCareer(s).filter(c=>c.code!==s.country).map(c=>{
  const index=new Map(),tiers=[],sizes=c.divisions.map(d=>d.clubs.length);
  for(const d of c.divisions)for(const t of d.clubs){index.set(t.id,tiers.length);tiers.push(d.tier);}
  return {c,index,tiers,seen:new Array(tiers.length).fill(0),sizes};
 }):[];
 const lowerCount=foreignCatalog.reduce((n,e)=>n+(e.sizes.length>1?1:0),0);
 const checkRows=(rows,entry,j,stamp)=>{const n=entry.sizes[j],p=2*(n-1),tier=entry.c.divisions[j].tier;if(!Array.isArray(rows)||rows.length!==n)fail();let gf=0,ga=0,w=0,l=0,d=0,prevPts=Infinity,prevDiff=0,prevGoals=0;for(const r of rows){if(!Array.isArray(r)||r.length!==5||!integer(r[1])||!integer(r[2])||!integer(r[3])||!integer(r[4])||r[1]+r[2]>p)fail();const idx=entry.index.get(r[0]);if(idx===undefined||entry.tiers[idx]!==tier||entry.seen[idx]===stamp)fail();entry.seen[idx]=stamp;const pts=3*r[1]+r[2],diff=r[3]-r[4];if(prevPts<pts||prevPts===pts&&(prevDiff<diff||prevDiff===diff&&prevGoals<r[3]))fail();prevPts=pts;prevDiff=diff;prevGoals=r[3];w+=r[1];d+=r[2];l+=p-r[1]-r[2];gf+=r[3];ga+=r[4];}if(gf!==ga||w!==l||d%2)fail();};
 const updateMembership=(entry,top,lower)=>{const {c,index,tiers,sizes}=entry;for(let j=0;j<sizes.length-1;j++){const k=Math.min(2,Math.floor(sizes[j]/3),Math.floor(sizes[j+1]/3));if(!k)continue;const a=j===0?top:lower[j-1],b=lower[j];for(let q=0;q<k;q++){tiers[index.get(a[a.length-k+q][0])]=c.divisions[j+1].tier;tiers[index.get(b[q][0])]=c.divisions[j].tier;}}};

 for(let i=0;i<x.seasons.length;i++){const y=x.seasons[i];if(y?.season!==x.openingSeason+i||!Array.isArray(y.divisions)||y.divisions.length!==c.divisions.length)fail();const seen=new Set(),h=s.journey.history[y.season-1];let own=null;
  for(let j=0;j<y.divisions.length;j++){const d=y.divisions[j],n=c.divisions[j].clubs.length+(j===c.divisions.length-1?1:0);if(d?.tier!==j+1||!Array.isArray(d.table)||d.table.length!==n)fail();let gf=0,ga=0,w=0,l=0,draw=0;for(let k=0;k<n;k++){const r=d.table[k];if(!r||!clubs.has(r.id)||seen.has(r.id)||r.name!==clubs.get(r.id)||!['p','w','d','l','gf','ga','pts'].every(a=>integer(r[a]))||r.p!==2*(n-1)||r.p!==r.w+r.d+r.l||r.pts!==3*r.w+r.d)fail();const prev=d.table[k-1];if(prev&&(prev.pts<r.pts||prev.pts===r.pts&&prev.gf-prev.ga<r.gf-r.ga||prev.pts===r.pts&&prev.gf-prev.ga===r.gf-r.ga&&prev.gf<r.gf))fail();seen.add(r.id);gf+=r.gf;ga+=r.ga;w+=r.w;l+=r.l;draw+=r.d;if(r.id===s.clubId)own={tier:d.tier,rank:k+1,...r};}if(gf!==ga||w!==l||draw%2)fail();}
  const foreign=y.foreign,advanced=worldActive(s,y.season),snapshot=advanced?w.seasons[y.season-w.openingSeason]:null;if(!foreign||Object.keys(foreign).length!==Catalog.forCareer(s).length-1)fail();if(advanced&&(!snapshot||snapshot.season!==y.season||Object.keys(snapshot).length!==2||!snapshot.lower||Object.keys(snapshot.lower).length!==lowerCount))fail();
  for(const entry of foreignCatalog){const {c,sizes}=entry,top=foreign[c.code],stamp=i+1;checkRows(top,entry,0,stamp);if(advanced){const lower=c.divisions.length>1?snapshot.lower[c.code]:[];if(!Array.isArray(lower)||lower.length!==sizes.length-1)fail();for(let j=1;j<sizes.length;j++)checkRows(lower[j-1],entry,j,stamp);updateMembership(entry,top,lower);}}

  if(!(s.world?.history||[]).some(r=>r.season===y.season&&r.kind==='national'))fail();
  if(seen.size!==clubs.size||!own||own.tier!==h.tier||own.rank!==h.rank||own.pts!==h.points||own.gf!==h.gf||own.ga!==h.ga)fail();
  // Check that the recorded results generate the next season's exact division membership.
  const expected=y.divisions.map(d=>({tier:d.tier,ids:d.table.map(r=>r.id)})),moves=new Map();for(let j=0;j<expected.length-1;j++){const a=expected[j],b=expected[j+1],k=Math.min(2,Math.floor(a.ids.length/3),Math.floor(b.ids.length/3));if(k){for(const id of a.ids.slice(-k))moves.set(id,b.tier);for(const id of b.ids.slice(0,k))moves.set(id,a.tier);}}
  const next=x.seasons[i+1]?.divisions.map(d=>({tier:d.tier,ids:d.table.map(r=>r.id)}))||s.journey.divisions;for(const d of expected)for(const id of d.ids)if(!next.find(n=>n.tier===(moves.get(id)||d.tier))?.ids.includes(id))fail();
 }
}
function view(s,divisions){return enabled(s)?{openingSeason:s.competitionBasic.openingSeason,divisions:divisions.map(d=>({tier:d.tier,ids:d.ids.slice()})),seasons:s.competitionBasic.seasons.map(y=>({season:y.season,divisions:JSON.parse(JSON.stringify(y.divisions))}))}:null;}
return Object.freeze({VERSION,enabled,boundary,enable,record,archivedTable,validate,view,worldActive,worldBoundary,enableWorld,worldMembership,foreignD1Intakes,foreignClubs,foreignLookup,worldSummary});
});
