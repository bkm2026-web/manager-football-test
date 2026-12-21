const assert=require('node:assert/strict'),fs=require('node:fs'),M=require('../js/r23-match');
const ui=fs.readFileSync(__dirname+'/../js/r23-manager-ui.js','utf8');
const line=start=>ui.split('\n').find(l=>l.startsWith(start));
const test=Function('M','tr','esc','C','notice','planLabel','optLabel',[
 line('const stageName='),line('function competitionFixture('),line('function tactics('),
 ui.slice(ui.indexOf('function qualificationRounds'),ui.indexOf('function cupBoard(')),
 'return {qualificationRounds,tactics}'].join('\n'))(M,(a,b)=>b,String,{},String,String,(_,v)=>v);
const entrants=['A','B','C','D'].map(id=>({id,name:id}));
const game=(home,away)=>({home,away,h:1,a:0});
const html=test.qualificationRounds({entrants,rounds:[[game('A','B'),game('C','D')],[{...game('A','C'),a:1,pen:{h:5,a:4}}]]});
assert.equal(html.match(/data-mfw129-match/g).length,3);
assert.match(html,/Semi-finals.*Final.*Penalties 5–4/);
const panel=test.tactics({...M.defaults,...M.advancedDefaults});
for(const k of Object.keys(M.tacticOptions))assert.ok(panel.includes('data-r23-plan="'+k+'"'));
assert.ok(!fs.readFileSync(__dirname+'/../js/r25-ui-workspace.js','utf8').includes('detail.append(label,advanced)'));
