// node scripts/report-mgmt25.mjs <directory of COUNTRYseed.json traces>
// Publish aggregate evidence only. Each career-season has equal weight.
import {reference} from './audit-mgmt25.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';

const avg=(xs,f)=>xs.reduce((s,x)=>s+f(x),0)/xs.length;
const round=n=>+n.toFixed(5);
const ratio=(a,b)=>b?round(a/b):null;
export const fields=['xi','roster','age','xiAge','u23','veteran','energy','sharp','condition','academy','youth','graduates','arrivals','used','cash','debt','n'];
function profile(xs){
 const out=Object.fromEntries(fields.map(k=>[k,round(avg(xs,x=>x[k]))]));
 out.arrears=round(avg(xs,x=>+(x.debt>0)));
 out.noArrival=round(avg(xs,x=>+(x.arrivals===0)));
 out.noCash=round(avg(xs,x=>+(x.cash===0)));
 out.retained=round(avg(xs,x=>x.retained));
 out.growth=round(avg(xs,x=>x.growth));
 out.added=round(avg(xs,x=>x.added));
 out.incoming=round(avg(xs,x=>x.incoming));
 return out;
}
export function collect(trace,ref){
 assert.deepEqual([trace.country,trace.seed,trace.name,trace.rows.length],[ref.country,ref.seed,ref.name,25]);
 return trace.rows.map(({season,clubsData},i)=>{
  const r=ref.rows[i];
  assert.equal(season,i+1);
  assert.equal(clubsData.length,r.clubs);
  assert.equal(new Set(clubsData.map(t=>t.id)).size,r.clubs);
  for(const t of clubsData){
   assert.equal(t.retained+t.added,t.n);
   assert.ok(t.n>=11&&t.cash>=0&&t.debt>=0);
   for(const k of fields)assert.ok(Number.isFinite(t[k]),k);
   for(const k of ['youth','used','u23','veteran'])assert.ok(t[k]>=0&&t[k]<=1);
  }
  const own=clubsData.find(t=>t.id===C.USER),rivals=clubsData.filter(t=>t.id!==C.USER);
  assert.ok(own);
  return {...r,own:profile([own]),ai:profile(rivals),rivals,best:Math.max(...rivals.map(t=>t.xi)),
   buys:avg(rivals,t=>t.buys),inactive:avg(rivals,t=>+(t.buys===0))};
 });
}
export function fixedRivals(rows){
 const ids=rows[0].rivals.map(t=>t.id).filter(id=>rows.every(r=>r.rivals.some(t=>t.id===id)));
 return rows.map(r=>r.rivals.filter(t=>ids.includes(t.id)));
}
function pooled(rows,k){
 const xs=rows.map(r=>r[k]);
 const out=Object.fromEntries(Object.keys(xs[0]).map(key=>[key,round(avg(xs,x=>x[key]))]));
 out.growthRate=ratio(out.growth,out.retained);
 out.intake=ratio(out.incoming,out.added);
 for(const key of ['growth','retained','incoming'])delete out[key];
 return out;
}
export function group(rows){
 assert.ok(rows.length);
 const total=k=>rows.reduce((s,r)=>s+r[k],0);
 return {seasons:rows.length,games:total('games'),titles:rows.filter(r=>r.rank===1&&r.tier===1).length,
  aiSeasons:total('clubs')-rows.length,ppg:ratio(total('points'),total('games')),xgd:ratio(total('xgd'),total('games')),
  own:pooled(rows,'own'),ai:pooled(rows,'ai'),best:round(avg(rows,r=>r.best)),
  buys:round(avg(rows,r=>r.buys)),inactive:round(avg(rows,r=>r.inactive))};
}
export function build(traces){
 assert.equal(traces.length,reference.length);
 const cases=reference.map(ref=>{
  const c=traces.find(t=>t.country===ref.country&&t.seed===ref.seed);
  const rows=collect(c,ref),stable=rows.slice(10).every(r=>r.tier===1);
  const fixed=stable?fixedRivals(rows.slice(10)):null;
  if(stable&&fixed[0].length)rows.slice(10).forEach((r,i)=>r.fixed=profile(fixed[i]));
  return {country:c.country,seed:c.seed,name:c.name,stable,rows,fixedCount:fixed?.[0].length||0};
 });
 const stable=cases.filter(c=>c.stable),all=cases.flatMap(c=>c.rows);
 assert.equal(stable.length,12);
 const windows=[1,6,11,16,21],block=(rows,start)=>rows.filter(r=>r.season>=start&&r.season<start+5);
 const d1=all.filter(r=>r.tier===1);
 const strength=[
  d1.filter(r=>r.own.xi<r.ai.xi),
  d1.filter(r=>r.own.xi>=r.ai.xi&&r.own.xi<r.best),
  d1.filter(r=>r.own.xi>=r.best)
 ].map(rs=>rs.length?group(rs):null);
 const summary=windows.map(start=>({start,...group(block(d1,start))}));
 const panel=windows.slice(2).map(start=>{
  const rows=block(stable.flatMap(c=>c.rows),start),matched=rows.filter(r=>r.fixed);
  return {start,...group(rows),matched:matched.length/5,fixed:matched.length?pooled(matched,'fixed'):null};
 });
 const clubs=cases.map(c=>{
  const {country,seed,name,stable,fixedCount,rows}=c;
  const windows=[11,21].map(start=>{
   const segment=block(rows,start);
   const {own,ai,best,titles,ppg,xgd,buys}=group(segment);
   return {start,tiers:segment.map(r=>r.tier).join(''),titles,ppg,xgd,own:own.xi,ai:ai.xi,best,buys,
    ownRoster:own.roster,aiRoster:ai.roster,ownYoung:own.u23,aiYoung:ai.u23,
    ownYouth:own.youth,aiYouth:ai.youth,ownCondition:own.condition,aiCondition:ai.condition,
    ownIntake:own.intake,aiIntake:ai.intake,ownUsed:own.used,aiUsed:ai.used,aiCash:ai.cash,aiArrears:ai.arrears,
    fixed:fixedCount?round(avg(segment,r=>r.fixed.xi)):null};
  });
  return {country,seed,name,stable,fixedCount,windows};
 });
 const years=Array.from({length:25},(_,i)=>{
  const rs=all.filter(r=>r.season===i+1&&r.tier===1);
  if(!rs.length)return null;
  const {own,ai,best,seasons,titles,ppg,xgd}=group(rs);
  return {season:i+1,seasons,titles,ppg,xgd,own:own.xi,ai:ai.xi,best};
 }).filter(Boolean);
 const divisions=[1,2,3,4,5,6].map(tier=>({tier,...group(all.filter(r=>r.tier===tier))}));
 return {version:'3015da059d10f2a14b7c141b9b294abce7abdb0a',total:group(all),
  cups:all.reduce((n,r)=>n+r.cups,0),summary,panel,clubs,years,divisions,strength};
}
const fmt=(x,n=2)=>x==null?'—':x.toFixed(n).replace('.',',');
const pct=x=>fmt(100*x,1)+'%';
const pair=(r,k,format=fmt)=>format(r.own[k])+' / '+format(r.ai[k]);
export function report(d){
 const a=d.panel[0],z=d.panel[2],stable=d.clubs.filter(c=>c.stable);
 const diff=k=>stable.filter(c=>c.windows[1][k]<c.windows[0][k]).length;
 const out=['# MGMT-25 · Competitivitatea adversarilor AI pe 25 de sezoane','',
 'Reproducerea [MGMT-24](https://github.com/bkm2026-web/manager-football-test/commit/'+d.version+') pe Test. '+d.clubs.length+' cariere în 9 țări, '+d.total.seasons+' sezoane, '+d.total.games+' meciuri de campionat și '+d.cups+' de cupă. '+d.total.aiSeasons+' observații club AI × sezon în divizia activă. Fiecare sezon reproduce toate câmpurile sportive, tactice și de pregătire din auditul precedent.','',
 '## Concluzie','',
 'În acest eșantion, adversarii AI devin mai puternici în medie. Cluburile delegate stabile în D1 cresc mai repede, iar cei mai buni rivali stagnează în medie. În S21–25, lotul AI are o medie OVR mai mare, dar un prim 11 mai slab decât clubul delegat. Loturile au dimensiuni diferite, iar selecția celor mai buni 11 jucători disponibili nu a fost simulată separat. Vârsta și restanțele de final de sezon nu susțin ipoteza unei crize generale a adversarilor.','',
 'Prioritatea pentru o comparație controlată este dezvoltarea seniorilor și efectul formei, urmate de calitatea recrutării. Păstrăm neschimbate regulile de promovare. Observațiile nu stabilesc câte titluri a produs fiecare mecanism.','',
 '## Aceleași 12 cariere prezente continuu în D1 din S11','',
 'Diferența medie dintre titularii clubului delegat și adversarii săi a trecut de la '+fmt(a.own.xi-a.ai.xi)+' la '+fmt(z.own.xi-z.ai.xi)+' puncte OVR. Modificări între intervale, în puncte OVR — club delegat '+fmt(z.own.xi-a.own.xi)+', adversari '+fmt(z.ai.xi-a.ai.xi)+'. Media adversarilor a scăzut în '+diff('ai')+' din 12 cariere. Valoarea maximă anuală a adversarilor, mediată pe cinci ani, a scăzut în '+diff('best')+' din 12.','',
 '| Sezoane | Titluri / 60 | XI delegat | XI AI | Cel mai bun XI AI | XI AI permanent | Diferență xG/meci |',
 '|---|---:|---:|---:|---:|---:|---:|'];
 for(const r of d.panel)out.push('| S'+r.start+'–'+(r.start+4)+' | '+[r.titles,fmt(r.own.xi),fmt(r.ai.xi),fmt(r.best),fmt(r.fixed?.xi),fmt(r.xgd)].join(' | ')+' |');
 out.push('','Grupul permanent compară aceiași adversari prezenți în D1 în fiecare sezon din S11 până în S25. Include '+stable.reduce((s,c)=>s+c.fixedCount,0)+' adversari în '+z.matched+' cariere, numărați separat pe carieră. Selecția favorizează echipele care au rezistat în D1.','',
 '## Lot, pregătire, recrutare și finanțe','',
 'Fiecare celulă arată clubul delegat / media adversarilor AI. Același grup de 12 cariere.','',
 '| Indicator | S11–15 | S16–20 | S21–25 |','|---|---:|---:|---:|');
 for(const [label,k,f] of [
  ['OVR lot la final de sezon','roster'],['Jucători în lot','n'],['Vârsta titularilor','xiAge'],['Titulari de maximum 23 ani','u23',pct],['Titulari de minimum 30 ani','veteran',pct],
  ['Energie la start','energy'],['Ritm de joc','sharp'],['Factor de condiție','condition',x=>fmt(x,4)],['Δ OVR în sezon per jucător păstrat','growthRate'],
  ['Nivel academie','academy'],['Absolvenți proprii în lot','graduates'],['Titularizări ale absolvenților proprii','youth',pct],
  ['Sosiri din piață pe sezon','arrivals'],['Titularizări ale jucătorilor sosiți prin piață în sezon','used',pct],
  ['OVR la final al jucătorilor noi față de start','intake'],['Sold la final, unități interne','cash',x=>fmt(x,0)],
  ['Cluburi cu restanțe salariale sau operaționale','arrears',pct]
 ])out.push('| '+label+' | '+d.panel.map(r=>pair(r,k,f)).join(' | ')+' |');
 out.push('','În S21–25, '+pct(z.inactive)+' dintre observațiile AI nu au avut achiziții în tranzacții AI–AI ca parte cumpărătoare. '+pct(z.ai.noArrival)+' nu au avut nicio sosire înregistrată prin piață, incluzând jucătorii primiți la schimb și tranzacțiile cu managerul. Soldul de final nu este bugetul disponibil în timpul ferestrei.','',
 '## Când sunt câștigate titlurile în D1?','',
 'În toate sezoanele jucate în D1, gruparea folosește media OVR a titularilor clubului delegat față de mediile rivalilor din același sezon. Cele două întâlniri per rival acoperă doar o parte din meciurile lui. Diferențele dintre grupe nu izolează efectul antrenamentului sau al tacticii.','',
 '| XI delegat | Sezoane D1 | Titluri | Puncte/meci | Δ xG/meci |','|---|---:|---:|---:|---:|');
 for(const [i,v] of d.strength.entries())if(v)out.push('| '+[['Sub media AI','Cel puțin media AI, sub liderul AI','Cel puțin nivelul liderului AI'][i],v.seasons,v.titles,fmt(v.ppg),fmt(v.xgd)].join(' | ')+' |');
 out.push('','## România în S21–25','',
 '| Club | Titluri | OVR lot delegat / AI | OVR titulari delegat / AI | OVR jucători noi delegat / AI | Titularizări absolvenți delegat / AI |',
 '|---|---:|---:|---:|---:|---:|');
 for(const c of d.clubs.filter(c=>c.country==='ROU')){
  const w=c.windows[1];
  out.push('| '+[c.name,w.titles,fmt(w.ownRoster)+' / '+fmt(w.aiRoster),fmt(w.own)+' / '+fmt(w.ai),fmt(w.ownIntake)+' / '+fmt(w.aiIntake),pct(w.ownYouth)+' / '+pct(w.aiYouth)].join(' | ')+' |');
 }
 out.push('','## D1, toate carierele care au jucat în interval','',
 '| Sezoane | Sezoane în D1 | Titluri | XI delegat | XI AI | Cel mai bun XI AI |','|---|---:|---:|---:|---:|---:|');
 for(const r of d.summary)out.push('| S'+r.start+'–'+(r.start+4)+' | '+[r.seasons,r.titles,fmt(r.own.xi),fmt(r.ai.xi),fmt(r.best)].join(' | ')+' |');
 out.push('','## Pe club, S11–15 și S21–25','',
 'Fiecare cifră din coloana diviziilor indică liga jucată în acel sezon. Comparațiile care schimbă divizia includ schimbarea adversarilor.','',
 '| Țară | Club | Divizii | XI delegat | XI AI | Cel mai bun XI AI | Titluri |','|---|---|---|---:|---:|---:|---:|');
 for(const c of d.clubs){
  const arrow=(k,f=fmt)=>c.windows.map(r=>f(r[k])).join(' → ');
  out.push('| '+[c.country,c.name,arrow('tiers',String),arrow('own'),arrow('ai'),arrow('best'),arrow('titles',String)].join(' | ')+' |');
 }
 out.push('','## Ce merită testat separat','',
 '1. Dezvoltarea seniorilor. În js/r24-squad.js, advanceAISeniors acordă în avans un punct eligibil. reconcileAISeniors îl retrage înainte de ageRoster în js/r23-career.js. Clubul delegat are antrenament individual în timpul sezonului. Diferența măsurată între start și final exclude trecerea de sezon. Nu reprezintă creșterea anuală netă.',
 '2. Academia. În js/r23-career.js, youthFillAI generează juniorii cu intakeLevel 1. Nivelul academiei AI influențează apoi antrenamentul. academyFill folosește nivelul și la generarea juniorilor clubului delegat. Pentru a izola efectul trebuie comparate aceleași generații și condiții inițiale.',
 '3. Piața. În js/r24-market.js, recruitmentPlan protejează titularii și restrânge eligibilitatea rezervelor. Un club implicat într-o tranzacție AI anterioară în aceeași fereastră are opțiuni limitate. Merită măsurate ofertele respinse și câștigul sportiv posibil înainte de schimbarea regulilor.',
 '4. Forma și moralul. matchTeam din js/r24-squad.js aplică factorul de condiție al clubului delegat în funcție de formă, moral, coeziune și căpitan. OVR este calculat separat, fără acest coeficient.','',
 '## Metodă și reproducere','',
 'Primul 11, antrenamentele, contractele, listarea, transferurile și academia sunt delegate la fiecare pas. Asistent automat în campionat și cupe. Fără intervenții manuale. Testul verifică restaurarea în memorie după fiecare sezon.',
 'OVR este M.quality pe postul natural. XI folosește titularii reali la începutul meciurilor de campionat contra clubului delegat, două întâlniri per adversar. Cel mai bun XI AI este maximul mediilor pe adversar, apoi media maximelor anuale. Loturile, soldurile și nivelurile se citesc înainte de trecerea de sezon. Fiecare sezon al fiecărei cariere cântărește egal, iar în acel sezon fiecare adversar are aceeași pondere. Punctele și xG sunt ponderate cu numărul de meciuri. Jucătorii păstrați sunt identificați după ID la ambele capete ale sezonului. Sosirile includ schimburi și împrumuturi înregistrate. Juniorii proprii sunt recunoscuți din registrele de promovări. Analiză descriptivă, fără estimarea contribuției cauzale a fiecărei reguli.','',
 'Din rădăcina proiectului cu Node 24, într-un director temporar gol. Fișierele temporare conțin indicatori pe club, fără salvări de carieră.','',
 '~~~sh','workdir=$(mktemp -d)','for country in ROU ENG BRA GER ESP JPN POR DEN RSA; do','  for seed in 123 509 2027; do',
 '    node scripts/audit-mgmt25.mjs "$country" "$seed" > "$workdir/$country$seed.json" || exit 1',
 '  done','done','node scripts/report-mgmt25.mjs "$workdir"','node --test tests/basic-current-mgmt25.test.mjs','~~~','');
 return out.join('\n');
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const traces=reference.map(c=>JSON.parse(readFileSync(resolve(process.argv[2],c.country+c.seed+'.json'))));
 const d=build(traces);
 writeFileSync('docs/mgmt25-results.json',JSON.stringify(d,null,2)+'\n');
 writeFileSync('docs/mgmt25-ai.md',report(d));
}
