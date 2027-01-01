import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import C from '../js/r23-career.js';
const source=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
const start=source.indexOf('function development(s){'),end=source.indexOf('function history(s){',start);
assert.ok(start>=0&&end>start);
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const renderer=lang=>new Function('tr','esc','signed','euro','C',source.slice(start,end)+';return development;')((ro,en)=>lang==='ro'?ro:en,escape,n=>(n>=0?'+':'')+n,n=>'€'+n,C);
test('UAT09 actual rollover events appear exactly once, no fabricated OVR or saved state changes',()=>{
 let s=C.create({country:'AND',seed:42,manager:'QA',name:'Rollover QA',color:'#15803d',basic:true,finance:true,squad:true});
 const release=C.user(s).players.find(p=>p.age<34);s.squad.players[release.id].expires=1;
 const go=(type,extra={})=>{s=C.command(s,{type,...extra});};
 while(s.phase!=='complete'){
  if(!C.fixture(s))go('bye');else{go('start');go('finish',{plan:s.match[C.userSide(s)].plan});}
  go('next');
 }
 go('season');
 const events=s.journey.development,raw=C.pack(s),n=type=>events.filter(p=>p.type===type).length;
 assert.ok(n('released')>=1);assert.ok(n('growth')>=1);
 for(const lang of ['ro','en']){
  const render=renderer(lang),html=render(s);
  assert.equal((html.match(/data-uat09-group=/g)||[]).length,3);
  assert.equal((html.match(/data-uat09-event=/g)||[]).length,events.length);
  for(const p of events){assert.ok(html.includes('data-player-id="'+escape(p.id)+'"'));if(p.type==='growth')assert.ok(html.includes('data-delta="'+(p.after-p.before)+'"'));}
  assert.ok(html.includes('data-uat09-metric="expired" data-value="'+n('released')+'"'));
  assert.ok(html.includes('data-uat09-metric="replaced" data-value="'+(n('released')+n('retired')+n('signed'))+'"'));
  assert.equal(render({...s,round:1}),'');assert.equal(C.pack(s),raw);
 }
});
