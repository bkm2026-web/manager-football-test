import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {pwaAssets} from '../scripts/pwa-release.mjs';
const src=readFileSync(new URL('../js/mf-office.js',import.meta.url),'utf8');
function fixture(value=null,blocked=false){let saved=value;const window={localStorage:{getItem(){if(blocked)throw Error('blocked');return saved;},setItem(k,v){assert.equal(k,'mf.office.modules.v1');if(blocked)throw Error('blocked');saved=v;}}};runInNewContext(src,{window});return {api:window.MFOffice,saved:()=>saved};}
test('eight optional modules, invalid entries dropped and empty selection permitted',()=>{const {api}=fixture();assert.equal(api.get().length,8);assert.equal(JSON.stringify(api.normalize(['finance','finance','bad'])), '["finance"]');assert.equal(api.set([]).length,0);});
test('independent persistent preferences, including blocked storage',()=>{const f=fixture();f.api.set(['match','finance']);assert.equal(JSON.stringify(fixture(f.saved()).api.get()),'["finance","match"]');assert.equal(fixture(null,true).api.set(['world'])[0],'world');});
test('snapshot uses current career without mutating it',()=>{const S={season:138,club:{budget:5742486764,capacity:70000},board:{conf:90},squad:[{inj:1,cy:1},{cy:2}],inbox:[{unread:true}],history:[{season:137,pos:2,cupW:true}]};const before=JSON.stringify(S),s=fixture().api.snapshot(S);assert.equal(s.balance,S.club.budget);assert.equal(s.contracts,1);assert.equal(s.injuries,1);assert.equal(s.unread,1);assert.equal(s.history[0].cup,true);assert.equal(JSON.stringify(S),before);});
test('both office resources included in offline inventory and active pages',()=>{for(const path of ['js/mf-office.js','css/mf-office.css']){assert.ok(pwaAssets.includes(path));for(const page of ['index.html','start.html'])assert.ok(readFileSync(new URL('../'+page,import.meta.url),'utf8').includes(path));}});
