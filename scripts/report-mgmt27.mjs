import {pilot,full} from './audit-mgmt27.mjs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const sum=(rows,k)=>rows.reduce((n,r)=>n+r[k],0);
const ratio=(a,b)=>b?+(a/b).toFixed(6):null;
const avg=(rows,k)=>ratio(sum(rows,k),rows.length);
const win=r=>r.tier===1&&r.rank===1;
export function metrics(rs){
 const buys=sum(rs,'buys'),games=sum(rs,'games'),starts=sum(rs,'starts'),regular=sum(rs,'regular');
 return {seasons:rs.length,games,cups:sum(rs,'cups'),buys,imports:sum(rs,'imports'),free:sum(rs,'free'),
  domestic:buys-sum(rs,'imports')-sum(rs,'free'),ability:ratio(sum(rs,'ability'),buys),
  starts,opportunities:sum(rs,'opportunities'),used:ratio(starts,sum(rs,'opportunities')),
  regular,rate:ratio(regular,buys),unused:sum(rs,'unused'),debt:sum(rs,'debt'),youth:avg(rs,'youth'),
  ai:avg(rs,'ai'),own:avg(rs,'own'),best:avg(rs,'best'),titles:rs.filter(win).length,
  ppg:ratio(sum(rs,'points'),games),xgd:ratio(sum(rs,'xgd'),games),
  up:rs.filter(r=>r.to<r.tier).length,down:rs.filter(r=>r.to>r.tier).length};
}
function describe(rs){
 return {...metrics(rs),start:rs[0].tier,finish:rs.at(-1).to,first:rs.find(r=>r.to<r.tier)?.season??null,
  d1:rs.find(r=>r.to===1)?.season??null,tiers:rs.map(r=>r.tier).join('')};
}
function detail(cases,same){
 const rs=cases.flatMap(c=>c.rows),top=rs.filter(r=>r.tier===1);
 const paths=cases.map(c=>describe(c.rows));
 return {all:metrics(rs),top:metrics(top),late:metrics(top.filter(r=>r.season>20)),
  paired:metrics(rs.filter((r,i)=>same[i])),promoted:paths.filter(p=>p.first).length,
  fast:paths.filter(p=>p.first&&p.first<=5).length,reached:paths.filter(p=>p.d1).length,
  finish:paths.filter(p=>p.finish===1).length,
  periods:Array.from({length:rs.length/cases.length/5},(_,i)=>metrics(rs.filter(r=>Math.floor((r.season-1)/5)===i)))};
}
export function summarize(keys,n,base,trial){
 for(const [arm,cases] of Object.entries({base,trial})){
  assert.equal(cases.length,keys.length);
  for(const [i,c] of cases.entries()){
   assert.deepEqual([c.arm,c.key,c.rows.length],[arm,keys[i],n]);
   assert.equal(c.name,base[i].name);
   for(const [j,r] of c.rows.entries()){
    assert.equal(r.season,j+1);
    assert.equal(r.tier,j?c.rows[j-1].to:base[i].rows[0].tier);
    assert.equal(r.games,2*(r.clubs-1));
    assert.ok(r.to>=1&&r.to<=c.rows[0].tier&&Math.abs(r.to-r.tier)<=1);
    assert.ok(r.starts<=r.opportunities&&r.regular+r.unused<=r.buys&&r.imports+r.free<=r.buys);
    assert.ok(r.ai>0&&r.ai<=r.best&&r.best<=95&&r.own>0&&r.own<=95);
    assert.ok(r.youth>=0&&r.youth<=1);
   }
  }
 }
 const clubs=base.map((c,i)=>({name:c.name,key:c.key,country:c.country,base:describe(c.rows),trial:describe(trial[i].rows)}));
 const same=base.flatMap((c,i)=>c.rows.map((r,j)=>r.tier===trial[i].rows[j].tier));
 return {clubs,base:detail(base,same),trial:detail(trial,same)};
}
export function build(dir){
 const read=(stage,arm,keys)=>keys.map(k=>JSON.parse(readFileSync(resolve(dir,stage,arm+k+'.json'))));
 const p={},f={};
 for(const a of ['base','trial']){
  p[a]=read('pilot',a,pilot);f[a]=read('full',a,full);
  for(const x of p[a]){
   const y=f[a].find(c=>c.key===x.key);
   if(y)assert.deepEqual(y.rows.slice(0,5),x.rows);
  }
 }
 return {reference:'28710f850b53302fb1d99ddfe157bb458a431bf0',pilot:summarize(pilot,5,p.base,p.trial),full:summarize(full,25,f.base,f.trial)};
}
const num=n=>n==null?'—':n.toFixed(2).replace('.',',');
const pct=n=>n==null?'—':(100*n).toFixed(1).replace('.',',')+'%';
const line=xs=>'| '+xs.join(' | ')+' |';
const s=n=>n?'S'+n:'—';
export function report(d){
 const {pilot:p,full:f}=d;
 const out=['# MGMT-27 · Recrutarea AI și primul 11','',
 'Comparație cu [MGMT-26](https://github.com/bkm2026-web/manager-football-test/commit/'+d.reference+'). Primul 11, antrenamentele, contractele, listarea, transferurile și academia sunt delegate la fiecare pas. Asistent automat în campionat și cupe. Fără intervenții manuale.','',
 '## Ipoteză','',
 'Referința evaluează posturile pe baza unui 4-3-3, deși antrenorul AI poate alege dintre cinci formații. Varianta testată estimează formula preferată cu toți jucătorii apți și energie maximă. La cumpărare, noul jucător trebuie să depășească cu minimum două puncte OVR pragul de titular în ambele formule. La schimb, sunt protejați titularii din ambele formule și înlocuitorii necesari în absența lor. Bugetele, frecvența tranzacțiilor permise, prețurile și motorul de meci rămân neschimbate.','',
 '## Recrutarea în divizia activă','',
 '| Indicator | Pilot inițial | Pilot test | 25 sezoane inițial | 25 sezoane test |','|---|---:|---:|---:|---:|'];
 for(const [label,k,fmt] of [['Sezoane','seasons'],['Meciuri de campionat ale clubului delegat','games'],['Meciuri de cupă ale clubului delegat','cups'],['Achiziții AI','buys'],['Interne','domestic'],['Din străinătate','imports'],['Jucători liberi','free'],['OVR la semnare','ability',num],['Titulari în minimum jumătate din meciurile rămase','regular'],['Ponderea acestor achiziții','rate',pct],['Fără titularizare','unused'],['Titularizări după sosire','starts'],['Meciuri disponibile după sosire','opportunities'],['Procentul meciurilor începute ca titular','used',pct],['Titularizări ale absolvenților proprii','youth',pct],['OVR mediu XI AI','ai',num],['OVR cel mai bun rival','best',num],['OVR mediu XI delegat','own',num],['Restanțe la final, observații club × sezon','debt']]){
  out.push(line([label,...[p.base,p.trial,f.base,f.trial].map(v=>(fmt||String)(v.all[k]))]));
 }
 out.push('','## Interpretarea rulării MGMT-27 pe Test','',
 'În eșantionul extins, proporția achizițiilor care devin titulari frecvenți crește în toate cele nouă cariere. Media primului 11 AI scade ușor chiar și în perechile din aceeași divizie. Păstrăm schimbarea pe Test pentru evaluarea recrutării. Nu putem confirma o creștere a calității titularilor.',
 'Cluburile delegate retrogradează mai des și continuă să domine în ultimele cinci sezoane din D1. Înainte de lansare, merită repetate carierele cu alte valori inițiale pentru a verifica stabilitatea după promovare.');
 out.push('','## Echilibru sportiv pe 25 de sezoane','',
 '| Indicator | Referință | Test |','|---|---:|---:|');
 for(const [label,get] of [
  ['Cluburi promovate până în S5',q=>q.fast],['Cluburi promovate cel puțin o dată',q=>q.promoted],['Promovări',q=>q.all.up],['Retrogradări',q=>q.all.down],
  ['Cluburi ajunse în D1',q=>q.reached],['Cluburi în D1 după S25',q=>q.finish],
  ['Titluri / sezoane în D1',q=>q.top.titles+' / '+q.top.seasons],['Titluri / sezoane în D1 în S21–25',q=>q.late.titles+' / '+q.late.seasons],
  ['Puncte pe meci în D1',q=>num(q.top.ppg)],['Diferență xG pe meci în D1',q=>num(q.top.xgd)],
  ['Perechi club–sezon în aceeași divizie',q=>q.paired.seasons],['OVR XI AI în aceste perechi',q=>num(q.paired.ai)],
  ['OVR cel mai bun rival în aceste perechi',q=>num(q.paired.best)],['OVR XI delegat în aceste perechi',q=>num(q.paired.own)],
  ['Titularizări după sosire în aceste perechi',q=>pct(q.paired.used)],['Achiziții în aceste perechi',q=>q.paired.buys]
 ])out.push(line([label,get(f.base),get(f.trial)]));
 out.push('','## Trasee individuale','',
 'Fiecare pereche compară referința cu varianta de test. Anul promovării este cel în care clubul obține accesul în divizia superioară.','',
 '| Club | Seed | Achiziții AI | Titulari frecvenți | XI AI | Prima promovare | Acces D1 | După S25 | Titluri |','|---|---:|---:|---:|---:|---|---|---|---:|');
 for(const c of f.clubs){
  const pair=(k,format=String)=>format(c.base[k])+' → '+format(c.trial[k]);
  out.push(line([c.name,c.key.slice(3),pair('buys'),pair('regular'),pair('ai',num),pair('first',s),pair('d1',s),pair('finish',n=>'D'+n),pair('titles')]));
 }
 out.push('','## Metodă și limite','',
 'Pilotul are patru cluburi pe cinci sezoane. Testul extins are nouă cluburi din șapte țări pe 25 de sezoane, inclusiv cele trei cluburi românești. Trei cariere din pilot se regăsesc în testul extins. Primele cinci sezoane ale fiecăreia sunt verificate pentru reproducere exactă. Nu însumăm rezultatele celor două eșantioane.',
 'Sunt observate toate formațiile de start din campionatul activ, inclusiv AI contra AI. Pentru fiecare achiziție făcută de un club activ prin piața independentă AI se numără meciurile de campionat jucate ulterior de cumpărător până la sfârșitul sezonului. Zilele libere și meciurile de dinaintea transferului sunt excluse. Absențele prin accidentare sau suspendare rămân în numitor. Titular frecvent înseamnă minimum jumătate din partidele rămase.',
 'OVR la semnare se referă doar la jucătorii aleși de cumpărător, inclusiv cei liberi. Nu include jucătorii primiți de vânzător la schimb, promovările din academie sau acordurile separate ale managerului. Pentru academie, indicatorul este ponderea titularizărilor jucătorilor promovați de clubul la care joacă. OVR mediu XI folosește valoarea pe postul natural. Fiecare sezon are pondere egală. Cel mai bun rival este clubul AI cu cea mai mare medie XI în acel sezon.',
 'Perechile din aceeași divizie limitează diferențele de nivel între ligi. Loturile, adversarii și rezultatele pot totuși să difere după un transfer. Numărul de cluburi nu permite generalizarea la toate carierele.','',
 '## Reproducere','',
 'Node 24. BASE indică versiunea MGMT-26, iar TRIAL versiunea experimentală. Fiecare rulare are proces propriu. Rezultatele temporare sunt statistici, fără salvări de carieră.','',
 '~~~sh','tmp=$(mktemp -d)','mkdir "$tmp/pilot" "$tmp/full"',
 'for arm in base trial; do','  root="$BASE"','  if [ "$arm" = trial ]; then root="$TRIAL"; fi',
 '  for key in '+pilot.join(' ')+'; do','    node scripts/audit-mgmt27.mjs "$root" "$arm" "$key" 5 > "$tmp/pilot/$arm$key.json" || exit 1','  done',
 '  for key in '+full.join(' ')+'; do','    node scripts/audit-mgmt27.mjs "$root" "$arm" "$key" 25 > "$tmp/full/$arm$key.json" || exit 1','  done','done',
 'node scripts/report-mgmt27.mjs "$tmp"','node --test tests/basic-current-mgmt27.test.mjs','~~~','');
 return out.join('\n');
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const d=build(process.argv[2]);
 writeFileSync('docs/mgmt27-results.json',JSON.stringify(d,null,2)+'\n');
 writeFileSync('docs/mgmt27-recruitment.md',report(d));
}
