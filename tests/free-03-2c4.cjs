const M=require('../js/r23-match.js'),assert=require('node:assert/strict'),fs=require('node:fs');
const plan={...M.defaults,...M.advancedDefaults};
function game(seed,n=13){
 const team=id=>({id,name:id,players:Array.from({length:n},(_,i)=>({id:id+i,name:'P'+i,role:M.roles[i]||'MID',energy:100,minutes:0,defend:60,pass:65,pace:65,finish:60,save:60,stamina:70}))});
 const h=team('r23:club'),a=team('other'),xi=t=>t.players.slice(0,11).map(p=>p.id);
 const basic={blocked:[],restricted:[]};
 return M.advance(M.create(h,a,xi(h),xi(a),plan,plan,seed,{home:basic,away:basic},2,{version:1,calibration:1,spatial:1,managedId:h.id}),'live');
}
const ui=fs.readFileSync(__dirname+'/../js/r23-manager-ui.js','utf8');
const slice=(a,b)=>ui.slice(ui.indexOf(a),ui.indexOf(b));
const {replayIndex,replayIncident}=Function(slice('function replayIndex','function replayStopNotice')+'return {replayIndex,replayIncident}')();
const m=M.advance(game(42),'period'),original=JSON.stringify(m);
const all=M.spatialFrames(m),keys=M.spatialFrames(m,{highlights:true});
assert.ok(keys.length>0);
for(const [i,f] of keys.entries()){
 const j=replayIndex(all,f);
 assert.equal(all[j].from,f.from);
 assert.equal(replayIndex(keys,all[j]),i);
}
assert.equal(replayIndex([],all[0]),0);
assert.equal(replayIndex(keys,{minute:90}),keys.length-1);
const red={minute:9,side:'home',type:'card',card:'red',player:'P1'};
const hurt={minute:7,side:'away',type:'injury',player:'P2'};
const sample={events:[{...red,minute:5},{...red,card:'yellow'},hurt,red]};
assert.equal(replayIncident(sample,'home',5,10),red);
assert.equal(replayIncident(sample,'away',5,10),hurt);
assert.equal(replayIncident(sample,'home',5,8),null);
assert.equal(replayIncident(sample,'away',5,90),null);
assert.equal(JSON.stringify(m),original);
function scenario(match,watch='all'){
 const nodes=new Map();
 function get(k){
  if(!nodes.has(k))nodes.set(k,{dataset:{},isConnected:true,addEventListener(key,fn){this[key+'Handler']=fn},
   click(){if(!this.disabled)this.clickHandler?.({currentTarget:this})},getContext:()=>({}),
   setAttribute(){},removeAttribute(){},classList:{toggle(){}},querySelector:get,closest:get,
   querySelectorAll:q=>q.split(',').map(get)});
  return nodes.get(k);
 }
 const host=get('[data-mfw109-board]');
 const api=Function('M','panel','match','watch',`
 const C={USER:'r23:club',playerDisplayName:x=>x},cupActive=()=>null,tr=a=>a,replayIcon=x=>x;
 let spatialPending={from:0,chain:true,auto:true,watch},spatialPlayback,spatialAnimation=0,spatialFocus=true,spatialWatch=watch,spatialSpeed=2;
 const root={requestAnimationFrame:()=>1,matchMedia:()=>({matches:false})},document={hidden:false},stale=false;
 let advances=0;function spatialChain(){advances++}
 function drawSpatial(p){if(!p.frames.length&&p.incident)replayStopNotice(p)}
 ${slice('function replayIndex','function spatialBoard')}
 ${slice('function mountSpatial','async function spatialChain')}
 mountSpatial({match,color:'#225544'});
 return {p:spatialPlayback,tick:spatialTick,advances:()=>advances,focus:()=>spatialFocus}
 `)(M,host,match,watch);
 return {...api,get,host};
}
const live=scenario(m);
assert.ok(live.p.playing);
live.get('canvas').click();assert.ok(!live.p.playing&&!live.p.chain);
live.get('canvas').click();assert.ok(live.p.playing);
let clicks=0;
live.get('[data-r23-act="coach-panel"]').clickHandler=()=>clicks++;
live.get('[data-live-coach]').click();assert.equal(clicks,1);assert.equal(live.focus(),false);
const incident=scenario({...m,events:[...m.events,red]});
incident.p.i=incident.p.frames.length-1;incident.p.elapsed=1;
incident.tick(100);assert.ok(!incident.p.chain&&!incident.p.playing);
assert.equal(incident.advances(),0);assert.equal(incident.host.dataset.incident,'true');
const empty=scenario({...m,events:[red]},'highlights');
assert.equal(empty.p.frames.length,0);assert.equal(empty.advances(),0);
assert.equal(empty.host.dataset.incident,'true');assert.ok(empty.get('[data-mfw109-play]').disabled);
console.log('OK: replay continuity, incident checkpoint, empty highlights, pitch taps and focused tactics');
