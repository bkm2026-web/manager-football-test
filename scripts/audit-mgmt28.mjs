import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {full} from './audit-mgmt27.mjs';
import {summarize} from './report-mgmt27.mjs';

export const extra=['ENG509','ESP509','BRA509','RSA509'];
const arms=['base','trial'];
const cols='season tier to rank games points gf ga xgd own ai best'.split(' ');
const read=p=>JSON.parse(readFileSync(p));
const up=r=>r.to<r.tier, down=r=>r.to>r.tier, title=r=>r.tier===1&&r.rank===1;
const count=(rows,p)=>rows.filter(p).length;
const sum=(rs,f)=>rs.reduce((n,r)=>n+f(r),0);
const ratio=(a,b)=>b?+(a/b).toFixed(4):null;
const avg=(rs,f)=>ratio(sum(rs,f),rs.length);
const gap=r=>r.own-r.ai;

export function spells(rows){
 const promotions=[],drops=[],top=[];
 let entry=null,streak=0,longest=0;
 for(const [i,r] of rows.entries()){
  assert.equal(r.season,i+1);
  if(i)assert.equal(rows[i-1].to,r.tier);
  assert.ok(r.to>=1&&Math.abs(r.to-r.tier)<=1);
  assert.ok(r.rank>=1&&r.rank<=r.games/2+1&&r.points>=0&&r.points<=3*r.games);
  if(r.tier===1)top.push(r);
  streak=title(r)?streak+1:0;
  longest=Math.max(longest,streak);
  if(down(r))drops.push({...r,after:entry===null?null:r.season-entry});
  if(up(r)){
   const first=rows[i+1],second=rows[i+2];
   promotions.push({before:r,year:r.season,target:r.to,first,second,
    // At or above the promoted tier at BOTH season ends. A rebound does not erase a drop.
    held2:second?first.to<=r.to&&second.to<=r.to:null});
  }
  if(r.tier!==r.to)entry=up(r)?r.season:null;
 }
 return {promotions,drops,top,longest};
}

function performance(rs){
 const games=sum(rs,r=>r.games);
 return {n:rs.length,games,ppg:ratio(sum(rs,r=>r.points),games),xgd:ratio(sum(rs,r=>r.xgd),games),
  gd:ratio(sum(rs,r=>r.gf-r.ga),games),gap:avg(rs,gap),vsBest:avg(rs,r=>r.own-r.best),
  down:count(rs,down),titles:count(rs,title),behind:count(rs,r=>r.own<r.best),
  winsBehind:count(rs,r=>title(r)&&r.own<r.best)};
}

function transition(ps){
 return {n:ps.length,prior:avg(ps,p=>gap(p.before)),ownGain:avg(ps,p=>p.first.own-p.before.own),
  leagueGain:avg(ps,p=>p.first.ai-p.before.ai),after:avg(ps,p=>gap(p.first)),
  improved:count(ps,p=>p.first.own>p.before.own)};
}
export function group(cases,shared){
 const paths=cases.map(c=>spells(c.rows)),promos=paths.flatMap(p=>p.promotions);
 const first=promos.flatMap(p=>p.first?[p.first]:[]),drops=paths.flatMap(p=>p.drops);
 const complete=promos.filter(p=>p.held2!==null),top=paths.flatMap(p=>p.top);
 const balanced=paths.filter((p,i)=>(!shared||shared.has(cases[i].key))&&p.top.filter(r=>r.season<=20).length>=5&&p.top.filter(r=>r.season>20).length===5);
 const clubs=paths.map((p,i)=>({key:cases[i].key,name:cases[i].name,
  up:p.promotions.length,observed:count(p.promotions,x=>!!x.first),immediate:count(p.drops,r=>r.after===1),
  drops:p.drops.map(r=>({season:r.season,tier:r.tier,after:r.after,rank:r.rank,
   gap:+gap(r).toFixed(2),xgd:ratio(r.xgd,r.games)})),longest:p.longest,
  top:performance(p.top),late:performance(p.top.filter(r=>r.season>20))}));
 return {clubs,dropMoves:transition(promos.filter(p=>p.first&&down(p.first))),
  safeMoves:transition(promos.filter(p=>p.first&&!down(p.first))),
  firstOnly:performance(paths.flatMap(p=>p.promotions[0]?.first?[p.promotions[0].first]:[])),
  clubRisk:avg(clubs.filter(c=>c.observed),c=>c.immediate/c.observed),up:promos.length,down:drops.length,second:count(drops,r=>r.after===2),
  direct:performance(first),held2:count(complete,p=>p.held2),eligible2:complete.length,
  failed:performance(first.filter(down)),survived:performance(first.filter(r=>!down(r))),
  below:performance(first.filter(r=>gap(r)<0)),atLeast:performance(first.filter(r=>gap(r)>=0)),
  d1Entry:performance(first.filter(r=>r.tier===1)),lower:performance(first.filter(r=>r.tier>1)),
  top:performance(top),late:performance(top.filter(r=>r.season>20)),
  firstFive:performance(balanced.flatMap(p=>p.top.slice(0,5))),
  lastFive:performance(balanced.flatMap(p=>p.top.slice(-5))),
  reached:count(paths,p=>p.top.length>0),finish:count(cases,c=>c.rows.at(-1).to===1),
  maxStreak:Math.max(...paths.map(p=>p.longest)),streak5:count(paths,p=>p.longest>=5)};
}

