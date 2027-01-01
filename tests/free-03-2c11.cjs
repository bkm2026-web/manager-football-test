const M=require(process.cwd()+'/js/r23-match.js'),assert=require('node:assert/strict'),fs=require('node:fs');
const plan={...M.defaults,...M.advancedDefaults};
function game(seed,n=13){
 const team=id=>({id,name:id,players:Array.from({length:n},(_,i)=>({id:id+i,name:'P'+i,role:M.roles[i]||'MID',energy:100,minutes:0,defend:60,pass:65,pace:65,finish:60,save:60,stamina:70}))});
 const h=team('r23:club'),a=team('other'),xi=t=>t.players.slice(0,11).map(p=>p.id);
 const basic={blocked:[],restricted:[]};
 return M.advance(M.create(h,a,xi(h),xi(a),plan,plan,seed,{home:basic,away:basic},2,{version:1,calibration:1,spatial:1,managedId:h.id}),'live');
}
const ui=fs.readFileSync(process.cwd()+'/js/r23-manager-ui.js','utf8');
const {replayZoom,shotMotion,replayHighlight}=Function(ui.slice(ui.indexOf('function shotMotion'),ui.indexOf('function drawSpatial'))+';return {replayZoom,shotMotion,replayHighlight}')();
const frames=M.spatialFrames(M.advance(game(42),'period'));
const before=JSON.stringify(frames);
let labels=0,shots=0;
const ctx=new Proxy({fillText(){labels++}},{get:(obj,key)=>obj[key]??(()=>{})});
for(const f of frames){
 assert.equal(replayZoom(f,.6,4,false),1);
 assert.equal(replayZoom(f,.6,1,true),1);
 if(f.kind!=='shot'){assert.equal(replayZoom(f,.6,1,false),1);continue;}
 shots++;
 assert.equal(replayZoom(f,0,1,false),1);
 assert.equal(replayZoom(f,1,1,false),1);
 assert.ok(replayZoom(f,.6,1,false)>=replayZoom(f,.6,2,false));
 const anchor=f.side==='home'?1020:-20;
 for(let j=0;j<=100;j++){
  const t=j/100,z=replayZoom(f,t,1,false),shot=shotMotion(f,t);
  assert.ok(z>=1&&z<=1.42);
  for(const [x,y] of [shot.ball,f.from,[f.side==='home'?988:12,300]]){
   const screen=anchor+z*(x-anchor);
   assert.ok(screen>=-20&&screen<=1020&&Math.abs(z*(y-300))<=320);
  }
  const prev=labels;
  replayHighlight(ctx,f,shot,'test',.5,0,0,1);
  assert.equal(labels-prev,t>=.68?1:0);
 }
}
assert.ok(shots>0&&frames.some(f=>replayZoom(f,.6,1,false)>1.3));
assert.equal(JSON.stringify(frames),before);
console.log('Replay framing OK',shots);
