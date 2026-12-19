import {refs} from './audit-mgmt26.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const sum=(xs,f)=>xs.reduce((a,x)=>a+f(x),0);
const ratio=(x,n)=>n?+(x/n).toFixed(5):null;
const avg=(xs,f)=>ratio(sum(xs,f),xs.length);
const win=r=>r.tier===1&&r.rank===1;
export function path(rows){
 let best=0,streak=0;
 for(const r of rows){
  streak=win(r)?streak+1:0;
  best=Math.max(best,streak);
 }
 return {first:rows.find(r=>r.to<r.tier)?.season??null,d1:rows.find(r=>r.to===1)?.season??null,
  finish:rows.at(-1).to,up:rows.filter(r=>r.to<r.tier).length,down:rows.filter(r=>r.to>r.tier).length,
  titles:rows.filter(win).length,streak:best,played:rows.filter(r=>r.tier===1).length,
  late:rows.filter(r=>r.season>20&&win(r)).length,tiers:rows.map(r=>r.tier).join('')};
}
export function league(rows){
 const games=sum(rows,r=>r.games);
 return {seasons:rows.length,games,cups:sum(rows,r=>r.cups),titles:rows.filter(win).length,
  ppg:ratio(sum(rows,r=>r.points),games),xgd:ratio(sum(rows,r=>r.xgd),games),
  own:avg(rows,r=>r.own),ai:avg(rows,r=>r.ai),best:avg(rows,r=>r.best),
  arrears:sum(rows,r=>r.arrears),rivals:sum(rows,r=>r.clubs-1)};
}
export function growth(rows){
 const g={};
 for(const r of rows)for(const [k,v] of Object.entries(r.growth)){
  const [team,age]=k.split('/');
  for(const name of [k,team+'/'+age+'/all']){
   const a=g[name]??={n:0,from:0,during:0,net:0,top:0,eligible:0,saved:0};
   for(const f in a)a[f]+=v[f]??0;
  }
 }
 return Object.fromEntries(Object.keys(g).sort().map(k=>{
  const v=g[k];
  return [k,{...v,annual:ratio(v.net,v.n),initial:ratio(v.from,v.n),inSeason:ratio(v.during,v.n)}];
 }));
}
function profile(cases,shared){
 const rows=cases.flatMap(c=>c.rows),paths=cases.map(c=>path(c.rows));
 const panel=cases.filter((c,i)=>shared[i]).flatMap(c=>c.rows.slice(10));
 const d1=rows.filter(r=>r.tier===1),late=d1.filter(r=>r.season>20);
 return {total:league(rows),d1:league(d1),late:league(late),growth:growth(rows),
  periods:[1,6,11,16,21].map(i=>{
   const slice=rows.filter(r=>r.season>=i&&r.season<i+5);
   const v=growth(slice);
   return {start:i,d1:league(slice.filter(r=>r.tier===1)),own:v['own/30plus/regular'],ai:v['ai/30plus/regular']};
  }),
  common:[11,16,21].map(i=>league(panel.filter(r=>r.season>=i&&r.season<i+5))),
  reached:[5,10,17,25].map(t=>({season:t,promoted:paths.filter(p=>p.first&&p.first<=t).length,
    d1:paths.filter(p=>p.d1&&p.d1<=t).length,atTop:cases.filter(c=>c.rows[t-1].to===1).length})),
  up:sum(paths,p=>p.up),down:sum(paths,p=>p.down),long:paths.filter(p=>p.streak>=5).length,
  max:Math.max(...paths.map(p=>p.streak)),champions:paths.filter(p=>p.titles).length};
}
export function build(base,trial){
 for(const [arm,cases] of Object.entries({base,trial})){
  assert.equal(cases.length,refs.length);
  for(const [i,c] of cases.entries()){
   const ref=refs[i];
   assert.deepEqual([c.arm,c.country,c.seed,c.name,c.rows.length],[arm,ref.country,ref.seed,ref.name,25]);
   for(const [j,r] of c.rows.entries()){
    if(!j||arm==='base')for(const [k,v] of Object.entries(ref.rows[j]))assert.equal(r[k],v);
    assert.equal(r.season,j+1);
    assert.equal(r.tier,j?c.rows[j-1].to:ref.rows[0].tier);
    assert.ok(Math.abs(r.tier-r.to)<=1&&r.to>=1&&r.to<=c.rows[0].tier);
    assert.ok(r.own>0&&r.ai>0&&r.best>=r.ai&&r.best<=95);
    assert.equal(r.games,2*(r.clubs-1));
    for(const v of Object.values(r.growth)){
     assert.ok(v.n>0&&v.top<=v.n&&(v.saved||0)<=(v.eligible||0)&&(v.eligible||0)<=v.n);
    }
   }
  }
 }
 const stable=c=>c.rows.slice(10).every(r=>r.tier===1);
 const shared=base.map((c,i)=>stable(c)&&stable(trial[i]));
 const clubs=base.map((c,i)=>({name:c.name,country:c.country,seed:c.seed,shared:shared[i],
  base:path(c.rows),trial:path(trial[i].rows)}));
 return {baseline:'28193a03f40e40cd4912ffd4eeb73e8e3099381c',clubs,
  shared:shared.filter(Boolean).length,base:profile(base,shared),trial:profile(trial,shared)};
}
const fmt=(x,n=2)=>x==null?'—':x.toFixed(n).replace('.',',');
const pct=r=>fmt(100*r.titles/r.seasons,1)+'%';
const season=x=>x?'S'+x:'—';
const row=xs=>'| '+xs.join(' | ')+' |';
export function report(d){
 const b=d.base,t=d.trial,reg='ai/30plus/regular',v=t.growth[reg];
 const lines=['# MGMT-26 · Dezvoltarea anuală a seniorilor AI','',
 'Două variante pe aceleași 27 de cluburi din 9 țări. Fiecare carieră pornește din ultima divizie și rulează 25 de sezoane. [Referința MGMT-25](https://github.com/bkm2026-web/manager-football-test/commit/'+d.baseline+') reproduce toate cele 675 de rezultate anuale MGMT-24. Varianta testată reproduce integral primul sezon al fiecărui club, până la prima aplicare a regulii.','',
 '## Decizie · Regula rămâne experimentală','',
 'Declinul anual al veteranilor AI folosiți constant s-a apropiat de cel al clubului delegat. În schimb, mai puține cluburi au promovat în primele cinci sezoane, iar ponderea titlurilor câștigate de cluburile delegate în S21–25 a crescut. Varianta a schimbat și traseul de calificare urmărit de testul WLIVE-12B.4C. Nu activăm regula în joc.','',
 '## Regula evaluată','',
 'După un sezon cu minimum 1.350 de minute de campionat, un jucător AI în vârstă de 30–34 de ani pe parcursul sezonului poate păstra un punct din atributul principal la schimbarea anului. Portarii păstrează la intervenții, fundașii la apărare, mijlocașii la pase și atacanții la finalizare. Celelalte atribute își păstrează declinul normal. Jucătorii managerului, împrumuturile returnate, echipele inactive și carierele fără sistemul actual de antrenament sunt excluse. Nu există schimbări în motorul de meci, economie sau regulile de promovare.','',
 '## Efect direct','',
 'Pentru '+v.eligible+' observații eligibile, comparația cu declinul normal al acelorași jucători a găsit '+v.saved+' cazuri cu un punct OVR păstrat. În rest, rotunjirea sau limitele atributelor nu modifică OVR. Fiecare jucător AI de 30+ ani păstrat la club a fost verificat pe toate cele șase atribute în varianta testată. Niciunul nu a primit un OVR mai mare decât înainte de îmbătrânire.','',
 '## Evoluția anuală a jucătorilor cu minimum 1.350 de minute','',
 'OVR la începutul sezonului următor minus OVR la începutul sezonului analizat. Grupele folosesc vârsta din sezonul analizat. Grupa 30+ include și jucătorii de 35 de ani, cărora li se aplică declinul obișnuit.','',
 '| Vârsta | Delegat inițial | AI inițial | Delegat test | AI test | Observații AI inițial / test |',
 '|---|---:|---:|---:|---:|---:|'];
 for(const [age,label] of Object.entries({u23:'≤23', '24to27':'24–27','28to29':'28–29','30plus':'30+'})){
  const get=(arm,k)=>arm.growth[k+'/'+age+'/regular'];
  lines.push(row([label,...[b,t].flatMap(arm=>['own','ai'].map(k=>fmt(get(arm,k).annual))),get(b,'ai').n+' / '+get(t,'ai').n]));
 }
 lines.push('','## Verificarea echilibrului sportiv','',
 '| Indicator | Inițial | Test |','|---|---:|---:|');
 for(const [label,f] of [
  ['Sezoane',x=>x.total.seasons],['Meciuri de campionat',x=>x.total.games],['Meciuri de cupă',x=>x.total.cups],
  ['Prima promovare până în S5',x=>x.reached[0].promoted],['Fără promovare în 25 de sezoane',x=>d.clubs.length-x.reached[3].promoted],['Promovări',x=>x.up],['Retrogradări',x=>x.down],
  ['Acces D1 până în S17',x=>x.reached[2].d1],['Acces D1 până în S25',x=>x.reached[3].d1],['În D1 după S25',x=>x.reached[3].atTop],
  ['Cluburi campioane',x=>x.champions],['Serii de minimum cinci titluri (cluburi)',x=>x.long],
  ['Cea mai lungă serie de titluri',x=>x.max],['Titluri / sezoane în D1',x=>x.d1.titles+' / '+x.d1.seasons],
  ['Titluri / sezoane D1 în S21–25',x=>x.late.titles+' / '+x.late.seasons+' ('+pct(x.late)+')'],
  ['Puncte pe meci în D1',x=>fmt(x.d1.ppg)],['Diferență xG pe meci în D1',x=>fmt(x.d1.xgd)],
  ['Cluburi AI cu restanțe / observații la sfârșit de sezon',x=>x.total.arrears+' / '+x.total.rivals]
 ])lines.push(row([label,f(b),f(t)]));
 const count=f=>d.clubs.filter(c=>f(c.base,c.trial)).length;
 const noUp=d.clubs.filter(c=>!c.trial.first).map(c=>c.name);
 lines.push('','La finalul S25, '+count((x,y)=>y.finish<x.finish)+' cluburi sunt într-o divizie superioară față de referință, '+count((x,y)=>y.finish===x.finish)+' în aceeași divizie și '+count((x,y)=>y.finish>x.finish)+' într-o divizie inferioară. '+(noUp.length?'Cluburi fără promovare în test — '+noUp.join(', ')+'.':'Toate au promovat cel puțin o dată.'),
  '',count((x,y)=>y.titles>x.titles)+' cluburi au câștigat mai multe titluri, '+count((x,y)=>y.titles<x.titles)+' au câștigat mai puține. Schimbarea mediei nu implică o schimbare uniformă a dificultății pentru fiecare club.');
 lines.push('','### Aceleași '+d.shared+' cluburi prezente continuu în D1 din S11 în ambele variante','',
 'Această selecție favorizează cluburile stabile. Ponderea titlurilor pentru toate cluburile din D1 este afișată separat mai sus.','',
 '| Interval | Titluri inițial / test | XI delegat inițial / test | XI AI inițial / test | Cel mai bun rival inițial / test | Δ xG pe meci inițial / test |',
 '|---|---:|---:|---:|---:|---:|');
 for(const [i,x] of b.common.entries()){
  const y=t.common[i],pair=k=>fmt(x[k])+' / '+fmt(y[k]);
  lines.push(row(['S'+(11+5*i)+'–'+(15+5*i),x.titles+' / '+y.titles+' din '+x.seasons,pair('own'),pair('ai'),pair('best'),pair('xgd')]));
 }
 lines.push('','## Parcursul fiecărui club','',
 'Fiecare pereche compară referința cu varianta testată. Accesul în D1 se înregistrează la promovare. Titlul este numărat numai pentru un sezon efectiv jucat în D1.','',
 '| Țară | Club | Seed | Prima promovare | Acces D1 | După S25 | Titluri | Serie maximă |','|---|---|---:|---|---|---|---:|---:|');
 for(const c of d.clubs){
  const pair=(k,f=String)=>f(c.base[k])+' → '+f(c.trial[k]);
  lines.push(row([c.country,c.name,c.seed,pair('first',season),pair('d1',season),pair('finish',v=>'D'+v),pair('titles'),pair('streak')]));
 }
 lines.push('','## Metodă și limite','',
 'Primul 11, antrenamentul, contractele, listarea, transferurile și academia sunt delegate la fiecare pas. Asistent automat în campionat și cupe. La fiecare trecere de sezon se verifică punctajul, divizia și restaurarea în memorie.',
 'Comparația individuală cere același jucător la același club la început, la final și la deschiderea sezonului următor, inclusiv după promovare sau retrogradare. Jucătorii transferați în afara clubului la aceste momente, retrași și eliberați nu intră în medie. O observație este un jucător într-un sezon, nu o persoană unică.',
 'Pentru XI se folosesc titularii reali din campionat contra clubului delegat, în ambele manșe. Cel mai bun rival este cel cu cea mai mare medie anuală în aceste meciuri. Fiecare sezon are pondere egală în mediile XI. Punctele și xG sunt raportate la numărul de partide.',
 'După prima trecere de sezon, evoluția competițiilor și transferurile pot diverge. Diferențele dintre cariere nu izolează efectul asupra fiecărui rezultat. Trei cluburi pe țară nu estimează frecvențele la nivel național.','',
 '## Reproducere','',
 'Node 24. Rulați din rădăcina proiectului MGMT-26, care păstrează jocul MGMT-25. Scriptul creează și șterge o copie temporară pentru fiecare simulare experimentală.','',
 '~~~sh','tmp=$(mktemp -d)','mkdir "$tmp/base" "$tmp/trial"','for arm in base trial; do',
 '  root="."',
 '  for country in ROU ENG BRA GER ESP JPN POR DEN RSA; do','    for seed in 123 509 2027; do',
 '      node scripts/audit-mgmt26.mjs "$root" "$arm" "$country" "$seed" > "$tmp/$arm/$country$seed.json" || exit 1',
 '    done','  done','done','node scripts/report-mgmt26.mjs "$tmp"','node --test tests/basic-current-mgmt26.test.mjs','~~~','');
 return lines.join('\n');
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const cases=arm=>refs.map(c=>JSON.parse(readFileSync(resolve(process.argv[2],arm,c.country+c.seed+'.json'))));
 const d=build(cases('base'),cases('trial'));
 writeFileSync('docs/mgmt26-results.json',JSON.stringify(d,null,2)+'\n');
 writeFileSync('docs/mgmt26-seniors.md',report(d));
}
