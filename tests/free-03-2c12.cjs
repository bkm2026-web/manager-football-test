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
 const root={ResizeObserver:class {constructor(cb){this.notify=cb} observe(){}},requestAnimationFrame:()=>1,matchMedia:()=>({matches:false})},document={hidden:false},stale=false;
 let advances=0;function spatialChain(){advances++}
 function drawSpatial(p){if(!p.frames.length&&p.incident)replayStopNotice(p)}
 ${slice('function replayIndex','function spatialBoard')}
 ${slice('function mountSpatial','async function spatialChain')}
 mountSpatial({match,color:'#225544'});
 return {p:spatialPlayback,tick:spatialTick,advances:()=>advances,focus:()=>spatialFocus}
 `)(M,host,match,watch);
 return {...api,get,host};
}
const m=M.advance(game(42),'period');
const {p,get,host,focus}=scenario(m);
const canvas=get('canvas'),strip=get('.mfw109-transport');
let compact=false;
host.hasAttribute=()=>compact;
host.toggleAttribute=(key,val)=>{assert.equal(key,'data-short-strip');compact=val};
p.elapsed=.46;
const key=(key,repeat=false)=>canvas.keydownHandler({key,repeat,preventDefault(){},stopPropagation(){}});
key(' ');assert.ok(!p.playing&&!p.chain);
key(' ',true);assert.ok(!p.playing);
key('Escape');assert.ok(!focus());
// UI-02: the short strip applies only to a vertical side strip (width 88); a horizontal bar never toggles it.
for(const [height,expected,width=88] of [[180,true],[215,true],[270,false],[215,false],[44,false,906]]){
 p.observer.notify([{target:strip,contentRect:{height,width}},{target:canvas,contentRect:{height,width:660}}]);
 assert.equal(compact,expected);
 assert.equal(p.viewport.height,height);
 assert.equal(p.elapsed,.46);
}
key('Enter');assert.ok(p.playing);
const root={devicePixelRatio:3};
const draw=Function('tr','root',slice('function drawMatchPlayer','// Read-only representation of the selected formation')+';return drawSpatial')(a=>a,root);
const gradient=()=>({addColorStop(){}});
p.ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient},{get:(obj,key)=>obj[key]??(()=>{})});
canvas.getBoundingClientRect=()=>assert.fail('layout read despite resize cache');
for(const [width,height] of [[640,160],[820,280],[1280,640],[1920,1080],[3840,2160]]){
 p.viewport={width,height};
 draw(p,p.elapsed);
 assert.ok(canvas.width*canvas.height<=2403000);
 assert.ok(Math.abs(canvas.width/canvas.height-width/height)<.01);
}
console.log('Resize, keyboard and pixel budget OK');
