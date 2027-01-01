const assert=require('node:assert/strict');
const ui=require('node:fs').readFileSync(__dirname+'/../js/r23-manager-ui.js','utf8');
const out={id:1,name:'A',ability:70,role:'GK',age:26};
for(const en of [true,false]){
 const panel=Function('tr','button','euro','esc','notice',ui.slice(ui.indexOf('function officePanel'),ui.indexOf('async function officeControl'))+';return officePanel')((a,b)=>en?b:a,(_,label)=>label,String,String,String);
 for(const buy of [true,false]){
  const offer={buy,out,in:{...out,id:2,ability:buy?73:67},fee:200,delta:buy?15:-15,wage:50,name:'B'};
  const view={contracts:[out],offers:[offer],balance:1000,budget:500,payroll:80,history:[]};
  const render=()=>panel({mode:buy?'buy':'sell',view});
  if(buy)assert.ok(render().includes(en?'Swap + pay':'Schimb + plătesc'));
  else assert.ok(render().includes(en?'Swap + receive':'Schimb + încasez'));
  assert.ok(render().includes('OVR '+(buy?'+3':'−3')+' · '+(en?'Wages / 30 days ':'Salarii / 30 zile ')+(buy?'+15':'−15')+' · '+(en?'Balance after exchange ':'Sold după schimb ')+(buy?800:1200)));
  offer.delta=0;
  assert.match(render(),/30 (days|zile) 0 ·/);
 }
}
