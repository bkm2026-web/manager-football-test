import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import C from '../js/r23-career.js';
const ui=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
const src=ui.slice(ui.indexOf('// CPX-05: cumulative personal milestones'),ui.indexOf('function growthProgressRow('));
const api=new Function('tr','esc','growthMilestoneLabel',src+';return {cpxProgressTracks,cpxProgressHomeNote,cpxProgressClub};')((a,b)=>a,String,()=> 'Real');
const tracks=api.cpxProgressTracks;
const opts=country=>({country,manager:'QA',name:'CPX QA',seed:42,color:'#15803d',globalCapitalVersion:1,globalEconomyVersion:1});
function read(s){
 const raw=C.pack(s),o=C.overview(s),g=C.clubJourney(s),t=tracks(o,g);
 assert.equal(t.length,3);assert.deepEqual(t.map(x=>x.count),[o.wins,g.projectsCompleted,g.youthPromoted]);
 assert.equal(C.pack(s),raw);assert.deepEqual(t,tracks(C.overview(C.unpack(raw)),C.clubJourney(C.unpack(raw))));return t;
}
test('CPX-05: founders in five markets, genuine achievements start at zero',()=>{
 for(const country of ['AND','ROU','CAN','NGA','ENG'])assert.ok(read(C.createCurrent(opts(country))).every(x=>x.count===0&&x.next===1));
});
test('CPX-05: promotion, construction completion and actual wins',()=>{
 let s=C.createCurrent(opts('AND')),y=C.academy(s).players.find(x=>x.canPromote);
 s=C.commandCurrent(s,{type:'academy-promote',id:y.player.id});assert.equal(read(s)[2].count,1);
 s=C.commandCurrent(s,{type:'club-invest',target:'training'});assert.equal(read(s)[1].count,0);
 const p=C.clubBasic(s).advanced.projects[0];let steps=0;
 while(C.calendarClock(s).day<p.dueDay){assert.ok(++steps<=40);s=C.commandCurrent(C.commandCurrent(s,C.fixture(s)?{type:'kickoff',mode:'full'}:{type:'bye'}),{type:'next'});}
 s=C.commandCurrent(s,{type:'club-complete',project:p.id});assert.equal(read(s)[1].count,1);
 let prior=read(s)[0].count;
 for(let i=0;i<20&&s.phase==='ready'&&prior<1;i++){s=C.commandCurrent(s,C.fixture(s)?{type:'kickoff',mode:'full'}:{type:'bye'});const x=read(s)[0];assert.equal(x.count,C.summary(s).wins);assert.ok(x.count>=prior&&x.count-prior<=1);prior=x.count;s=C.commandCurrent(s,{type:'next'});}
 assert.ok(prior>0);assert.deepEqual(read(s).map(x=>x.next),[5,3,3]);
});
test('CPX-05: deterministic personal thresholds, long careers, three tracks, existing objective',()=>{
 const t=tracks({wins:5},{projectsCompleted:3,youthPromoted:1}),v=tracks({wins:105},{projectsCompleted:40,youthPromoted:19});
 assert.deepEqual(t.map(x=>[x.last,x.next]),[[5,10],[3,5],[1,3]]);
 assert.deepEqual(v.map(x=>[x.last,x.next]),[[100,200],[40,60],[10,20]]);
 assert.deepEqual(tracks({wins:NaN},{projectsCompleted:-1,youthPromoted:1.5}),[]);
 assert.ok(api.cpxProgressHomeNote('Obiectiv: loc 2',t).includes('Obiectiv: loc 2 · V 5/10'));
 assert.equal(api.cpxProgressClub({}, {milestone:null},t).split('data-cpx-progress-track=').length,4);
 assert.ok(ui.includes('leagueFeed+cpxProgressHomeNote(objective,careerTracks)+formLine'));
});
