const assert=require('node:assert/strict'),fs=require('node:fs');
const ui=fs.readFileSync(__dirname+'/../js/r23-manager-ui.js','utf8');
const core=fs.readFileSync(__dirname+'/../js/r23-career.js','utf8');
const section=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const command=Function(section(core,'const managementIdle=',String.fromCharCode(10))+section(core,'function managementCommand','function managementAdvance')+';return managementCommand')();
const s={phase:'ready',managementBasic:{inbox:Array.from({length:80},(_,id)=>({id,read:id===0}))},marketEvolution:{threads:[{id:7}]}};
const a={type:'management-read-all'};
for(const phase of ['live','half'])assert.throws(()=>command({...s,phase},a),/managementBoundary/);
command(s,a);
assert.equal(s.managementBasic.inbox.length,80);
assert.ok(s.managementBasic.inbox.every(m=>m.read));
assert.deepEqual(s.marketEvolution.threads,[{id:7}]);
assert.throws(()=>command(s,a),/managementMessage/);
command(s,{type:'management-read',id:7,read:false});
assert.equal(s.managementBasic.inbox.filter(m=>!m.read).length,1);
const C={marketTime:s=>s.time,simulationStep:s=>({action:{type:s.step}})};
const {flowStepLabel,marketTimeDialog,managerPath}=Function('C',`
 const tr=(a,b)=>b,esc=String,sportingDate=String,button=(k,label)=>label;
 ${section(ui,'function flowStepLabel','async function advanceMarketTime')}
 ${section(ui,'function managerPath','function ax13LegacyBody')}
 return {flowStepLabel,marketTimeDialog,managerPath};
`)(C);
const time={day:148,stop:162,match:162,pending:0};
assert.equal(flowStepLabel({time}),'Choose day');
assert.equal(flowStepLabel({step:'kickoff'}),'Match day');
assert.equal(flowStepLabel({step:'world-next'}),'Round');
assert.match(marketTimeDialog(time),/149.*155.*To match day.*162/);
assert.match(marketTimeDialog({...time,stop:151}),/To scout report/);
assert.doesNotMatch(marketTimeDialog({...time,pending:1}),/To match day/);
const row={played:24,wins:13,draws:6,losses:5,points:45,rank:2,tier:4,to:3};
const data={seasons:[{...row,season:1,finished:true},{...row,season:2,finished:false}]};
assert.match(managerPath(data,'all'),/48.*26.*In progress.*Promoted/);
assert.doesNotMatch(managerPath(data,'2'),/Promoted/);
assert.equal(data.seasons[0].season,1);
console.log('Inbox, progression and manager path OK');
