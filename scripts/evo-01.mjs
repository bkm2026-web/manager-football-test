// EVO-01 · Same rosters, fixtures and league seed. No fatigue, transfers or manager.
// Expose private helpers only inside this diagnostic, never in the browser API.
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';

const file=new URL('../js/r23-career.js',import.meta.url),req=createRequire(file);
const source=readFileSync(file,'utf8'),anchor='return Object.freeze({USER,KEY,';
assert.equal(source.split(anchor).length,2);
const mod={exports:{}};
new Function('module','require',source.replace(anchor,
 'return Object.freeze({strength,fastResults,standings,aiSelection,internationalRng,projectedRoster,USER,KEY,'))(mod,req);
const C=mod.exports,Cat=req('./r23-catalog.js'),M=req('./r23-match.js');
const countries=Cat.forCareer({pyramidVersion:1,leagueStrengthVersion:1})
 .filter(t=>['ROU','GIB','ENG','CAN','SMR','BRA','JPN','NZL','MAR'].includes(t.code));
assert.equal(countries.length,9);
const basic={home:{blocked:[],restricted:[]},away:{blocked:[],restricted:[]}};
const engine={version:1,calibration:1,spatial:1,realism:1,venue:'league',unified:1,managedId:C.USER,tacticDepth:1,balanceCD:1};
const seeds=process.argv.includes('--fit')?[31,32]:[41,42];
const totals={};
for(const seed of seeds)for(const c of countries){
 const s={seed},rng=()=>C.internationalRng(s,c.code,1,'league'),matchSeed=rng();
 const teams=c.divisions[0].clubs.map(t=>({...t,players:C.projectedRoster(s,t,c)}));
 const map=new Map(teams.map(t=>[t.id,{t,...C.aiSelection(s,t,1,'league',2),r:C.strength(t)}]));
 const detailed=C.schedule(teams.map(t=>t.id)).map(g=>g.map(f=>{
  const x=map.get(f.home),y=map.get(f.away);
  M.rand(matchSeed);
  const match=M.create(x.t,y.t,x.xi,y.xi,x.plan,y.plan,matchSeed.rng,basic,2,engine);
  const [h,a]=M.score(M.advance(match,'full'));
  return {...f,h,a};
 }));
 for(const [key,rounds] of Object.entries({detailed,legacy:C.fastResults(rng(),teams),evo01:C.fastResults(rng(),teams,Infinity,1)})){
  const total=totals[key]??={matches:0,goals:0,draws:0,favourites:0,wins:0,champion:0};
  total.champion+=C.standings(teams,rounds)[0].pts;
  for(const {home,away,h,a} of rounds.flat()){
   const diff=map.get(home).r-map.get(away).r;
   total.matches++;
   total.goals+=h+a;
   total.draws+=Number(h===a);
   if(Math.abs(diff)>=3){
    total.favourites++;
    total.wins+=Number(diff*(h-a)>0);
   }
  }
 }
}
for(const t of Object.values(totals)){
 assert.equal(t.matches,6840);
 t.goalsPerGame=t.goals/t.matches;
 t.drawRate=t.draws/t.matches;
 t.favouriteWinRate=t.wins/t.favourites;
 t.championPoints=t.champion/(seeds.length*countries.length);
}
console.log(JSON.stringify({seeds,totals},null,2));
