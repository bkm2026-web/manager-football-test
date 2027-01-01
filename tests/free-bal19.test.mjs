import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {C,M} from '../scripts/bal-lib.mjs';
import Slots from '../js/r23-slots.js';

const base={country:'ROU',manager:'QA',name:'Test Club',color:'#114433',seed:42,
 inauguralWorldVersion:1,nationalBlockVersion:5,globalCapitalVersion:1,globalEconomyVersion:1,
 clubAppealVersion:1,tacticDepthVersion:1,balanceCD:1,tacticalContextVersion:1};
const career=()=>C.createCurrent({...base,tacticalShapeVersion:1,rpgVersion:1});
const next=s=>C.commandCurrent(s,C.simulationStep(s).action||C.progression(s).action);
const source=name=>readFileSync(new URL('../js/'+name+'.js',import.meta.url),'utf8');

test('BAL-19 · fondarea, salvarea și repornirea păstrează regulile fiecărui slot',()=>{
 assert.throws(()=>C.createCurrent({...base,tacticalShapeVersion:2}),/tacticalShapeVersion/);
 assert.throws(()=>C.createCurrent({...base,tacticalContextVersion:undefined,tacticalShapeVersion:1}),/tacticalShapeVersion/);
 for(const s of [C.createCurrent(base),C.createCurrent({...base,rpgVersion:1}),career()]){
  const store=new Map(), slot=Slots.forSlot({getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},1);
  const raw=slot.commit(null,s).raw;
  const reset=slot.restart(raw,true,true).state;
  for(const key of ['tacticalContextVersion','tacticalShapeVersion','rpgVersion']){
   assert.equal(reset[key],s[key]);
   assert.equal(Slots.decode(raw)[key],s[key]);
  }
  assert.equal(reset.rpg?.missions.list.length,s.rpg?.missions.list.length);
  assert.equal(reset.worldEvolution.clubAppealVersion,s.worldEvolution.clubAppealVersion);
 }
});

test('BAL-19 · reluarea aceluiași meci din campionat, cu și fără calibrare',()=>{
 for(let s of [C.createCurrent(base),career()]){
  for(let i=0;i<20&&!C.fixture(s);i++)s=next(s);
  s=C.commandCurrent(s,{type:'formation',formation:'4-5-1'});
  const live=C.commandCurrent(s,{type:'kickoff',mode:'step'});
  const m=C.unpack(C.pack(live)).match;
  assert.equal(m.tacticalShapeVersion,s.tacticalShapeVersion);
  const full=M.advance(m,'full');
  M.validateBasic(full);
  assert.deepEqual(full,M.advance(live.match,'full'));
  assert.throws(()=>M.validateBasic({...full,tacticalShapeVersion:2}));
  assert.throws(()=>C.pack({...live,tacticalShapeVersion:s.tacticalShapeVersion?undefined:1}));
 }
});

test('BAL-19 · meciurile de cupă și mandatele interne și externe păstrează profilul',()=>{
 let s=career();
 for(let i=0;i<100&&s.world?.current?.status!=='ready';i++)s=next(s);
 const cup=C.commandCurrent(s,{type:'cup-kickoff',mode:'step'});
 assert.equal(C.unpack(C.pack(cup)).world.current.match.tacticalShapeVersion,1);
 assert.throws(()=>C.pack({...cup,tacticalShapeVersion:undefined}));
 for(const abroad of [false,true]){
  s=career();
  const club=C.managerJobs(s).offers.find(o=>!!o.country===abroad).id;
  s=C.commandCurrent(s,{type:'manager-sign',club});
  for(let i=0;i<16&&!s.coaching.live;i++){
   if(!abroad&&(s.phase!=='ready'||!s.schedule[s.round].some(f=>f.home===club||f.away===club))){s=next(s);continue;}
   s=C.commandCurrent(s,{type:'manager-live',step:'start',minute:0});
  }
  assert.equal(C.unpack(C.pack(s)).coaching.live.tacticalShapeVersion,1);
  assert.throws(()=>C.pack({...s,tacticalShapeVersion:undefined}));
 }
});

test('BAL-19 · sprijin, acoperire, risc și plafon în ultima treime',()=>{
 const src=source('r23-match');
 const shapeEdge=Function('clamp','shapeRoles','shapeOf','distance',src.slice(src.indexOf('function shapeEdge('),src.indexOf('function tacticEdge('))+'return shapeEdge;')(M.clamp,M.shapeRoles,M.shapeOf,(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]));
 const edge=(plan,opp,d,us,them)=>shapeEdge(plan,opp,d,us,them,us.at(-1));
 const side=formation=>M.shapeRoles(formation).map(role=>({role,duty:'balanced',at:[800,300]}));
 const one=side('4-5-1'),three=side('3-5-2'),regular=side('4-3-3');
 const mid={line:'mid',mentality:'balanced'},high={line:'high',mentality:'attacking'};
 const marked=edge(mid,mid,0,one,regular);
 assert.ok(marked<0);
 assert.equal(shapeEdge(mid,mid,0,one,regular,one[6]),0);
 assert.equal(edge(mid,mid,0,one,regular.map((p,i)=>i===1?p:{...p,at:[450,300]})),0);
 one.find(p=>p.role==='MID').duty='attack';
 assert.ok(edge(mid,mid,0,one,regular)>marked);
 const cover={...mid,formation:'3-5-2'};
 assert.ok(edge(mid,cover,0,regular,three)<0);
 assert.equal(edge(mid,{...mid,formation:'4-5-1'},0,regular,three),0); // a dismissal cannot create coverage
 three.find(p=>p.role==='MID').duty='attack';
 assert.equal(edge(mid,cover,0,regular,three),0);
 assert.ok(edge(high,mid,0,regular,regular)<edge(high,mid,6,regular,regular));
 assert.ok(edge(mid,high,6,regular,regular)<edge(mid,high,0,regular,regular));
 assert.equal(edge(mid,mid,0,regular,regular),0);
 assert.ok(edge({mentality:'defensive',line:'mid'},high,20,side('4-5-1'),regular)>=-.075);
});

test('BAL-19 · indiciul de la adversar urmărește planul și limba doar în cariere noi',()=>{
 const src=source('r23-manager-ui');
 const hint=Function('M','tr',src.slice(src.indexOf('function tacticalShapeHint('),src.indexOf('function scout('))+'return tacticalShapeHint;');
 const ro=hint(M,r=>r),en=hint(M,(_,e)=>e),s={tacticalShapeVersion:1};
 assert.match(ro(s,{formation:'4-5-1'}),/marcaj/);
 assert.match(en(s,{formation:'3-5-2'}),/wings/);
 assert.match(ro({}, {formation:'4-5-1'}),/Estimarea/);
});
