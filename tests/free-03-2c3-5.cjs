const M=require('../js/r23-match.js'),assert=require('node:assert/strict'),fs=require('node:fs');
const plan={...M.defaults,...M.advancedDefaults};
function game(seed,n=13){
 const team=id=>({id,name:id,players:Array.from({length:n},(_,i)=>({id:id+i,name:'P'+i,role:M.roles[i]||'MID',energy:100,minutes:0,defend:60,pass:65,pace:65,finish:60,save:60,stamina:70}))});
 const h=team('r23:club'),a=team('other'),xi=t=>t.players.slice(0,11).map(p=>p.id);
 const basic={blocked:[],restricted:[]};
 return M.advance(M.create(h,a,xi(h),xi(a),plan,plan,seed,{home:basic,away:basic},2,{version:1,calibration:1,spatial:1,managedId:h.id}),'live');
}
const ui=fs.readFileSync(__dirname+'/../js/r23-manager-ui.js','utf8');
const project=Function('M','draftXI','draftSubs','draftPlan','draftDuties',
 ui.slice(ui.indexOf('function liveDutyPlayers'),ui.indexOf('function liveDutyRows'))+
 'return {liveDutyPlayers,liveDutyOrders}');
const m=game(42),side=m.home,original=JSON.stringify(m);
const outgoing=side.xi[1],incoming=side.players[11].id;
const orders={[incoming]:'attack',[outgoing]:'defend'};
for(const formation of Object.keys(M.formations)){
 const next={...plan,formation};
 const draft=project(M,null,{1:incoming},next,orders);
 const eligible=draft.liveDutyPlayers(m,side,next);
 assert.deepEqual(draft.liveDutyOrders(m,side),{[incoming]:'attack'});
 const coached=M.coach(m,'home',next,[{slot:1,in:incoming}],draft.liveDutyOrders(m,side));
 assert.deepEqual(eligible.map(x=>x.p.id),coached.home.xi.slice(1));
 assert.deepEqual(eligible.map(x=>x.r),M.shapeRoles(formation).slice(1));
 assert.equal(coached.home.duties[incoming],'attack');
 M.validateBasic(JSON.parse(JSON.stringify(M.advance(coached,'live'))));
}
assert.deepEqual(project(M,null,{},plan,orders).liveDutyOrders(m,side),{[outgoing]:'defend'});
const xi=side.xi.slice();[xi[0],xi[1]]=[xi[1],xi[0]];
const switched=project(M,xi,{},plan,{...orders,[xi[1]]:'support'});
assert.deepEqual(switched.liveDutyOrders(m,side),{[xi[1]]:'support'});
assert.equal(switched.liveDutyPlayers(m,{...side,inactive:[xi[3]]},plan).length,9);
assert.equal(original,JSON.stringify(m));
const scroll=Function(ui.slice(ui.indexOf('function saveBenchScroll'),ui.indexOf('function liveBench(s)'))+'return {saveBenchScroll,restoreBenchScroll}')();
const list={scrollTop:137},board={dataset:{},querySelector:()=>list};
scroll.saveBenchScroll(board);board.hidden=true;list.scrollTop=0;scroll.saveBenchScroll(board);
board.hidden=false;scroll.restoreBenchScroll(board);assert.equal(list.scrollTop,137);
console.log('OK: projected roles, undo, keeper, vacancy, replay and bench offset');
