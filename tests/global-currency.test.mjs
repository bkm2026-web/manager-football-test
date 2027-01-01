import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const m=createRequire(import.meta.url)('../js/mf-money.js');
test('EUR unchanged and other currencies explicitly approximate',()=>{assert.equal(m.display(100,'100 EUR','EUR'),'100 EUR');for(const code of Object.keys(m.rates).filter(x=>x!=='EUR'))assert.match(m.display(100,'100 EUR',code),new RegExp('^100 EUR \\(~.+ '+code+'\\)$'));});
test('invalid preferences fall back and negative balances preserve sign',()=>{assert.equal(m.setCurrency('bad'),'EUR');assert.match(m.display(-100,'-100 EUR','USD'),/\(~-110 USD\)/);assert.equal(m.display(NaN,'unknown','USD'),'unknown');});
