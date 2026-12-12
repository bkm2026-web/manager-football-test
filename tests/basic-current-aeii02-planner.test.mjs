import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import Catalog from '../js/r23-catalog.js';
import C from '../js/r23-career.js';
import B from '../js/r24-calendar.js';
import {planSeason} from '../scripts/lib/aeii02-planner.mjs';

function verifyPlan(input,p){
  const assert=(condition,msg)=>{if(!condition)throw Error(msg)};
  const eq=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
  const w=p.windows,l=w.filter(x=>x.kind==='league'),cups=w.filter(x=>x.kind!=='league'&&x.kind!=='national-super');
  assert(l.length===2*(input.clubs+input.clubs%2-1),'league count');
  assert(cups.length===(input.worldEdition?21:14),'cup count');
  assert(w.length===l.length+cups.length+(input.domesticSuper?1:0),'window count');
  assert(l[0].seasonDay===6,'league start');
  assert(!input.domesticSuper||w[0].kind==='national-super'&&w[0].seasonDay===1,'super start');
  const counts={national:3,continental:7,super:1,intercontinental:3,'club-world':input.worldEdition?7:0};
  for(const [kind,count] of Object.entries(counts))assert(cups.filter(x=>x.kind===kind).length===count,'count '+kind);
  assert(new Set(w.map(x=>x.id)).size===w.length,'duplicate ID');
  const seen=new Set(),offset=(input.season-1)*365;
  for(let i=0;i<w.length;i++){
    const x=w[i];assert(Number.isSafeInteger(x.day)&&x.day===offset+x.seasonDay&&x.seasonDay>=1&&x.seasonDay<=365,'day bounds');
    assert(!i||x.day-w[i-1].day>=3,'rest gap');
    assert(x.status==='reserved'&&x.fixture===null&&x.result===null,'fabricated result');
    assert(x.requires.every(r=>seen.has(r)),'dependency order');seen.add(x.id);
  }
  assert(cups.filter(x=>['national','continental','super'].includes(x.kind)).every(x=>x.day>l[0].day&&x.day<l.at(-1).day),'interleaving');
  assert(cups.filter(x=>['intercontinental','club-world'].includes(x.kind)).every(x=>x.day>l.at(-1).day),'global sequence');
  assert(eq(l.map(x=>x.round),Array.from({length:l.length},(_,i)=>i+1)),'league rounds');
  assert(eq(p,planSeason(input)),'determinism');
}

test('AEII-02A: all catalog divisions, founder/no founder, normal/world and super/no super',()=>{
 let cases=0,windows=0,minGap=Infinity,maxEnd=0;
 for(const c of Catalog.countries)for(const d of c.divisions)for(const founder of [0,1])for(const worldEdition of [false,true])for(const domesticSuper of [false,true]){
  const input=Object.freeze({season:5,leagueKey:c.code+':'+d.tier,clubs:d.clubs.length+founder,worldEdition,domesticSuper});
  const before=JSON.stringify(input),p=planSeason(input);verifyPlan(input,p);assert.equal(JSON.stringify(input),before);
  cases++;windows+=p.windows.length;maxEnd=Math.max(maxEnd,p.windows.at(-1).seasonDay);
  for(let i=1;i<p.windows.length;i++)minGap=Math.min(minGap,p.windows[i].day-p.windows[i-1].day);
 }
 assert.equal(cases,1392);
 console.log(JSON.stringify({cases,windows,minGap,maxEnd,scope:'reserved window planning; no sporting integration'}));
});
test('AEII-02A: invalid and impossible requests fail closed',()=>{
 const input={season:5,leagueKey:'ROU:1',clubs:17,worldEdition:true,domesticSuper:true};
 for(const edit of [{season:0},{season:1e16},{clubs:1},{clubs:100},{leagueKey:'bad'},{worldEdition:1},{domesticSuper:null}])
  assert.throws(()=>planSeason({...input,...edit}),/calendar(Input|Capacity)/);
});
test('AEII-02A: reserved identifiers reproducible across season and qualification uncertainty',()=>{
 const input={season:5,leagueKey:'ARG:2',clubs:37,worldEdition:true,domesticSuper:true};
 const p=planSeason(input),next=planSeason({...input,season:6});
 assert.equal(p.windows.length,next.windows.length);
 for(let i=0;i<p.windows.length;i++){
  assert.equal(next.windows[i].day-p.windows[i].day,365);
  assert.notEqual(p.windows[i].id,next.windows[i].id);
  assert.deepEqual(p.windows[i].requires.map(x=>x.replace(/^5:/,'6:')),next.windows[i].requires);
 }
 assert.ok(p.windows.filter(x=>x.kind==='continental').every(x=>x.alternatives.length===4&&x.fixture===null));
 const ids=new Set(p.windows.map(x=>x.id));assert.ok(next.windows.every(x=>!ids.has(x.id)));
});
test('AEII-02A: historical mature fixture stays byte-identical and current calendar unchanged',()=>{
 const raw=readFileSync(new URL('../docs/r25-10-33-qa/fixtures/season-10.json',import.meta.url),'utf8'),s=C.unpack(raw);
 const packed=C.pack(s),current=B.calendar(s),year=C.seasonNumber(s)+1;
 const input={season:year,leagueKey:s.country+':'+s.tier,clubs:s.teams.length,worldEdition:B.worldEdition(s,year),domesticSuper:true};
 const p=planSeason(input);verifyPlan(input,p);
 assert.equal(C.pack(s),packed);assert.deepEqual(B.calendar(s),current);
});
