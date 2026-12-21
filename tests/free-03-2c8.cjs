const M=require(process.cwd()+'/js/r23-match.js'),assert=require('node:assert/strict'),fs=require('node:fs');
const plan={...M.defaults,...M.advancedDefaults};
function game(seed,n=13){
 const team=id=>({id,name:id,players:Array.from({length:n},(_,i)=>({id:id+i,name:'P'+i,role:M.roles[i]||'MID',energy:100,minutes:0,defend:60,pass:65,pace:65,finish:60,save:60,stamina:70}))});
 const h=team('r23:club'),a=team('other'),xi=t=>t.players.slice(0,11).map(p=>p.id);
 const basic={blocked:[],restricted:[]};
 return M.advance(M.create(h,a,xi(h),xi(a),plan,plan,seed,{home:basic,away:basic},2,{version:1,calibration:1,spatial:1,managedId:h.id}),'live');
}
const ui=fs.readFileSync(process.cwd()+'/js/r23-manager-ui.js','utf8');
const {drawSpatial,shotMotion}=Function('tr','root',ui.slice(ui.indexOf('function drawMatchPlayer'),ui.indexOf('// Read-only representation of the selected formation'))+';return {drawSpatial,shotMotion}')((a,b)=>a,{devicePixelRatio:1});
const m=M.advance(game(42),'period'),frames=M.spatialFrames(m),before=JSON.stringify({frames,m});
const fields={},gradient=()=>({addColorStop(){}});
let layers=0;
const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient},{get:(obj,key)=>obj[key]??(()=>{})});
const canvas={getBoundingClientRect:()=>({width:800,height:400}),ownerDocument:{createElement(){layers++;return {getContext:()=>ctx}}}};
const p={ctx,canvas,m,frames,host:{querySelector:k=>fields[k]??={},dataset:{}},palette:{home:'#1fa3fb',away:'#fafcff'},kit:{},trim:'#124698',userSide:'home',names:{}};
const seen=new Set();
for(const [i,f] of frames.entries()){
 if(f.kind!=='shot')continue;
 seen.add(f.outcome);seen.add(f.side);
 p.i=i;
 assert.deepEqual(shotMotion(f,.14).ball,f.from);
 assert.ok(shotMotion(f,.4).lift>0);
 const contact=shotMotion(f,.68),end=shotMotion(f,1);
 assert.ok(contact.ball.every((v,k)=>Math.abs(v-f.to[k])<1e-6));
 assert.equal(shotMotion(f,.82).recoil>0,f.outcome==='goal');
 if(f.outcome==='save')assert.deepEqual(end.ball,contact.ball);
 else assert.ok((end.ball[0]-contact.ball[0])*end.dir>0);
 const score=f.score.slice();
 drawSpatial(p,.67);
 assert.equal(fields['[data-mfw109-result]'].textContent,score.join(' – '));
 if(f.outcome==='goal')score[f.side==='home'?0:1]++;
 for(const t of [.68,.82,1]){
  drawSpatial(p,t);
  assert.equal(fields['[data-mfw109-result]'].textContent,score.join(' – '));
 }
}
assert.deepEqual(seen,new Set(['goal','miss','save','home','away']));
assert.equal(layers,1);
assert.equal(JSON.stringify({frames,m}),before);
console.log('C8 OK');
