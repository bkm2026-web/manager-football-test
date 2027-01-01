import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {countries,seeds,years,arms} from '../scripts/audit-mgmt23.mjs';
import C from '../js/r23-career.js';
import M from '../js/r23-match.js';
import T from '../js/r24-market.js';
const source=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const lib=source('js/r23-career.js');
// STAB-02: FREE-04.19 added a market-module destructure (T) inside the extracted career slice.
const plan=new Function('M','T',lib.slice(lib.indexOf('function delegatedPlan('),lib.indexOf('function setupMatch('))+';return delegatedPlan')(M,T);
const q={autoLineup:true,autoTraining:true};
const s={managementBasic:q,unifiedMatchVersion:1};
const base={...M.defaults,...M.advancedDefaults};
const squad=()=>({players:M.roles.map((role,id)=>({role,id,energy:100,pace:60,stamina:62,pass:60,defend:60}))});
test('MGMT23 respects custom plans, partial delegation and manual or semi-auto kickoff',()=>{
 const t=squad(),o=squad(),ids=t.players.map(p=>p.id);
 for(const mode of [undefined,'semi','manual'])assert.equal(plan(s,mode,t,o,ids,base),base);
 for(const opt of ['autoLineup','autoTraining'])assert.equal(plan({...s,managementBasic:{...q,[opt]:false}},'auto',t,o,ids,base),base);
 for(const custom of [{...base,build:'direct'},{...base,formation:'4-4-2'},{...base,tempo:'quick'}])assert.equal(plan(s,'auto',t,o,ids,custom),custom);
});
test('MGMT23 reads opponent and energy, without mutating either roster or the default plan',()=>{
 const t=squad(),o=squad(),ids=t.players.map(p=>p.id);
 const pick=()=>plan(s,'auto',t,o,ids,base);
 const snapshot=JSON.stringify({t,o,base});
 assert.equal(pick().press,'high');
 assert.equal(JSON.stringify({t,o,base}),snapshot);
 for(const p of o.players)p.stamina=75;
 assert.equal(pick(),base);
 for(const p of t.players)if(p.role==='MID')p.pass=75;
 assert.equal(pick().build,'short');
 for(const p of t.players)p.energy=90;
 for(const p of o.players)if(p.role==='FWD')p.pace=80;
 assert.equal(pick().line,'low');
 for(const p of t.players)p.energy=75;
 assert.equal(pick().press,'low');
});
test('MGMT23 auto week survives restore and explicit weekly changes take control',()=>{
 let a=C.createCurrent({country:'ROU',manager:'QA',name:'Test Club',seed:123,color:'#15803d'});
 const cmd=action=>a=C.commandCurrent(a,action);
 const auto=()=>cmd({type:'management-delegate',task:'training',enabled:true});
 auto();
 assert.equal(C.squad(a).trainingEvolution.preset,'advanced');
 assert.deepEqual(C.unpack(C.pack(a)).squad.trainingEvolution,a.squad.trainingEvolution);
 cmd({type:'training-preset',preset:'basic'});
 assert.equal(a.managementBasic.autoTraining,false);
 cmd({type:'training-week',day:1,session:'rest'});
 const week=a.squad.trainingEvolution.week.slice();
 auto();
 assert.deepEqual(a.squad.trainingEvolution.week,week);
 cmd({type:'training-week',day:1,session:'technical'});
 assert.equal(a.managementBasic.autoTraining,false);
});
test('MGMT23 transfer selector and badge field keep native controls and non-shrinking sections',()=>{
 const css=source('css/mfw-route-cx.css')+source('css/mfw-cx-live.css'),ui=source('js/r23-manager-ui.js');
 const fn=new Function('tr',ui.slice(ui.indexOf('function transferControl('),ui.indexOf('function managerTools('))+';return transferControl')((ro,en)=>en);
 for(const [mode,opts] of [['manual',{}],['assisted',{autoTransfers:true}],['auto',{autoTransfers:true,autoListing:true}]]){
  const html=fn(opts,'');
  // FREE-03.2c6: the transfer policy uses the shared compact picker (no native opt-out marker).
  assert.match(html,/<select data-transfer-policy aria-label="Transfers"/);
  assert.ok(!html.includes('data-r251031-native'));
  assert.ok(html.includes('value="'+mode+'" selected'));
  assert.equal(html.match(/<option /g).length,3);
 }
 assert.match(css,/button,select\[data-transfer-policy\][^{]*\{[^}]*min-height:44px!important/);
 assert.match(css,/\[data-step=badge\] \.r2411-fields\{[^}]*display:block!important;overflow-y:auto/);
 assert.match(css,/\[data-r2411-section=colors\]\)\{[^}]*min-height:max-content/);
 assert.match(ui,/<input name="text" maxlength="48"/);
});
test('MGMT23 verifies complete matched cohorts, standings, injuries and adaptation scope',()=>{
 const results=JSON.parse(source('docs/mgmt23-results.json'));
 assert.equal(results.length,countries.length*seeds.length*arms.length);
 for(const country of countries)for(const seed of seeds){
  const set=results.filter(a=>a.country===country&&a.seed===seed);
  assert.deepEqual(set.map(r=>r.arm),arms);
  assert.equal(new Set(set.map(r=>r.name)).size,1);
  for(const a of set){
   assert.equal(a.rows.length,years);
   for(const [i,r] of a.rows.entries()){
    assert.equal(r.season,i+1);
    assert.equal(r.tier,i?a.rows[i-1].to:set[0].rows[0].tier);
    assert.equal(r.games,2*(r.clubs-1));
    assert.ok(r.energy<=100&&r.energy>=0&&r.injuries>=0&&r.points<=3*r.games);
    assert.ok(r.changes<=r.games);
    if(['base','training'].includes(a.arm))assert.equal(r.changes,0);
    if(a.arm==='final')assert.ok(r.press+r.low+r.short<=r.changes);
   }
  }
 }
});
