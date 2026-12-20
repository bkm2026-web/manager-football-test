const M=require('../js/r23-match.js'),assert=require('node:assert/strict'),fs=require('node:fs');
const ui=fs.readFileSync(__dirname+'/../js/r23-manager-ui.js','utf8');
const players=[...M.roles,'MID','DEF'].map((role,i)=>({role,id:'p'+i,name:'Player '+i,energy:90,save:40,defend:80,pace:65,pass:70,finish:50}));
const xi=players.slice(0,11).map(p=>p.id);
const side={players,xi,plan:{...M.defaults,...M.advancedDefaults},inactive:[],used:xi,subs:5};
function render(draftXI=null,moving=true,draft={},slot=1){
 const f=Function('M','tr','esc','shortPlayerName','role','prepOrder','C','draftXI',
 ui.slice(ui.indexOf('function pitchFit('),ui.indexOf('function nativePitch('))+
 ui.slice(ui.indexOf('function liveBenchModel'),ui.indexOf('function liveBench(s)'))+';return liveBenchHTML')
 (M,a=>a,a=>a,p=>p.name,a=>a,a=>a,{playerDisplayName:a=>a},draftXI);
 return f({flexKeeperVersion:1},side,{},slot,draft,'ovr',false,moving);
}
const preview=render(),marker=(s,i)=>s.split('data-lb-slot="'+i+'"')[1].split('</button>')[0];
assert.match(marker(preview,9),/75→50.*13/);
assert.match(marker(preview,9),/data-fit="poor"/);
assert.match(marker(preview,0),/75→36/);
assert.match(marker(preview,2),/75→75/);
const moved=xi.slice();[moved[1],moved[9]]=[moved[9],moved[1]];
const after=render(moved,false);
assert.match(marker(after,9),/75→50/);
assert.match(marker(after,1),/55→68/);
assert.match(marker(render(null,false),1),/90%/);
side.subs=0;
assert.match(marker(render(null,true,{1:'p11'}),9),/68→50/);
assert.deepEqual(side.xi,xi);
console.log('Live OVR OK');
module.exports={preview,after};
