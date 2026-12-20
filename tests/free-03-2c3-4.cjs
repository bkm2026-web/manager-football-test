const fs=require('node:fs'),assert=require('node:assert/strict'),M=require('../js/r23-match.js');
const ui=fs.readFileSync(__dirname+'/../js/r23-manager-ui.js','utf8');
const css=fs.readFileSync(__dirname+'/../css/mfw-cx-live.css','utf8');
const line=key=>ui.split('\n').find(l=>l.startsWith(key));
const part=(first,last)=>ui.slice(ui.indexOf(first),ui.indexOf(last,ui.indexOf(first)));
const env={M,C:{userSide:()=> 'home',playerDisplayName:a=>a},tr:a=>a,esc:a=>a,role:a=>a,planLabel:a=>a,optLabel:(k,v)=>v,dutyLabel:a=>a,shortPlayerName:p=>p.name,prepOrder:a=>a,draftDuties:{},draftSubs:{},draftXI:null};
const render=Function(...Object.keys(env),[
 line('const button='),line('const notice='),line('function tacticalDraftAttrs'),line('function tactics('),
 part('function pitchFit','function nativePitch'),part('function formationPreview','function refreshTacticPresentation'),
 part('function liveDutyPlayers','// MATCHART-02'),
 part('function liveBenchModel','panel.addEventListener'),part('function matchDecisions','function syncMatchDraft'),
 'return matchDecisions'].join('\n'))(...Object.values(env));
let html;
for(const formation of Object.keys(M.formations)){
 const plan={...M.defaults,...M.advancedDefaults,formation};
 const players=Array.from({length:24},(_,i)=>({id:'p'+i,role:M.shapeRoles(formation)[i]||'MID',name:'M. Marin '+i,energy:92,save:50,defend:60,pace:55,pass:70,finish:60}));
 const xi=players.slice(0,11).map(p=>p.id),home={plan,players,xi,used:xi,inactive:[],subs:0};
 const match={spatialVersion:1,flexKeeperVersion:1,home,away:{...home},events:[],minute:5};
 for(const cup of [false,true]){
  html=render({match},plan,cup);
  for(const [key,n] of [['data-lb-slot=',11],['data-lb-in=',13],['data-mfw109-duty=',10],['data-r23-plan=',6],['data-mfw109-formation',1],['class="lb-actions"',1]])assert.equal(html.split(key).length-1,n,key);
  assert.ok(html.includes('data-r23-act="'+(cup?'cup-advance':'coach-step')+'"'));
  assert.ok(html.includes('aria-disabled="true"'));
  assert.ok(html.indexOf('lb-actions')>html.indexOf('lb-duties'));
 }
}
const rules=css.slice(css.indexOf('/* FREE-03.2C3.4'));
assert.match(rules,/\.mfw-lb-scroll,\.lb-settings,\.lb-duties\)\{overflow-y:auto!important/);
assert.match(rules,/grid-template:auto minmax\(0,1fr\) var\(--lb-control\)/);
assert.equal(rules.split('{').length,rules.split('}').length);
console.log('OK: live lineup, 13 reserves, six tactical controls, ten duties, league and cup across all formations');
module.exports=html;
