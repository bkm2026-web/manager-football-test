const assert=require('node:assert/strict'),C=require('../js/r23-career'),L=require('../js/r24-local-session');
const db=new Map(),storage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)};
const slot=()=>L.forCurrentSlot(storage,1);
const store=slot();
const initial=C.createCurrent({country:'ROU',manager:'Test',name:'Test Club',color:'#114433',seed:42,inauguralWorldVersion:1,nationalBlockVersion:5,globalCapitalVersion:1,globalEconomyVersion:1});
let v=store.commit(null,initial);
function apply(type,payload={}){v=store.apply(v.raw,{type,...payload});return v.state}
const s=apply('management-read-all');
assert.equal(C.management(s).unread,0);
const catalog=require('../js/r23-catalog');
let count=0;
for(const c of catalog.countries)for(const d of c.divisions)for(const t of d.clubs){
 const x=C.aiClubIdentity(s,t.id);
 assert.ok(x&&x.capacity>0&&x.supporters>0&&x.prestige>=1&&x.prestige<=100,t.id);
 assert.equal(x.stadium,C.clubVenueName(t.name));
 count++;
}
for(const o of C.managerJobs(s).offers){
 const x=C.aiClubIdentity(s,o.id);
 const signed=C.commandCurrent(s,{type:'manager-sign',club:o.id});
 assert.deepEqual(C.aiClubIdentity(signed,o.id),x);
 assert.deepEqual(C.aiClubIdentity(slot().read().state,o.id),x);
}
const id='ROU:2:1',a=C.aiClubIdentity(s,id);
const next=structuredClone(s);
next.journey.season=2;
next.competitionBasic={openingSeason:1,seasons:[{season:1,divisions:[{tier:2,table:[{id},{id:'other'}]}]}]};
const b=C.aiClubIdentity(next,id);
assert.equal(a.capacity,b.capacity);
assert.equal(a.stadium,b.stadium);
assert.ok(b.prestige>a.prestige&&b.supporters>a.supporters);
console.log('FREE-04.19 OK',count);