export function collect(oldDir,newDir){
 const sets={};
 for(const [id,keys,dir] of [['original',full,oldDir],['extra',extra,newDir]]){
  const [base,trial]=arms.map(a=>keys.map(k=>read(resolve(dir,a+k+'.json'))));
  const check=summarize(keys,25,base,trial);
  if(id==='original')assert.deepEqual(check,read('docs/mgmt27-results.json').full);
  for(const [i,k] of keys.entries()){
   const c=base[i];
   sets[k]={name:c.name};
   for(const a of [c,trial[i]]){
    assert.equal(a.country+a.seed,k);
    sets[k][a.arm]=a.rows.map(r=>cols.map(f=>r[f]));
   }
  }
 }
 return {columns:cols,sets};
}
export function analyze({columns,sets}){
 assert.deepEqual(columns,cols);
 assert.deepEqual(Object.keys(sets),[...full,...extra]);
 const out={};
 for(const [id,keys] of Object.entries({original:full,extra,all:[...full,...extra]})){
  out[id]={};
  // Use the very same clubs in both windows and both versions.
  const shared=new Set(keys.filter(key=>arms.every(arm=>{
   const rows=sets[key][arm],isD1=row=>row[cols.indexOf('tier')]===1;
   return count(rows.slice(0,20),isD1)>=5&&rows.slice(20).every(isD1);
  })));
  for(const arm of arms){
   const cases=keys.map(key=>{
    const {name,[arm]:list}=sets[key];
    assert.equal(list.length,25);
    return {name,key,rows:list.map(row=>{
     assert.equal(row.length,cols.length);assert.ok(row.every(Number.isFinite));
     return Object.fromEntries(cols.map((k,i)=>[k,row[i]]));
    })};
   });
   out[id][arm]=group(cases,shared);
  }
 }
 return out;
}

