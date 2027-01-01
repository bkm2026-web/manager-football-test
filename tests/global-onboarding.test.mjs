import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {createEngineContext} from '../scripts/engine-harness.mjs';
const ctx=createEngineContext(readFileSync(new URL('../js/engine.js',import.meta.url),'utf8'));
const run=s=>vm.runInContext(s,ctx);
test('new career has no preselected nation; country list covers all six regions',()=>{
 assert.equal(run('newDraft171(1).country'),'');
 const html=run("globalCountryOptions171('')");
 assert.equal((html.match(/<optgroup /g)||[]).length,6);
 assert.equal((html.match(/<option /g)||[]).length,79);
 assert.ok(!html.includes(" selected>"));
});
test('country selection preserves legacy Romania challenge and Canadian leagues',()=>{
 assert.equal(run("(()=>{const d=newDraft171(1);d.path='zero';d.country='România';normalizeDraft171(d);return d.country+'|'+d.division})()"),'România|4');
 assert.equal(run("(()=>{const d=newDraft171(1);d.country='Canada';normalizeDraft171(d);return leagues171(d).length})()"),1);
});
test('from scratch offers all countries and selects the lowest available division',()=>{
 assert.equal(run(`(()=>{const d=newDraft171(1);d.path='zero';normalizeDraft171(d);return d.country})()`),'');
 assert.equal(run(`wizardWorld2917().filter(row=>{const d=newDraft171(1);d.path='zero';d.country=row[0];normalizeDraft171(d);return d.kind==='found'&&d.division===countryDivisions(row).at(-1)}).length`),79);
 assert.equal(run(`(()=>{setup171=newDraft171(1);setup171.path='zero';setup171.step=2;return (renderWizard171().match(/<option /g)||[]).length})()`),80);
});
