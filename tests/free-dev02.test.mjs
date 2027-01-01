import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import L from '../js/r24-local-session.js';
import Z from '../js/r24-save-codec.js';

const make=(seed=7,context=true)=>C.createCurrent({
 country:'ROU',manager:'Ana',name:'FC Test',color:'#113322',seed,
 globalCapitalVersion:1,globalEconomyVersion:1,inauguralWorldVersion:1,nationalBlockVersion:5,
 clubAppealVersion:1,tacticDepthVersion:1,balanceCD:1,pyramidVersion:1,recruitmentVersion:1,retentionVersion:1,
 ...(context?{tacticalContextVersion:1}:{})
});
const choice=(s,mode)=>({type:'management-tactics',mode,revision:s.rev});
const decide=(s,mode)=>C.commandCurrent(s,choice(s,mode));
const kick=s=>C.commandCurrent(s,{type:'kickoff',mode:'step',assistantMode:'manual'});
const step=s=>C.commandCurrent(s,C.simulationStep(s).action||C.progression(s).action);
const verify=(live,pick)=>{
 const p=live.match[C.userSide(live)].plan;
 assert.deepEqual([p.mentality,p.press,p.tempo,p.line],{
  attack:['attacking','high','quick','high'],hold:['balanced','balanced','balanced','mid'],
  defend:['defensive','low','slow','low']
 }[pick]);
};
const reload=s=>C.unpack(Z.expand(Z.compress(C.pack(s))));

test('DEV-02 · doar o decizie explicită activează planul și ajunge în cariera salvată',()=>{
 const s=make(),raw=C.pack(s),offer=C.staffRecommendation(s);
 assert.equal(offer.rival,C.opponent(s).id);
 assert.equal(offer.pick,'defend');
 assert.equal(C.pack(s),raw);
 const map=new Map(),session=L.forCurrentSlot({
  getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)
 },1);
 const r=session.restore(raw,true);
 const accepted=session.apply(r.raw,choice(s,'approve'));
 assert.deepEqual(session.read().state.managementBasic.tacticalDuty,{mode:'approve',...offer});
 assert.throws(()=>session.apply(accepted.raw,choice(s,'decline')),/managementBoundary/);
 const m=session.apply(accepted.raw,{type:'kickoff',mode:'step',assistantMode:'manual'}).state;
 verify(m,offer.pick);
 assert.deepEqual(m.tactics,s.tactics);
 assert.deepEqual(m.lineup,s.lineup);
 assert.equal(m.managementBasic.tacticalDuty,undefined);
 assert.deepEqual(reload(m).managementBasic.lastStaffPlan,{mode:'approve',...offer});
 assert.equal(C.staffRecommendation(m),null);
 assert.throws(()=>decide(m,'auto'),/managementBoundary/);
});

test('DEV-02 · refuzul păstrează tactica și nu intră în următoarea etapă',()=>{
 const s=make(),r=decide(s,'decline'),m=kick(r);
 assert.deepEqual(m.match[C.userSide(m)].plan,s.tactics);
 const result=step(r);
 assert.equal(result.phase,'report');
 assert.deepEqual(result.results,step(s).results);
 assert.equal(result.managementBasic.tacticalDuty,undefined);
 assert.equal(result.managementBasic.lastStaffPlan.mode,'decline');
 assert.equal(C.staffRecommendation(step(result)).round,2);
 assert.equal(decide(decide(s,'approve'),'manual').managementBasic.tacticalDuty,undefined);
});

test('DEV-02 · delegarea recalculează planul la fiecare etapă, respectă editările și plecarea managerului',()=>{
 const start=make(),s=reload(decide(start,'auto')),p=C.staffRecommendation(s);
 assert.equal(C.management(s).tacticalControl,true);
 assert.equal(s.managementBasic.autoTraining,false);
 verify(kick(s),p.pick);
 const next=step(step(s)),other=C.staffRecommendation(next);
 assert.notEqual(other.rival,p.rival);
 assert.equal(next.managementBasic.tacticalDuty.mode,'auto');
 verify(kick(next),other.pick);
 const a={type:'plan',plan:next.tactics};
 assert.equal(C.unchangedSelection(next,a),false);
 assert.equal(C.commandCurrent(next,a).managementBasic.tacticalDuty,undefined);
 assert.equal(decide(next,'manual').managementBasic.tacticalDuty,undefined);
 const out=C.commandCurrent(s,{type:'manager-resign'});
 assert.equal(out.managementBasic.tacticalDuty,undefined);
 assert.equal(C.staffRecommendation(out),null);
});

test('DEV-02 · respinge opțiuni false, salvări alterate și cariere fără context tactic',()=>{
 const old=make(7,false),raw=C.pack(old);
 assert.equal(C.staffRecommendation(old),null);
 assert.throws(()=>decide(old,'approve'),/managementBoundary/);
 assert.equal(C.pack(reload(old)),raw);
 const s=make();
 assert.throws(()=>C.commandCurrent(s,{...choice(s,'auto'),pick:'attack'}),/managementBoundary/);
 assert.throws(()=>decide(s,'other'),/managementBoundary/);
 const accepted=decide(s,'approve');
 for(const change of [{mode:'bad'},{pick:'invented'},{rival:'other'},{round:3},{gap:NaN},{tired:12}]){
  const copy=structuredClone(accepted);
  Object.assign(copy.managementBasic.tacticalDuty,change);
  assert.throws(()=>C.validate(copy),/managementState/);
 }
});

test('DEV-02 · specializarea antrenorului urmează contractul real',()=>{
 let s=make();
 s=C.commandCurrent(s,{type:'club-invest',target:'coach'});
 for(let i=0;i<16&&!C.clubBasic(s).advanced.projects[0]?.ready;i++)s=step(s);
 const project=C.clubBasic(s).advanced.projects[0];
 assert.ok(project.ready);
 if(s.phase==='report')s=step(s);
 s=C.commandCurrent(s,{type:'club-complete',project:project.id});
 const v=C.clubBasic(s).advanced;
 assert.ok(v.canContract);
 for(const c of v.candidates){
  const job=C.commandCurrent(s,{type:'staff-contract',id:c.id});
  const rec=C.staffRecommendation(job);
  assert.equal(rec.coach,c.name);
  assert.equal(rec.focus,c.focus);
  assert.equal(C.staffCharacter(rec.focus),({youth:'bold',senior:'careful',balanced:'balanced'})[c.focus]);
  assert.equal(C.finance(job).balance,C.finance(s).balance-c.fee);
  assert.deepEqual(C.finance(decide(job,'auto')),C.finance(job));
 }
});
