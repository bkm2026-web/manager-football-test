/* Competition Basic: opt-in edition, persistent national division standings. */
(function(root,factory){const n=typeof module!=='undefined'&&module.exports;const api=factory(n?require('./r23-catalog.js'):root.MFR23Catalog);if(n)module.exports=api;else root.MFWCompetition=api;})(globalThis,function(Catalog){
'use strict';
const VERSION=1;
const season=s=>s.journey?.season||1;
const country=s=>Catalog.countries.find(c=>c.code===s.country);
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
function movementCount(ds,i){return Math.min(2,Math.floor(ds[i].ids.length/3),Math.floor(ds[i+1].ids.length/3));}
function move(ds,rows){const destinations=new Map();for(let i=0;i<ds.length-1;i++){const k=movementCount(ds,i);if(!k)continue;for(const r of rows[i].slice(-k))destinations.set(r[0],ds[i+1].tier);for(const r of rows[i+1].slice(0,k))destinations.set(r[0],ds[i].tier);}const next=ds.map(d=>({tier:d.tier,ids:[]}));for(const d of ds)for(const id of d.ids)next.find(x=>x.tier===(destinations.get(id)||d.tier)).ids.push(id);return next;}
function worldMembership(s,c,year=season(s)){let ds=initialMembership(c);if(!worldActive(s,year))return ds;const opening=s.worldAdvanced.openingSeason,offset=opening-s.competitionBasic.openingSeason;for(let i=0;i<year-opening;i++){const a=s.competitionBasic.seasons[offset+i],b=s.worldAdvanced.seasons[i];if(!a||!b)throw Error('worldState');ds=move(ds,[a.foreign[c.code],...(b.lower[c.code]||[])]);}return ds;}
function foreignClubs(s,c,tier=1,year=season(s)){const ds=worldMembership(s,c,year),d=ds.find(x=>x.tier===tier);if(!d)return [];const all=new Map(c.divisions.flatMap(x=>x.clubs.map(t=>[t.id,t])));return d.ids.map(id=>all.get(id));}
function record(s,ds,ranked,foreignTable){if(!enabled(s))return;const x=s.competitionBasic;const foreign={},lower={};for(const c of Catalog.countries){if(c.code===s.country)continue;foreign[c.code]=encode(c,foreignTable(c,1));if(worldActive(s)&&c.divisions.length>1)lower[c.code]=c.divisions.slice(1).map(d=>encode(c,foreignTable(c,d.tier)));}x.seasons.push({season:season(s),divisions:ds.map((d,i)=>({tier:d.tier,table:ranked[i].map(r=>({...r}))})),foreign});if(worldActive(s))s.worldAdvanced.seasons.push({season:season(s),lower});}
function archivedTable(s,code,year,tier=1){const y=s.competitionBasic?.seasons.find(y=>y.season===year);if(!y)return null;if(code===s.country)return y.divisions.find(d=>d.tier===tier)?.table||null;const c=Catalog.countries.find(c=>c.code===code);if(!c)return null;const rows=tier===1?y.foreign?.[code]:worldActive(s,year)?s.worldAdvanced.seasons[year-s.worldAdvanced.openingSeason]?.lower?.[code]?.[tier-2]:null;return rows?decode(c,rows):null;}
function worldSummary(s){if(!s.worldAdvanced)return null;const now=season(s),w=s.worldAdvanced,foreign=Catalog.countries.filter(c=>c.code!==s.country);const movements=foreign.flatMap(c=>{const before=worldMembership(s,c,now-1),after=worldMembership(s,c,now);if(now===w.openingSeason)return [];return before.flatMap(d=>d.ids.map(id=>({country:c.code,id,from:d.tier,to:after.find(x=>x.ids.includes(id)).tier}))).filter(x=>x.from!==x.to);});return {openingSeason:w.openingSeason,completedSeasons:w.seasons.length,associations:Catalog.countries.length,divisions:Catalog.countries.reduce((n,c)=>n+c.divisions.length,0),clubs:1+Catalog.countries.reduce((n,c)=>n+c.divisions.reduce((m,d)=>m+d.clubs.length,0),0),lastPromotions:movements.filter(x=>x.to<x.from).length,lastRelegations:movements.filter(x=>x.to>x.from).length};}

const integer=n=>Number.isSafeInteger(n)&&n>=0;
function validate(s){if(s.competitionBasic===undefined){if(s.worldAdvanced!==undefined)throw Error('worldState');return;}const x=s.competitionBasic,now=season(s),c=country(s),fail=()=>{throw Error('competitionState');};if(!s.marketBasic||!x||x.version!==VERSION||!integer(x.openingSeason)||x.openingSeason<s.marketBasic.openingSeason||x.openingSeason>now||!Array.isArray(x.seasons)||x.seasons.length!==now-x.openingSeason)fail();
 const clubs=new Map(c.divisions.flatMap(d=>d.clubs.map(t=>[t.id,t.name])));clubs.set(s.clubId,s.teams.find(t=>t.id===s.clubId).name);
 // Static membership is shared across this validation pass, never across save revisions.
 const w=s.worldAdvanced;if(w!==undefined&&(!s.basicEdition||!w||w.version!==1||!integer(w.openingSeason)||w.openingSeason<x.openingSeason||w.openingSeason>now||!Array.isArray(w.seasons)||w.seasons.length!==now-w.openingSeason||Object.keys(w).length!==3))fail();
 const foreignCatalog=x.seasons.length?Catalog.countries.filter(c=>c.code!==s.country).map(c=>({c,ds:initialMembership(c)})):[];
 const checkRows=(rows,ids)=>{const n=ids.length,p=2*(n-1),allowed=new Set(ids);if(!Array.isArray(rows)||rows.length!==n)fail();let gf=0,ga=0,w=0,l=0,d=0,prevPts=Infinity,prevDiff=0,prevGoals=0;const seen=new Set();for(const r of rows){if(!Array.isArray(r)||r.length!==5||!integer(r[1])||!integer(r[2])||!integer(r[3])||!integer(r[4])||!allowed.has(r[0])||seen.has(r[0])||r[1]+r[2]>p)fail();seen.add(r[0]);const pts=3*r[1]+r[2],diff=r[3]-r[4];if(prevPts<pts||prevPts===pts&&(prevDiff<diff||prevDiff===diff&&prevGoals<r[3]))fail();prevPts=pts;prevDiff=diff;prevGoals=r[3];w+=r[1];d+=r[2];l+=p-r[1]-r[2];gf+=r[3];ga+=r[4];}if(gf!==ga||w!==l||d%2)fail();};

 for(let i=0;i<x.seasons.length;i++){const y=x.seasons[i];if(y?.season!==x.openingSeason+i||!Array.isArray(y.divisions)||y.divisions.length!==c.divisions.length)fail();const seen=new Set(),h=s.journey.history[y.season-1];let own=null;
  for(let j=0;j<y.divisions.length;j++){const d=y.divisions[j],n=c.divisions[j].clubs.length+(j===c.divisions.length-1?1:0);if(d?.tier!==j+1||!Array.isArray(d.table)||d.table.length!==n)fail();let gf=0,ga=0,w=0,l=0,draw=0;for(let k=0;k<n;k++){const r=d.table[k];if(!r||!clubs.has(r.id)||seen.has(r.id)||r.name!==clubs.get(r.id)||!['p','w','d','l','gf','ga','pts'].every(a=>integer(r[a]))||r.p!==2*(n-1)||r.p!==r.w+r.d+r.l||r.pts!==3*r.w+r.d)fail();const prev=d.table[k-1];if(prev&&(prev.pts<r.pts||prev.pts===r.pts&&prev.gf-prev.ga<r.gf-r.ga||prev.pts===r.pts&&prev.gf-prev.ga===r.gf-r.ga&&prev.gf<r.gf))fail();seen.add(r.id);gf+=r.gf;ga+=r.ga;w+=r.w;l+=r.l;draw+=r.d;if(r.id===s.clubId)own={tier:d.tier,rank:k+1,...r};}if(gf!==ga||w!==l||draw%2)fail();}
  const foreign=y.foreign,advanced=worldActive(s,y.season),snapshot=advanced?w.seasons[y.season-w.openingSeason]:null;if(!foreign||Object.keys(foreign).length!==Catalog.countries.length-1)fail();if(advanced&&(!snapshot||snapshot.season!==y.season||Object.keys(snapshot).length!==2||!snapshot.lower||Object.keys(snapshot.lower).length!==foreignCatalog.filter(({c})=>c.divisions.length>1).length))fail();
  for(const entry of foreignCatalog){const {c,ds}=entry;checkRows(foreign[c.code],ds[0].ids);if(advanced){const lower=c.divisions.length>1?snapshot.lower[c.code]:[];if(!Array.isArray(lower)||lower.length!==ds.length-1)fail();for(let j=1;j<ds.length;j++)checkRows(lower[j-1],ds[j].ids);entry.ds=move(ds,[foreign[c.code],...lower]);}}

  if(!(s.world?.history||[]).some(r=>r.season===y.season&&r.kind==='national'))fail();
  if(seen.size!==clubs.size||!own||own.tier!==h.tier||own.rank!==h.rank||own.pts!==h.points||own.gf!==h.gf||own.ga!==h.ga)fail();
  // Check that the recorded results generate the next season's exact division membership.
  const expected=y.divisions.map(d=>({tier:d.tier,ids:d.table.map(r=>r.id)})),moves=new Map();for(let j=0;j<expected.length-1;j++){const a=expected[j],b=expected[j+1],k=Math.min(2,Math.floor(a.ids.length/3),Math.floor(b.ids.length/3));if(k){for(const id of a.ids.slice(-k))moves.set(id,b.tier);for(const id of b.ids.slice(0,k))moves.set(id,a.tier);}}
  const next=x.seasons[i+1]?.divisions.map(d=>({tier:d.tier,ids:d.table.map(r=>r.id)}))||s.journey.divisions;for(const d of expected)for(const id of d.ids)if(!next.find(n=>n.tier===(moves.get(id)||d.tier))?.ids.includes(id))fail();
 }
}
function view(s,divisions){return enabled(s)?{openingSeason:s.competitionBasic.openingSeason,divisions:divisions.map(d=>({tier:d.tier,ids:d.ids.slice()})),seasons:s.competitionBasic.seasons.map(y=>({season:y.season,divisions:JSON.parse(JSON.stringify(y.divisions))}))}:null;}
return Object.freeze({VERSION,enabled,boundary,enable,record,archivedTable,validate,view,worldActive,worldBoundary,enableWorld,worldMembership,foreignClubs,worldSummary});
});