const n=v=>v==null?'—':v.toFixed(2).replace('.',',');
const frac=(a,b)=>b?a+'/'+b+' ('+(100*a/b).toFixed(1).replace('.',',')+'%)':'—';
const pct=x=>x==null?'—':(100*x).toFixed(1).replace('.',',')+'%';
const drop=x=>frac(x.down,x.n),win=x=>frac(x.titles,x.n);
const indicators=[
 ['Promovări',x=>x.up],['Retrogradări totale',x=>x.down],
 ['Retrogradări în primul sezon după promovare',x=>drop(x.direct)],
 ['Risc imediat cu pondere egală pe club promovat observabil',x=>pct(x.clubRisk)],
 ['Retrogradări în al doilea sezon în aceeași divizie după promovare',x=>x.second],
 ['La același nivel sau mai sus după fiecare dintre primele două sezoane',x=>frac(x.held2,x.eligible2)],
 ['Retrogradări imediate din D1',x=>drop(x.d1Entry)],
 ['Retrogradări imediate din ligile inferioare',x=>drop(x.lower)],
 ['Retrogradări imediate cu XI sub media AI',x=>drop(x.below)],
 ['Retrogradări imediate cu XI cel puțin la media AI',x=>drop(x.atLeast)],
 ['Diferență OVR față de media AI, retrogradare imediată',x=>n(x.failed.gap)],
 ['Diferență OVR față de media AI, salvare sau promovare',x=>n(x.survived.gap)],
 ['Diferență xG pe meci, retrogradare imediată',x=>n(x.failed.xgd)],
 ['Diferență xG pe meci, salvare sau promovare',x=>n(x.survived.xgd)],
 ['Cluburi cu meciuri în D1',x=>x.reached],['Cluburi în D1 după S25',x=>x.finish],
 ['Titluri / sezoane în D1',x=>win(x.top)],['Titluri / sezoane în D1 în S21–25',x=>win(x.late)],
 ['Titluri când cel mai bun XI AI are OVR superior în D1',x=>frac(x.top.winsBehind,x.top.behind)],
 ['Cea mai lungă serie de titluri',x=>x.maxStreak],['Cluburi cu minimum 5 titluri consecutive',x=>x.streak5],
 ...[['firstFive','primele cinci participări în D1'],['lastFive','S21–25 în D1']].flatMap(([k,label])=>[
  ['Titluri, '+label,x=>win(x[k])],['Puncte pe meci, '+label,x=>n(x[k].ppg)],
  ['Diferență xG pe meci, '+label,x=>n(x[k].xgd)],['OVR față de media AI, '+label,x=>n(x[k].gap)],
  ['OVR față de cel mai bun XI AI, '+label,x=>n(x[k].vsBest)]])
];
const line=c=>'| '+c.join(' | ')+' |';
const versions=['28710f850b53302fb1d99ddfe157bb458a431bf0','cbd205d5cc29aef531b98171bff4a768b27c4a4e'];
export function report(data){
 const {original,extra:validation,all}=data;
 const out=['# MGMT-28 · Stabilitatea după promovare și dominația managerului delegat','',
 'Comparație MGMT-26 și MGMT-27. Toate deciziile sunt delegate. Auditul folosește 450 de sezoane din cele nouă perechi inițiale și 200 de sezoane noi din patru perechi de control. Fiecare carieră durează 25 de sezoane.','',
 '## Concluzii pentru echilibru','',
 'În cele nouă cariere MGMT-27, șase dintre cele 12 retrogradări vin imediat după promovare, trei în al doilea sezon și trei mai târziu sau după o altă retrogradare. Niciuna dintre cele nouă prime promovări nu a fost urmată de o retrogradare imediată. Hillford Athletic concentrează trei din cele șase reveniri imediate în liga inferioară.',
 'La prima participare după o promovare, riscul observat trece de la '+drop(original.base.direct)+' la '+drop(original.trial.direct)+' în eșantionul inițial și de la '+drop(validation.base.direct)+' la '+drop(validation.trial.direct)+' în control. Cluburile au traiectorii diferite. O regulă aplicată tuturor promovărilor ar afecta și cazurile stabile.',
 'Pentru cluburile comparabile din testul extins, ponderea titlurilor în MGMT-27 trece de la '+win(all.trial.firstFive)+' la '+win(all.trial.lastFive)+'. Diferența medie de OVR față de rivalii AI trece de la '+n(all.trial.firstFive.gap)+' la '+n(all.trial.lastFive.gap)+'. Recomandarea este să verificăm formarea lotului în jurul promovării și evoluția adversarilor de top înainte de orice ajustare generală a dificultății.','',
 '## Rezultate','',
 'Prima pereche de coloane explică cele 12 retrogradări raportate. A doua verifică rezultatul pe alte cluburi din aceleași patru țări selectate pentru instabilitate sau dominație. Ultima pereche combină eșantioanele.','',
 line(['Indicator','Inițial 26','Inițial 27','Control 26','Control 27','Total 26','Total 27']),'|---|---:|---:|---:|---:|---:|---:|'];
 for(const [label,fn] of indicators)out.push(line([label,...[original,validation,all].flatMap(g=>arms.map(a=>fn(g[a])))]));
 out.push('','## Evoluția primului 11 în anul promovării și în sezonul următor','',
 'Valorile sunt medii de sezon. Diferența dintre mediile AI include schimbarea adversarilor, evoluția lor și mișcările între divizii.','',
 line(['Eșantion','Versiune','Rezultat','Cazuri','OVR față de AI înainte','Variație OVR propriu','Variație medie AI','OVR față de AI după','XI propriu îmbunătățit']),
 '|---|---|---|---:|---:|---:|---:|---:|---:|');
 for(const [label,g] of [['Inițial',original],['Control',validation],['Toate',all]])for(const a of arms){
  for(const [name,v] of [['Retrogradare',g[a].dropMoves],['Menținere sau urcare',g[a].safeMoves]])
   out.push(line([label,a==='base'?26:27,name,v.n,n(v.prior),n(v.ownGain),n(v.leagueGain),n(v.after),frac(v.improved,v.n)]));
 }
 out.push('','Dacă numărăm numai prima promovare observabilă a fiecărui club, retrogradările imediate sunt '+drop(all.base.firstOnly)+' în MGMT-26 și '+drop(all.trial.firstOnly)+' în MGMT-27.',
 '','## Cluburi · MGMT-26 → MGMT-27','',
 line(['Club','Cheie','Retrogradări imediate / promovări observate','Retrogradări totale','Titluri / D1','Titluri / D1 în S21–25','Serie maximă']),
 '|---|---|---|---|---|---|---|');
 for(const [i,t] of all.trial.clubs.entries()){
  const both=fn=>[all.base.clubs[i],t].map(fn).join(' → ');
  out.push(line([t.name,t.key,both(c=>frac(c.immediate,c.observed)),both(c=>c.drops.length),both(c=>win(c.top)),both(c=>win(c.late)),both(c=>c.longest)]));
 }
 out.push('','## Toate retrogradările','',
 line(['Versiune','Club','Sezon','Divizie','Loc','Sezonul după promovare în acea divizie','OVR față de media AI','Diferență xG/meci']),
 '|---|---|---:|---:|---:|---:|---:|---:|');
 for(const a of arms)for(const c of all[a].clubs)for(const r of c.drops)
  out.push(line([a==='base'?26:27,c.name,r.season,r.tier,r.rank,r.after??'—',n(r.gap),n(r.xgd)]));
 out.push('','## Metodă','',
 'O promovare în S25 nu are urmărire. O promovare în S24 intră numai în analiza la un an. O nouă promovare este un succes pentru pragul anterior. O revenire după retrogradare nu anulează eșecul. O coborâre în altă ligă încheie intervalul urmărit pentru retrogradările din acea divizie. Linia indică lipsa observațiilor sau a unei promovări directe. Riscul pe club este media ratelor cluburilor cu cel puțin o promovare observabilă.',
 'Ultimele zece rânduri folosesc numai cluburile cu cel puțin cinci sezoane de D1 înainte de S21 și prezență continuă în D1 în S21–25 în ambele variante. OVR este media anuală a titularilor pe post natural, comparată cu media adversarilor sau cu cel mai valoros prim 11 advers. Punctele și diferența de goluri așteptate sunt ponderate cu numărul de meciuri.',
 'În 24 de meciuri din primul sezon ROU123 am păstrat echipele, terenul, titularii, planurile efective și secvența aleatorie. Am mutat controlul delegat la adversar și apoi am folosit două echipe AI. În cele 48 de reluări, evenimentele, statisticile și starea finală a generatorului au coincis. Testul izolează identitatea managerului în meci. Nu verifică pregătirea dinaintea partidei sau sezoanele târzii.',
 'Sezoanele aceluiași club sunt dependente. Datele de la finalul sezonului descriu asocieri și nu demonstrează cauzalitate. Cluburile de control au alte valori inițiale și nume, iar țările au fost selectate după observarea rezultatelor inițiale. Nicio ponderare nu transformă aceste cazuri în estimări globale.','',
 '## Reproducere','',
 'Node 24. Din rădăcina proiectului, cu BASE și TRIAL indicând copiile celor două versiuni în ordinea de mai jos. Comanda fără argumente reconstruiește raportul din seriile statistice incluse.','',
 ...versions.map((v,i)=>'- MGMT-'+(26+i)+' · '+v),'',
 '~~~sh','node scripts/audit-mgmt28.mjs','node --test tests/basic-current-mgmt28.test.mjs',
 'node scripts/control-mgmt28.mjs','tmp=$(mktemp -d)',
 'for arm in base trial; do','  root="$BASE"','  if [ "$arm" = trial ]; then root="$TRIAL"; fi',
 '  for key in '+[...full,...extra].join(' ')+'; do',
 '    node scripts/audit-mgmt27.mjs "$root" "$arm" "$key" 25 > "$tmp/$arm$key.json" || exit 1',
 '  done','done','node scripts/audit-mgmt28.mjs "$tmp" "$tmp"','~~~','');
 return out.join('\n');
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const path='docs/mgmt28-seasons.json';
 const data=process.argv[2]?collect(process.argv[2],process.argv[3]):read(path);
 const result=analyze(data);
 if(process.argv[2])writeFileSync(path,JSON.stringify(data).replaceAll('],[','],\n[').replaceAll(']],',']],\n')+'\n');
 writeFileSync('docs/mgmt28-stability.md',report(result));
}
