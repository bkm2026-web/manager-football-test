// RPG-01 · progresia vizibilă: niveluri, trăsături, misiuni. Stratul nu schimbă simularea.
import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import R from '../js/mfw-rpg.js';

const api={seasonNumber:C.seasonNumber,seasonPlayers:C.seasonPlayers,user:C.user,summary:C.summary,finance:C.finance,managerProfile:C.managerProfile};
const base={country:'ROU',manager:'QA',name:'RPG QA',seed:42,color:'#15803d',globalCapitalVersion:1,globalEconomyVersion:1,inauguralWorldVersion:1,nationalBlockVersion:5};
function playSeason(s){
 const start=C.seasonNumber(s);let n=0;
 while(C.seasonNumber(s)===start&&n<5000){n++;const st=C.simulationStep(s);const a=st.action??(st.stop==='season'?{type:'season'}:C.progression(s).action);s=C.commandCurrent(s,a);}
 assert.equal(C.seasonNumber(s),start+1);
 return s;
}
const strip=s=>{const x=C.unpack(C.pack(s));delete x.rpg;delete x.rpgVersion;return C.pack(x);};

test('RPG-01 · curba de nivel și trăsăturile sunt deterministe',()=>{
 assert.equal(R.xpFor(2),50);assert.equal(R.xpFor(5),500);
 assert.equal(R.levelOf(0).level,1);assert.equal(R.levelOf(149).level,2);assert.equal(R.levelOf(150).level,3);
 assert.equal(R.levelOf(10**9).level,R.MAX_LEVEL);assert.equal(R.levelOf(10**9).max,true);
 assert.equal(R.playerXp(2,1,180),18+10+15);
 const p={id:'x',role:'FWD',pace:20,pass:10,defend:5,finish:40,save:1,stamina:12};
 const t=R.traitsOf(p,6,false);
 assert.equal(t.length,4);assert.equal(t[0].id,'finalizator');
 assert.deepEqual(t.map(x=>x.unlocked),[true,true,false,false]);
 assert.deepEqual(R.traitsOf(p,6,false),t);
});

test('RPG-01 · carierele fără marcaj nu primesc registru; marcajul invalid este refuzat',()=>{
 const s=C.createCurrent(base);
 assert.equal(s.rpgVersion,undefined);assert.equal(s.rpg,undefined);
 assert.equal(R.view(api,s),null);
 assert.throws(()=>C.createCurrent({...base,rpgVersion:2}),/rpgVersion/);
});

test('RPG-01 · un sezon complet: XP, misiuni verificate, salvare identică la reîncărcare, simulare neschimbată',()=>{
 let on=C.createCurrent({...base,rpgVersion:1}),off=C.createCurrent(base);
 assert.equal(on.rpgVersion,1);assert.equal(on.rpg.v,1);assert.equal(on.rpg.missions.list.length,3);
 on=playSeason(on);off=playSeason(off);
 // Aceleași rezultate sportive și financiare cu și fără stratul RPG.
 assert.equal(strip(on),C.pack(off));
 const L=on.rpg;
 assert.equal(L.seasons.length,1);assert.equal(L.seasons[0].season,1);
 assert.ok(L.seasons[0].xp>0);assert.ok(L.seasons[0].missions.every(id=>['rank','youth','goals','wages'].includes(id)));
 assert.equal(L.missions.season,2);assert.equal(L.missions.list.length,3);
 const v=R.view(api,on);
 assert.equal(v.season,2);assert.equal(v.missions.length,3);
 assert.ok(v.club.level>=1&&v.manager.level>=1);
 assert.ok(v.players.some(p=>p.xp>0));
 assert.ok(v.players.every(p=>p.traits.length===4&&p.pct>=0&&p.pct<=100));
 const back=C.unpack(C.pack(on));
 assert.deepEqual(back.rpg,on.rpg);
 assert.deepEqual(R.view(api,back),v);
});
