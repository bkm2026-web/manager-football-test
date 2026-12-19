// node scripts/report-mgmt24.mjs <folder with COUNTRYseed.json files>
import {countries,seeds,years} from './audit-mgmt24.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const read=p=>JSON.parse(readFileSync(p,'utf8'));
const names=read(new URL('./mgmt21-clubs.json',import.meta.url)).clubs;
export const labels={ROU:'România',ENG:'Anglia',BRA:'Brazilia',GER:'Germania',ESP:'Spania',JPN:'Japonia',POR:'Portugalia',DEN:'Danemarca',RSA:'Africa de Sud'};
const up=r=>r.to<r.tier,down=r=>r.to>r.tier;
export function profile({rows}){
 const promotions=rows.filter(up),observed=promotions.filter(r=>r.season<rows.length);
 let titlesInRow=0,record=0,streak=0,topRun=0,longest=0,division=null,end=null;
 for(const [i,r] of rows.entries()){
  titlesInRow=r.tier===1&&r.rank===1?titlesInRow+1:0;
  record=Math.max(record,titlesInRow);
  streak=rows[i-1]?.tier===r.tier?streak+1:1;
  if(r.tier===1)topRun=Math.max(topRun,streak);
  else if(streak>longest){longest=streak;division=r.tier;end=r.season;}
 }
 return {start:rows[0].tier,finish:rows.at(-1).to,first:promotions[0]?.season,
  d2:rows.find(r=>r.to<=2)?.season,d1:rows.find(r=>r.to===1)?.season,
  played:rows.filter(r=>r.tier===1).length,titles:rows.filter(r=>r.tier===1&&r.rank===1).length,
  record,topRun,longest,division,end,up:promotions.length,down:rows.filter(down).length,
  observed:observed.length,bounce:observed.filter(r=>down(rows[r.season])).length};
}
export function validate(data,previous){
 assert.equal(data.length,countries.length*seeds.length);
 const old=previous.filter(c=>c.arm==='final');
 assert.equal(old.length,12);
 for(const country of countries)for(const [i,seed] of seeds.entries()){
  const club=data.find(c=>c.country===country&&c.seed===seed);
  assert.equal(club.name,names[country][[1,0,2][i]]);
  assert.equal(club.rows.length,years);
  for(const [j,r] of club.rows.entries()){
   assert.equal(r.season,j+1);
   if(j)assert.equal(r.tier,club.rows[j-1].to);
   assert.ok(Number.isInteger(r.to)&&r.to>=1&&r.to<=club.rows[0].tier&&Math.abs(r.to-r.tier)<=1);
   assert.ok(r.rank>=1&&r.rank<=r.clubs&&r.games>0&&r.points>=0&&r.points<=3*r.games);
   assert.ok(r.changes<=r.games&&r.week+r.light<=r.games);
   assert.ok(Object.values(r).every(Number.isFinite));
  }
  const p=profile(club);
  assert.equal(p.start-p.up+p.down,p.finish);
 }
 for(const ref of old){
  const c=data.find(x=>x.country===ref.country&&x.seed===ref.seed);
  assert.equal(c.name,ref.name);
  assert.deepEqual(c.rows.slice(0,6),ref.rows);
 }
}
export function summarize(data){
 const p=data.map(profile),all=data.flatMap(c=>c.rows);
 const n=f=>p.filter(f).length,sum=k=>p.reduce((s,x)=>s+x[k],0);
 const total=k=>all.reduce((s,x)=>s+x[k],0);
 const stable=data.filter(c=>c.rows.slice(10).every(r=>r.tier===1));
 const windows=[11,21].map(first=>{
  const rows=stable.flatMap(c=>c.rows.slice(first-1,first+4));
  const sumField=k=>rows.reduce((s,r)=>s+r[k],0);
  const average=k=>(sumField(k)/sumField('games')).toFixed(2).replace('.',',');
  return '| S'+first+'–'+(first+4)+' | '+rows.length+' | '+rows.filter(r=>r.rank===1).length+' | '+average('points')+' | '+average('xgd')+' |';
 });
 const out=['# MGMT-24 · Progres pe 25 de sezoane','',
 'Versiunea [MGMT-23](https://github.com/bkm2026-web/manager-football-test/commit/add889892bfc0380984c550f87270a6329c05877) pe Test. Cluburi nou create în ultima divizie. Primul 11, antrenamentele, contractele, listarea, transferurile și academia sunt delegate. Asistent automat în campionat și cupe. Fără intervenții manuale.','',
 data.length+' cariere, '+all.length+' sezoane, '+total('games')+' meciuri de campionat și '+total('cups')+' de cupă. '+sum('up')+' promovări și '+sum('down')+' retrogradări. Dintre cele '+sum('observed')+' promovări cu un sezon ulterior observat, '+sum('bounce')+' au fost urmate imediat de retrogradare.','',
 '## Evoluția cumulată','',
 '| După sezon | Cel puțin o promovare | Acces în D1 | În D1 la finalul sezonului |',
 '|---|---:|---:|---:|'];
 for(const t of [5,10,17,20,25])out.push('| '+[t,n(x=>x.first<=t),n(x=>x.d1<=t),data.filter(c=>c.rows[t-1].to===1).length].join(' | ')+' |');
 out.push('',n(x=>x.topRun>=3)+' cluburi au jucat minimum trei sezoane consecutive în D1. '+n(x=>x.titles>0)+' cluburi au câștigat '+sum('titles')+' titluri. '+n(x=>x.longest>=10)+' cluburi au jucat cel puțin zece sezoane consecutive în aceeași divizie inferioară.','',
 '## Concentrarea titlurilor','',
 n(x=>x.record>=5)+' cluburi au câștigat cel puțin cinci titluri consecutive. În S21–S25, '+all.filter(r=>r.season>20&&r.tier===1&&r.rank===1).length+' din '+all.filter(r=>r.season>20&&r.tier===1).length+' sezoane jucate în D1 s-au încheiat cu titlul. Fiecare carieră are propria competiție. Aceste proporții descriu doar cluburile urmărite.','',
 'Cele '+stable.length+' cluburi aflate continuu în D1 între S11 și S25 oferă o comparație pe același grup. Selecția favorizează cluburile stabile. Diferența xG este diferența dintre golurile așteptate pentru și contra.','',
 '| Interval | Sezoane D1 | Titluri | Puncte/meci | Diferență xG/meci |','|---|---:|---:|---:|---:|',...windows,'',
 '## Parcursul fiecărui club','',
 '| Țară | Club | Seed | Start | Prima promovare | Acces D1 | Maxim atins | După S17 | După S25 | Sezoane jucate în D1 | Titluri | Titluri consecutive (max.) | Cea mai lungă serie sub D1 |',
 '|---|---|---:|---|---|---|---|---|---|---:|---:|---:|---|');
 for(const [i,c] of data.entries()){
  const x=p[i];
  out.push('| '+[labels[c.country],c.name,c.seed,'D'+x.start,x.first||'—',x.d1||'—','D'+Math.min(...c.rows.map(r=>r.to)),'D'+c.rows[16].to,'D'+x.finish,x.played,x.titles,x.record,'D'+x.division+' · S'+(x.end-x.longest+1)+'–'+x.end].join(' | ')+' |');
 }
 out.push('','Accesul se înregistrează la promovare, inclusiv în S25. Sezoanele jucate folosesc divizia de la începutul sezonului. O serie include ultimul sezon disputat chiar dacă se termină cu promovare. Selecția cu trei cariere pe țară descrie aceste trasee și nu estimează probabilități naționale. O țară cu două ligi necesită o singură promovare. Anglia necesită cinci.','',
 '## Reproducere în Node 24','','Din rădăcina proiectului, cu un director temporar gol. Fiecare sezon verifică delegarea la fiecare pas, punctajul, divizia următoare și restaurarea în memorie. Primele șase sezoane ale celor 12 cluburi comune coincid cu MGMT-23.','','~~~sh',
 'workdir=$(mktemp -d)',
 'for country in '+countries.join(' ')+'; do',
 '  for seed in '+seeds.join(' ')+'; do',
 '    node scripts/audit-mgmt24.mjs "$country" "$seed" > "$workdir/$country$seed.json" || exit 1',
 '  done','done','node scripts/report-mgmt24.mjs "$workdir"','node --test tests/basic-current-mgmt24.test.mjs','~~~','');
 return out.join('\n');
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const data=Object.keys(labels).flatMap(c=>seeds.map(s=>read(resolve(process.argv[2],c+s+'.json'))));
 validate(data,read('docs/mgmt23-results.json'));
 writeFileSync('docs/mgmt24-results.json','[\n'+data.map(c=>JSON.stringify(c)).join(',\n')+'\n]\n');
 writeFileSync('docs/mgmt24-progress.md',summarize(data));
}
