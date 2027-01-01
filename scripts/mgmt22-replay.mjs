// Feed completed league matches to the observer. No manual tactics or squad commands.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import C from '../js/r23-career.js';
import M from '../js/r23-match.js';
import {verifyDelegation} from './audit-mgmt14.mjs';

const data=JSON.parse(readFileSync(new URL('../docs/mgmt21-results.json',import.meta.url)));
export const runs=data.runs.filter(r=>['ESP','ENG','BRA','ROU'].includes(r.country))
 .map(r=>data.followUp.find(t=>t.country===r.country&&t.seed===r.seed)??r);

export function collect(run,observe,reference){
 const {country,name,seed}=run;
 let s=C.createCurrent({country,name,seed,manager:'QA',color:'#15803d',inauguralWorldVersion:1,
  nationalBlockVersion:5,globalCapitalVersion:1,globalEconomyVersion:1});
 for(const task of ['lineup','training','contracts','transfers','academy']){
  s=C.commandCurrent(s,{type:'management-delegate',task,...(task==='contracts'?{mode:'auto'}:
   task==='transfers'?{enabled:true,listReserves:true}:{enabled:true})});
 }
 for(const r of run.rows){
  assert.equal(C.seasonNumber(s),r.season);
  assert.equal(s.tier,r.tier);
  let played=0,cups=0,points=0,closed=false;
  for(let step=0;C.seasonNumber(s)===r.season;step++){
   assert.ok(step<200);
   verifyDelegation(s);
   const next=C.simulationStep(s);
   assert.ok(next.action||next.stop==='season');
   const a=next.action||C.progression(s).action;
   if(a.type==='kickoff'||a.type==='cup-kickoff')assert.equal(a.assistantMode,'auto');
   if(a.type==='cup-kickoff')cups++;
   if(a.type==='season'){
    const result=C.summary(s);
    for(const k of ['rank','points','tier','to','played','clubs'])assert.equal(result[k],r[k]);
    closed=true;
   }
   s=C.commandCurrent(s,a);
   if(a.type==='kickoff'){
    const m=s.match;
    assert.equal(m.minute,90);
    assert.equal(m.assistantMode,'auto');
    assert.equal(m.unifiedMatchVersion,1);
    assert.deepEqual(m.orders,[]);
    const [h,b]=M.score(m);
    points+=h===b?1:(h>b)===(m.home.id===C.USER)?3:0;
    played++;
    observe(r,m);
   }
  }
  verifyDelegation(s);
  assert.deepEqual([played,points,cups,s.tier,closed],[r.played,r.points,r.cups,r.to,true]);
  const raw=C.pack(s);
  if(reference)assert.ok(raw===readFileSync(join(reference,'save-'+r.season+'.json'),'utf8'),name+' S'+r.season);
  s=C.unpack(raw);
 }
}
