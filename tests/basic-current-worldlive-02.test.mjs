import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import C from '../js/r23-career.js';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');

test('WLIVE-02: World Calendar 174-division read model is explicit and legacy career APIs remain unchanged',()=>{
 const s=C.createCurrent({country:'ROU',seed:42,name:'World Calendar QA',manager:'QA',color:'#15803d'});
 const raw=C.pack(s);
 assert.equal(C.leagueView(s,'ROU',1,1).source,'membership');
 assert.ok(C.competitionWorldLeague(s,'ROU',1,1).rounds.length>0);
 assert.ok(C.competitionWorldLeague(s,'ROU',1,1).rows.length>0);
 assert.ok(C.competitionWorldLeague(s,'ENG',1,6).rounds.length>0);
 assert.ok(C.competitionWorldLeague(s,'BRA',1,1).rows.length>0);
 assert.equal(C.competitionLeague(s,'ROU',1,1).source,'membership');
 assert.equal(C.pack(s),raw);
});
test('WLIVE-02: UI routes all World Calendar selectors to real countries, competitions and rounds',()=>{
 const ui=read('js/r23-manager-ui.js'),css=read('css/mfw-route-cx.css'),html=read('index.html');
 assert.ok(ui.includes('function cc2WorldFilters(x)'));
 assert.ok(ui.includes('C.competitionWorldLeague(s,x.code,year,x.tier)'));
 assert.ok(ui.includes('data-mfw-cc2-filter="country"'));
 assert.ok(ui.includes('data-mfw-cc2-filter="tier"'));
 assert.ok(ui.includes("b.dataset.mfwCc2Country||s.country"));
 assert.ok(ui.includes("data-mfw-world-chronology"));
 assert.ok(css.includes('[data-mfw-world-chronology]'));
 assert.ok(css.includes('(max-height:500px)'));
 /* STAB-01: release IDs no longer chain patch tags; the page release must match the service worker. */{const rel=html.match(/name="mf-release" content="([a-z0-9.-]+)"/)[1];assert.ok(read('sw.js').includes('const RELEASE = '+JSON.stringify(rel)+';'));}
});
