// Independent cross-check on foreign leagues. Only league podiums are uniformly
// available for rivalries here. Keep this sample separate from the domestic one.
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {strictEqual,ok} from 'node:assert';
import B from '../js/r24-competition.js';
import catalog from '../js/r23-catalog.js';
import H from '../js/mfw-champions.js';

const [output,...files]=process.argv.slice(2);
if(!output||!files.length)throw Error('Indică fișierul CSV și salvările demonstrative generate de bal:rivals');
const countries=new Map(),origins=new Set();
for(const file of files){
  const s=JSON.parse(JSON.parse(gunzipSync(readFileSync(file))).payload);
  ok(!origins.has(s.country),'Alege câte o simulare din fiecare țară de origine');
  origins.add(s.country);
  for(const {code,name} of catalog.forCareer(s)){
    if(code===s.country)continue;
    const seasons=s.competitionBasic.seasons.map(({season})=>({season,
      divisions:[1,2].map(tier=>({tier,table:B.archivedTable(s,code,season,tier)}))}));
    for(const [i,{divisions}] of seasons.entries()){
      const [d1,d2]=divisions.map(d=>d.table);
      strictEqual(d1.length,20);
      strictEqual(d2.length,20);
      strictEqual(new Set([...d1,...d2].map(t=>t.id)).size,40);
      if(i){
        const prev=seasons[i-1].divisions;
        const expected=new Set([...prev[0].table.slice(0,18),...prev[1].table.slice(0,2)].map(t=>t.id));
        ok(d1.every(t=>expected.has(t.id)),code+' S'+(i+1));
      }
    }
    const rows=H.history({competitionBasic:{seasons}});
    strictEqual(H.summary(rows).known,seasons.length-1);
    if(!countries.has(code))countries.set(code,{code,name,rows:[],sources:[]});
    const group=countries.get(code);
    group.rows.push(...rows);
    group.sources.push(s.country);
  }
}
const groups=[...countries.values()].sort((a,b)=>a.code.localeCompare(b.code));
const csv=['Țară;Cod;Originea salvărilor;Sezoane;Titluri comparabile;Surprize 3–10;Surprize 11–20;Rivale consacrate;Nou-promovate;Titluri apărate;Titluri recâștigate;Dinastii;Serie maximă;Urmări observate;Ieșiri de pe podium;Locuri 11–20;Coborâri în D2;Reveniri în D1'];
const total=groups.flatMap(g=>g.rows);
for(const {code,name,rows,sources} of [...groups,{code:'',name:'Total',rows:total,sources:[...origins]}]){
  const m=H.summary(rows);
  csv.push([name,code,sources.join(', '),m.seasons,m.known,m.moderate,m.major,m.rivals,m.promoted,m.defended,m.regained,
    m.dynasties,m.longest,m.observed,m.offPodium,m.bottom,m.down,m.up].join(';'));
}
writeFileSync(output,'\uFEFF'+csv.join('\r\n')+'\r\n');
console.log(groups.length,'țări',H.summary(total));
