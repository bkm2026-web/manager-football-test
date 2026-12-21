const M=require(process.cwd()+'/js/r23-match.js'),assert=require('node:assert/strict'),fs=require('node:fs');
const plan={...M.defaults,...M.advancedDefaults};
function game(seed,n=13){
 const team=id=>({id,name:id,players:Array.from({length:n},(_,i)=>({id:id+i,name:'P'+i,role:M.roles[i]||'MID',energy:100,minutes:0,defend:60,pass:65,pace:65,finish:60,save:60,stamina:70}))});
 const h=team('r23:club'),a=team('other'),xi=t=>t.players.slice(0,11).map(p=>p.id);
 const basic={blocked:[],restricted:[]};
 return M.advance(M.create(h,a,xi(h),xi(a),plan,plan,seed,{home:basic,away:basic},2,{version:1,calibration:1,spatial:1,managedId:h.id}),'live');
}
const ui=fs.readFileSync(process.cwd()+'/js/r23-manager-ui.js','utf8');
const motion=Function(ui.slice(ui.indexOf('function playerMotion'),ui.indexOf('function drawSpatial'))+';return playerMotion')();
const frames=M.spatialFrames(M.advance(game(42),'period'));
const before=JSON.stringify(frames);
let links=0,runs=0,presses=0,interceptions=0;
for(const [i,f] of frames.entries()){
 const next=frames[i+1];
 const same=f.ok&&f.kind!=='shot'&&next?.side===f.side&&next.actor===(f.target||f.actor)&&String(next.from)===String(f.to);
 for(const k of ['home','away'])for(const q of f.positions[k]){
  const at=t=>motion(f,next,k,q,t,1);
  const a=at(0),b=at(.5),c=at(1);
  assert.deepEqual(b,at(.5));
  for(const v of [a,b,c])assert.ok(Number.isFinite(v.x+v.y+v.stride)&&Math.abs(v.heading)===1);
  if(same){
   const other=next.positions[k].find(v=>v.id===q.id);
   if(other){
    const d=motion(next,frames[i+2],k,other,0,1);
    assert.deepEqual([c.x,c.y],[d.x,d.y]);links++;
   }
  }
  if(f.kind==='shot')continue;
  if(f.ok&&(q.id===f.target||f.kind==='dribble'&&q.id===f.actor))
   assert.deepEqual([c.x,c.y+14],f.to);
  if(q.id===f.defender&&!f.ok){
   assert.deepEqual([c.x,c.y+14],f.to);interceptions++;
  }
  if(k===f.side&&q.role==='FWD'&&q.id!==f.actor&&q.id!==f.target&&Math.abs(b.x-(a.x+c.x)/2)>3)runs++;
  if(same&&q.id===f.defender&&q.role!=='GK'){
   const dist=(x,y)=>Math.hypot(x-(f.from[0]+f.to[0])/2,y+14-(f.from[1]+f.to[1])/2);
   if(dist(b.x,b.y)<dist((a.x+c.x)/2,(a.y+c.y)/2))presses++;
  }
 }
}
assert.equal(JSON.stringify(frames),before);
assert.ok(links&&runs&&presses&&interceptions);
console.log({links,runs,presses,interceptions});
const space=Function(ui.slice(ui.indexOf('function spaceFigures'),ui.indexOf('function drawSpatial'))+';return spaceFigures')();
for(const t of [0,1]){
 const pair=['a','b'].map(id=>({q:{id},x:500,y:300}));
 space(pair,{actor:'a',target:'b',kind:'pass',ok:true},t,1);
 assert.equal(pair[t].x,500);
 assert.equal(pair[1].x-pair[0].x,34);
}
