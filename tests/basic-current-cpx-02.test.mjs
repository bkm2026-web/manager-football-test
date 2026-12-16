import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import C from '../js/r23-career.js';
import M from '../js/r23-match.js';
const ui=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
const src=ui.slice(ui.indexOf('function cpxSquadAnalysis('),ui.indexOf('// CPX-01: one read-only next step,'));
const get=lang=>new Function('C','M','tr','role','esc',src+';return {cpxSquadAnalysis,cpxSquadCopy,cpxSquadNote};')(C,M,(a,b)=>lang==='ro'?a:b,r=>r,String);
const A=get('en'),make=country=>C.createCurrent({country,manager:'QA',name:'CPX Squad QA',seed:42,color:'#15803d',globalCapitalVersion:1,globalEconomyVersion:1});
const analyze=s=>A.cpxSquadAnalysis(s,C.user(s).players,id=>C.availability(s,id));
test('CPX-02: actual five formations in five markets, exact positional quality and no save mutation',()=>{
 for(const country of ['AND','ROU','CAN','NGA','ENG']){
  let s=make(country);
  for(const formation of Object.keys(M.formations)){
   s=C.commandCurrent(s,{type:'formation',formation});const raw=C.pack(s),a=analyze(s);
   assert.equal(a.formation,formation);assert.equal(a.lines.reduce((n,x)=>n+x.required,0),11);
   assert.equal(a.lines.reduce((n,x)=>n+x.eligible,0),11);
   assert.deepEqual(analyze(C.unpack(raw)),a);assert.equal(C.pack(s),raw);
   for(const x of a.lines){
    assert.equal(x.required,M.shapeRoles(formation).filter(r=>r===x.role).length);
    for(const p of x.starters)assert.equal(p.ovr,M.positionQuality(C.user(s).players.find(q=>q.id===p.id),x.role));
   }
   for(const lang of ['ro','en'])assert.ok(get(lang).cpxSquadNote(a).includes('data-cpx-squad-insight='));
  }
 }
});
test('CPX-02: coverage, reserve selection, natural depth and locked phases',()=>{
 const s=make('ROU'),ps=C.user(s).players,raw=C.pack(s),selected=new Set(s.lineup);
 const missing=A.cpxSquadAnalysis(s,ps,id=>({eligible:id!==s.lineup[0]}));assert.equal(missing.focus.kind,'coverage');assert.equal(missing.focus.role,'GK');assert.equal(missing.focus.missing,1);
 const noBench=A.cpxSquadAnalysis(s,ps,id=>({eligible:selected.has(id)}));assert.equal(noBench.focus.kind,'depth');assert.ok(noBench.lines.every(x=>x.naturalReserves===0));
 const improved=ps.map(p=>p.role==='GK'&&!selected.has(p.id)?{...p,save:95}:p);
 const selection=A.cpxSquadAnalysis(s,improved,id=>C.availability(s,id));assert.equal(selection.focus.kind,'selection');assert.equal(selection.focus.role,'GK');
 for(const state of [{...s,phase:'live'},{...s,world:{current:{status:'ready'}}}])assert.equal(A.cpxSquadAnalysis(state,ps,id=>C.availability(s,id)),null);
 assert.equal(C.pack(s),raw);
});
test('CPX-02: Home opens existing position filter; only one CPX-01 growth note remains',()=>{
 assert.ok(ui.includes('data-r24121-context="squad-role"'));
 assert.ok(ui.includes("squadFilter=playerRoles.includes(options.id)?options.id:'all'"));
 assert.ok(ui.includes('cpxSquadNote(analysis)'));
 assert.ok(!src.includes('C.command'));
});
