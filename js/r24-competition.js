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
function decode(c,rows){const clubs=new Map(c.divisions[0].clubs.map(t=>[t.id,t.name])),p=2*(clubs.size-1);return rows.map(([id,w,d,gf,ga])=>({id,name:clubs.get(id),p,w,d,l:p-w-d,gf,ga,pts:3*w+d}));}
function record(s,ds,ranked,foreignTable){if(!enabled(s))return;const x=s.competitionBasic;const foreign=Object.fromEntries(Catalog.countries.filter(c=>c.code!==s.country).map(c=>[c.code,encode(c,foreignTable(c))]));x.seasons.push({season:season(s),divisions:ds.map((d,i)=>({tier:d.tier,table:ranked[i].map(r=>({...r}))})),foreign});}
function archivedTable(s,code,year,tier=1){const y=s.competitionBasic?.seasons.find(y=>y.season===year);if(!y)return null;if(code===s.country)return y.divisions.find(d=>d.tier===tier)?.table||null;const c=Catalog.countries.find(c=>c.code===code);return c&&tier===1&&y.foreign?.[code]?decode(c,y.foreign[code]):null;}

const integer=n=>Number.isSafeInteger(n)&&n>=0;
function validate(s){if(s.competitionBasic===undefined)return;const x=s.competitionBasic,now=season(s),c=country(s),fail=()=>{throw Error('competitionState');};if(!s.marketBasic||!x||x.version!==VERSION||!integer(x.openingSeason)||x.openingSeason<s.marketBasic.openingSeason||x.openingSeason>now||!Array.isArray(x.seasons)||x.seasons.length!==now-x.openingSeason)fail();
 const clubs=new Map(c.divisions.flatMap(d=>d.clubs.map(t=>[t.id,t.name])));clubs.set(s.clubId,s.teams.find(t=>t.id===s.clubId).name);
 // Static membership is shared across this validation pass, never across save revisions.
 const foreignCatalog=x.seasons.length?Catalog.countries.filter(c=>c.code!==s.country).map(c=>({code:c.code,n:c.divisions[0].clubs.length,allowed:new Set(c.divisions[0].clubs.map(t=>t.id))})):[];
 for(let i=0;i<x.seasons.length;i++){const y=x.seasons[i];if(y?.season!==x.openingSeason+i||!Array.isArray(y.divisions)||y.divisions.length!==c.divisions.length)fail();const seen=new Set(),h=s.journey.history[y.season-1];let own=null;
  for(let j=0;j<y.divisions.length;j++){const d=y.divisions[j],n=c.divisions[j].clubs.length+(j===c.divisions.length-1?1:0);if(d?.tier!==j+1||!Array.isArray(d.table)||d.table.length!==n)fail();let gf=0,ga=0,w=0,l=0,draw=0;for(let k=0;k<n;k++){const r=d.table[k];if(!r||!clubs.has(r.id)||seen.has(r.id)||r.name!==clubs.get(r.id)||!['p','w','d','l','gf','ga','pts'].every(a=>integer(r[a]))||r.p!==2*(n-1)||r.p!==r.w+r.d+r.l||r.pts!==3*r.w+r.d)fail();const prev=d.table[k-1];if(prev&&(prev.pts<r.pts||prev.pts===r.pts&&prev.gf-prev.ga<r.gf-r.ga||prev.pts===r.pts&&prev.gf-prev.ga===r.gf-r.ga&&prev.gf<r.gf))fail();seen.add(r.id);gf+=r.gf;ga+=r.ga;w+=r.w;l+=r.l;draw+=r.d;if(r.id===s.clubId)own={tier:d.tier,rank:k+1,...r};}if(gf!==ga||w!==l||draw%2)fail();}
  const foreign=y.foreign;if(!foreign||Object.keys(foreign).length!==Catalog.countries.length-1)fail();for(const {code,n,allowed} of foreignCatalog){const rows=foreign[code],p=2*(n-1);if(!Array.isArray(rows)||rows.length!==n)fail();let gf=0,ga=0,w=0,l=0,d=0,prevPts=Infinity,prevDiff=0,prevGoals=0;const ids=new Set();for(const r of rows){if(!Array.isArray(r)||r.length!==5||!integer(r[1])||!integer(r[2])||!integer(r[3])||!integer(r[4])||!allowed.has(r[0])||ids.has(r[0])||r[1]+r[2]>p)fail();ids.add(r[0]);const pts=3*r[1]+r[2],diff=r[3]-r[4];if(prevPts<pts||prevPts===pts&&(prevDiff<diff||prevDiff===diff&&prevGoals<r[3]))fail();prevPts=pts;prevDiff=diff;prevGoals=r[3];w+=r[1];d+=r[2];l+=p-r[1]-r[2];gf+=r[3];ga+=r[4];}if(gf!==ga||w!==l||d%2)fail();}
  if(!(s.world?.history||[]).some(r=>r.season===y.season&&r.kind==='national'))fail();
  if(seen.size!==clubs.size||!own||own.tier!==h.tier||own.rank!==h.rank||own.pts!==h.points||own.gf!==h.gf||own.ga!==h.ga)fail();
  // Check that the recorded results generate the next season's exact division membership.
  const expected=y.divisions.map(d=>({tier:d.tier,ids:d.table.map(r=>r.id)})),moves=new Map();for(let j=0;j<expected.length-1;j++){const a=expected[j],b=expected[j+1],k=Math.min(2,Math.floor(a.ids.length/3),Math.floor(b.ids.length/3));if(k){for(const id of a.ids.slice(-k))moves.set(id,b.tier);for(const id of b.ids.slice(0,k))moves.set(id,a.tier);}}
  const next=x.seasons[i+1]?.divisions.map(d=>({tier:d.tier,ids:d.table.map(r=>r.id)}))||s.journey.divisions;for(const d of expected)for(const id of d.ids)if(!next.find(n=>n.tier===(moves.get(id)||d.tier))?.ids.includes(id))fail();
 }
}
function view(s,divisions){return enabled(s)?{openingSeason:s.competitionBasic.openingSeason,divisions:divisions.map(d=>({tier:d.tier,ids:d.ids.slice()})),seasons:s.competitionBasic.seasons.map(y=>({season:y.season,divisions:JSON.parse(JSON.stringify(y.divisions))}))}:null;}
return Object.freeze({VERSION,enabled,boundary,enable,record,archivedTable,validate,view});
});
