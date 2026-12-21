const assert=require('node:assert/strict'),fs=require('node:fs');
const ui=fs.readFileSync(process.cwd()+'/js/r23-manager-ui.js','utf8');
const {shotMotion,stadiumReaction,paintPitch}=Function(ui.slice(ui.indexOf('function shotMotion'),ui.indexOf('function playerMotion'))+';return {shotMotion,stadiumReaction,paintPitch}')();
const palette={home:'#456789',away:'#abcdef'};
let depth=0,layers=0;
const calls=[],gradient=()=>({addColorStop(){}});
const ctx=new Proxy({save(){depth++},restore(){depth--},createLinearGradient:gradient,createRadialGradient:gradient,
 fillRect(){calls.push(this.fillStyle)},translate(x){calls.push(x)}},{get:(o,k)=>o[k]??(()=>{})});
const p={ctx,palette,canvas:{ownerDocument:{createElement(){layers++;return {getContext:()=>ctx}}}}};
paintPitch(p,.6);
assert.ok(calls.includes(palette.home)&&calls.includes(palette.away));
paintPitch(p,.8);
assert.equal(layers,1);
paintPitch(p,1.3);
assert.equal(layers,2);
palette.away='#eaca12';
paintPitch(p,1.3);
assert.equal(layers,3);
for(const side of ['home','away'])for(const outcome of ['goal','save','miss'])for(const t of [.5,.67,.85,1]){
 const f={side,outcome,from:[500,300],to:[side==='home'?988:12,300]};
 calls.length=0;
 stadiumReaction(ctx,palette,f,shotMotion(f,t));
 assert.equal(depth,0);
 if(t<.68||outcome!=='goal')assert.equal(calls.length,0);
 else{
  assert.ok(calls.includes(palette[side]));
  assert.ok(!calls.includes(palette[side==='home'?'away':'home']));
  assert.ok(calls.filter(Number.isFinite).every(x=>side==='home'?x<350:x>650));
 }
}
console.log('Stadium cache, both ends and celebration timing OK');
