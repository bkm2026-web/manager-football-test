import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
const fresh=(seed=42)=>C.createCurrent({country:'ROU',manager:'Ana',name:'Club Test',color:'#208060',seed,globalCapitalVersion:1,globalEconomyVersion:1,inauguralWorldVersion:1,nationalBlockVersion:5});
const act=C.commandCurrent,restore=s=>C.unpack(C.pack(s));
const list=(s,id)=>restore(act(s,{type:'market-list-sale',id,listed:true}));
function sell(s,role){
 const p=C.user(s).players.find(p=>p.role===role);
 s=list(s,p.id);
 const o=C.market(s).sales.find(o=>o.player.id===p.id);
 assert.ok(o?.canReduce,'sale '+role+' '+p.id);
 const b=o.competitors[0];
 return restore(act(s,{type:'market-accept',proposal:{type:'market-sell',id:null,out:p.id,mode:'reduce',clubId:b.clubId,quote:b.quote,negotiation:{version:1,wagePercent:null,feePercent:b.bidPercent}}}));
}
import M from '../js/r23-match.js';
test('Sell last keeper at 14 and complete season with 13',()=>{
 let s=fresh(1);
 for(const role of ['DEF','MID','FWD','GK','GK'])s=sell(s,role);
 assert.equal(C.user(s).players.length,13);
 assert.ok(!C.user(s).players.some(p=>p.role==='GK'));
 assert.ok(!C.market(s).sales.some(o=>o.canReduce));
 for(const ids of Object.values(s.registrationBasic.lists))assert.equal(ids.length,13);
 for(let i=0;i<180;i++){
  const step=C.simulationStep(s);
  s=act(s,step.action??C.progression(s).action);
  if(step.stop==='season')break;
 }
 assert.equal(restore(s).journey.season,2);
});
test('Keeper and striker exchange roles without changing their profiles',()=>{
 let s=fresh();
 const xi=s.lineup.slice(),g=xi[0],f=xi[10];
 [xi[0],xi[10]]=[f,g];
 s=restore(act(s,{type:'lineup',xi}));
 s=restore(act(s,{type:'kickoff',mode:'live'}));
 const side=s.match[C.userSide(s)];
 assert.equal(M.matchKeeper(side).id,f);
 assert.equal(M.positioned(side).find(p=>p.id===g).role,'FWD');
 assert.equal(C.user(s).players.find(p=>p.id===g).role,'GK');
 s=restore(act(s,{type:'advance',mode:'live',changes:[{slot:0,in:g}]}));
 const x=s.match[C.userSide(s)];
 assert.equal(x.xi[0],g);
 assert.equal(x.subs,0);
});
function fiveSubs(seed){
 const m=act(fresh(),{type:'kickoff',mode:'live'}).match;
 const {home:h,away:a}=m;
 const team=(side,k)=>({...side,players:side.players.map((p,i)=>({...p,energy:m.origin.sides[k].energy[i],minutes:0}))});
 const x=M.create(team(h,'home'),team(a,'away'),h.xi,a.xi,h.plan,a.plan,seed,{home:{blocked:[],restricted:[]},away:{blocked:[],restricted:[]}},2,{version:1,calibration:1,spatial:1,managedId:h.id,realism:1,unified:1,venue:'league'});
 const bench=h.players.filter(p=>!h.xi.includes(p.id)).slice(0,5);
 return M.coach(M.advance(x,'live'),'home',h.plan,bench.map((p,i)=>({slot:i+1,in:p.id})));
}
for(const [seed,kind,t] of [[12,'injury',30],[63,'card',15]])test('Keeper '+kind+' after five subs preserves active count and replay',()=>{
 let m=fiveSubs(seed);
 const original=m.home.xi[0];
 while(M.minute(m)<t)m=M.advance(m,'live');
 assert.ok(m.events.some(e=>e.side==='home'&&e.player===original&&e.type===kind&&(kind!=='card'||e.card==='red')));
 assert.equal(M.on(m.home).length,10);
 assert.notEqual(m.home.xi[0],original);
 const field=M.on(m.home).find(p=>p.role!=='GK'&&p.id!==m.home.xi[0]);
 assert.throws(()=>M.coach(m,'home',m.home.plan,[{slot:0,in:original}]));
 m=M.coach(m,'home',m.home.plan,[{slot:0,in:field.id}]);
 assert.equal(m.home.subs,5);
 assert.equal(M.matchKeeper(m.home).id,field.id);
 assert.equal(M.on(m.home).length,10);
 m=M.advance(m,'full');
 M.validateBasic(JSON.parse(JSON.stringify(m)));
 const frame=M.spatialFrames(m).find(f=>f.minute>t);
 assert.equal(frame.positions.home.find(p=>p.role==='GK').id,field.id);
});
test('Any senior can keep goal, even with no natural outfield players',()=>{
 const s=fresh();
 const ps=C.user(s).players.map(p=>({...p,role:'GK'}));
 const xi=M.recommend(ps,s.tactics);
 assert.equal(new Set(xi).size,11);
 assert.ok(M.canPlay(ps[0],'FWD',s.tactics));
 const field=ps.map((p,i)=>({...p,role:'DEF',save:i===7?85:15,energy:100}));
 assert.equal(M.recommend(field,s.tactics)[0],field[7].id);
});
