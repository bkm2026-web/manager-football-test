import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const ui=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
const workspace=readFileSync(new URL('../js/r25-ui-workspace.js',import.meta.url),'utf8');
test('TRX-01: sale list starts from own roster; only real bids/loans attach, no mutation',()=>{
 const start=ui.indexOf('function trxSaleRows('),end=ui.indexOf('function trxSaleLabel(',start);
 const {trxSaleRows:rows,trxSaleAvailability:status}=new Function(ui.slice(start,end)+';return {trxSaleRows,trxSaleAvailability};')();
 const players=[{id:'p1'},{id:'p2'},{id:'p3'},{id:'p4'}],bid={player:players[0],price:100},loan={player:players[1],fee:20},foreign={player:{id:'foreign'},price:999};
 const before=JSON.stringify(players),result=rows(players,[bid,foreign],[loan],['p3']);
 assert.deepEqual(result.map(r=>r.player.id),['p1','p2','p3','p4']);
 assert.equal(result[0].sale,bid);assert.equal(result[1].sale,null);assert.equal(result[1].loan,loan);
 // FREE-02.2b: resale thresholds are gone; the fourth argument now marks players listed for sale.
 assert.deepEqual(result.map(r=>status(r,true)),['bid','no-bid','no-bid','no-bid']);
 assert.deepEqual(result.map(r=>r.listed),[false,false,true,false]);
 assert.deepEqual(result.map(r=>status(r,false)),['closed','closed','closed','closed']);
 assert.equal(JSON.stringify(players),before);
 assert.ok(ui.includes('data-mfw-trx-own'));assert.ok(ui.includes('data-r247d2-mode="reduce"'));
});
test('TRX-01: all ten internal routes belong to three destinations',()=>{
 const start=workspace.indexOf('function trxGroup('),end=workspace.indexOf('function trxPrimaryNavigation(',start);
 const group=new Function(workspace.slice(start,end)+';return trxGroup;')();
 assert.deepEqual(['all','club','free','watch','scouting','sell','loans','history','negotiations','reports'].map(group),['buy','buy','buy','buy','buy','sell','sell','activity','activity','activity']);
 assert.ok(workspace.includes('b.dataset.mfwTrxPrimary=id'));
 assert.ok(ui.includes("marketView==='all'||"));
});
