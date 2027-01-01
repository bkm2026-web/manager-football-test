// Read-only UI fixtures from the current engine; no score or state edits.
import C from '../js/r23-career.js';
import M from '../js/r23-match.js';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const out=process.argv[2];
let s=C.create({country:'AND',seed:2026,manager:'Manager QA',name:'FC Victoria',color:'#c52f48',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1});
const snapshots={};let commands=0;
function save(key){snapshots[key]=C.pack(s);}
function go(type,extra={}){s=C.command(s,{type,...extra});commands++;}
save('founding');
while(s.phase==='ready'&&!C.fixture(s)){go('bye');go('next');}
go('kickoff');save('live');
while(['live','half'].includes(s.phase))go('advance',{mode:'period'});
save('report');go('next');
while(s.phase!=='complete'){
 if(s.phase==='ready')go(C.fixture(s)?'kickoff':'bye');else if(['live','half'].includes(s.phase))go('advance',{mode:'period'});else go('next');
}
assert.ok(C.worldView(s).next.includes('national'));go('cup-open',{kind:'national'});save('cupReady');
let first=true;
while(C.worldView(s).next.length||s.world?.current&&s.world.current.status!=='complete'){
 if(!s.world?.current||s.world.current.status==='complete'){go('cup-open',{kind:C.worldView(s).next[0]});continue;}
 const c=s.world.current;
 if(c.status==='ready')go('cup-kickoff');else if(c.status==='live')go('cup-advance',{mode:'period'});else go('cup-next');
 if(first&&s.world.current.status==='report'){save('cupReport');first=false;}
}
save('complete');go('season');save('season2');assert.equal(C.seasonNumber(s),2);
writeFileSync(out,JSON.stringify({commands,snapshots}));console.log('Natural career fixture:',commands,'commands, one completed season');
