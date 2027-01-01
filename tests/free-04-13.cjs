const assert=require('node:assert/strict'),C=require('../js/r23-career'),L=require('../js/r24-local-session');
const db=new Map(),storage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)};
const slot=()=>L.forCurrentSlot(storage,1);
const store=slot();
const initial=C.createCurrent({country:'ROU',manager:'Test',name:'Test Club',color:'#114433',seed:Number(process.argv[2]||42),inauguralWorldVersion:1,nationalBlockVersion:5,globalCapitalVersion:1,globalEconomyVersion:1});
let v=store.commit(null,initial);
function apply(type,payload={}){v=store.apply(v.raw,{type,...payload});return v.state}
const s=apply('management-read-all');
assert.equal(C.management(s).unread,0);

const club=process.argv[3]||'LUX:2:4',M=require('../js/r23-match');
apply('manager-sign',{club});
apply('manager-plan',{plan:'attack'});
for(let year=1;year<=(process.argv[3]?1:2);year++){
for(let i=0;i<130;i++){
 if(v.state.coaching.cupSession){
  const c=v.state.coaching;
  console.log('cup',c.cupSession.key);
  const side=c.live.home.id===club?'home':'away';
  assert.equal(c.live[side].plan.mentality,'attacking');
  v=slot().read();
  if(process.argv[2]==='18'&&!c.cupLog){
   const t=c.live[side],sub=t.players.find(p=>!t.xi.includes(p.id)&&p.role===t.players.find(q=>q.id===t.xi[1]).role);
   apply('manager-live',{step:'live',minute:5,plan:{...t.plan,press:'low'},changes:[{slot:1,in:sub.id}]});
   v=slot().read();
   assert.equal(v.state.coaching.live[side].xi[1],sub.id);
   assert.equal(v.state.coaching.live[side].plan.press,'low');
  }
  apply('manager-live',{step:'full',minute:M.minute(v.state.coaching.live)});
  apply('manager-live',{step:'record'});
 }else{
  if(C.simulationStep(v.state).stop==='season')break;
  apply('manager-calendar');
 }
}

assert.ok(v.state.coaching.cupLog?.length);
if(year===1&&!process.argv[3]){apply('manager-extend',{club,season:1,years:2});apply('manager-calendar');}}
const log=v.state.coaching.cupLog;
assert.ok(log.every(r=>r.club===club&&[r.home,r.away].includes(club)));
if(!process.argv[2])assert.deepEqual(log.map(r=>r.kind),['national','national','national','national-super','federation','federation']);
assert.ok(log.every(r=>r.homeName&&r.awayName));
assert.equal(C.simulationStep(v.state).stop,'season');
console.log('FREE-04.13 OK',club);
