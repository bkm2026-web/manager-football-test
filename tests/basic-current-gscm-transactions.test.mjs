import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import Q from '../js/r24-squad.js';
import T from '../js/r24-market.js';
import H from '../js/r24-club.js';
import F from '../js/r24-finance.js';
import Audit from '../scripts/gscm-runtime-transactions.cjs';
import {readFileSync} from 'node:fs';
for(const country of ['AND','ROU','CAN'])test('GSCM-07A: '+country+' actual commercial, contract, market and project transactions',()=>{
 const r=Audit.audit({C,Q,T,H,F},country,42,{rollover:country==='AND'});
 assert.equal(r.paths.length,country==='AND'?12:11);
});
test('GSCM-07A: stadium commercial view uses computed policy amounts, not fixed historic tariff',()=>{
 const ui=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
 assert.ok(ui.includes('euro(q.expansion.bonusGain)')&&ui.includes('euro(q.expansion.serviceGain)'));
 assert.ok(!ui.includes('€1 / 4 spectators')&&!ui.includes('1 € / 4 spectatori'));
});
