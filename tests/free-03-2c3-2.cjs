const M=require('../js/r23-match.js'),assert=require('node:assert/strict'),fs=require('node:fs');
const plan={...M.defaults,...M.advancedDefaults};
function game(seed,n=13){
 const team=id=>({id,name:id,players:Array.from({length:n},(_,i)=>({id:id+i,name:'P'+i,role:M.roles[i]||'MID',energy:100,minutes:0,defend:60,pass:65,pace:65,finish:60,save:60,stamina:70}))});
 const h=team('r23:club'),a=team('other'),xi=t=>t.players.slice(0,11).map(p=>p.id);
 const basic={blocked:[],restricted:[]};
 return M.advance(M.create(h,a,xi(h),xi(a),plan,plan,seed,{home:basic,away:basic},2,{version:1,calibration:1,spatial:1,managedId:h.id}),'live');
}
const ui=fs.readFileSync(__dirname+'/../js/r23-manager-ui.js','utf8');
const move=Function(ui.slice(ui.indexOf('function moveLivePlayer'),ui.indexOf('function liveBenchHTML'))+';return moveLivePlayer')();
const apply=(m,positions,...subs)=>M.coach(m,'home',plan,[{positions},...subs]);
const replay=m=>M.validateBasic(JSON.parse(JSON.stringify(M.advance(m,'live'))));
let m=game(42),s=m.home,xi=move(s,null,1,9,{});
assert.equal(move(s,xi,9,1,{}),null);
let r=apply(m,xi);
assert.equal(r.home.subs,0);assert.deepEqual(r.home.xi,xi);replay(r);
assert.throws(()=>apply(m,xi.map(()=>xi[0])));
assert.throws(()=>apply(m,[...xi.slice(0,10),s.players[11].id]));
let draft={1:s.players[11].id};
move(s,null,1,9,draft);assert.equal(draft[9],s.players[11].id);
r=apply(m,xi,{slot:9,in:draft[9]});assert.equal(r.home.subs,1);replay(r);
r=apply(m,move(s,xi,0,4,{}));replay(r);
for(let seed=1;seed<500;seed++){
 m=M.advance(game(seed),'period');
 if(m.home.inactive.length&&m.events.some(e=>e.side==='home'&&e.card==='red'))break;
}
s=m.home;const gap=s.xi.findIndex(id=>s.inactive.includes(id));
assert.ok(gap>0);const src=s.xi.findIndex((id,i)=>i>0&&!s.inactive.includes(id));
xi=move(s,null,src,gap,{});r=apply(m,xi);
assert.equal(M.on(r.home).length,M.on(s).length);assert.equal(r.home.xi[gap],s.xi[src]);
assert.throws(()=>apply(m,xi,{slot:src,in:s.players[11].id}));
assert.equal(move(s,null,0,gap,{}),null);replay(r);
const red=m; m=game(42,17);s=m.home;
m=M.advance(M.coach(m,'home',plan,[1,2,3,4,5].map(slot=>({slot,in:s.players[10+slot].id}))),'live');
r=apply(m,move(m.home,null,6,9,{}));assert.equal(r.home.subs,5);replay(r);
console.log('OK');
const render=Function('M','tr','esc','shortPlayerName','pitchFit','pitchLabel','prepOrder','C','draftXI',ui.slice(ui.indexOf('function liveBenchModel'),ui.indexOf('function liveBench(s)'))+';return liveBenchHTML')(M,a=>a,a=>a,p=>p.name,()=>({}),()=>'',a=>a,{playerDisplayName:a=>a},null);
const html=render(red,red.home,{},src,{},'ovr',false,true);
assert.match(html,/data-lb-move/);
assert.match(html,/Liber/);
assert.ok(!html.split('data-lb-slot="'+gap+'"')[1].split('>')[0].includes('disabled'));
console.log('Live bench OK');
