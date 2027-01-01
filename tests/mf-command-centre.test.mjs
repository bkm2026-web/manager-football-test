import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
test('legacy skip option cannot bypass manual decisions',()=>{const ctx={};runInNewContext(read('js/mf-challenges.js'),ctx);runInNewContext(read('js/mf-store.js'),ctx);assert.equal(ctx.MFStudio.simulationSpec({type:'long',count:10,skipManual:true}).skipManual,false);assert.doesNotMatch(ctx.MFStudio.workerSource(),/if\(skip\)/);});
test('command centre exposes reporting without editor commands',()=>{const src=read('js/world-editor.js');assert.doesNotMatch(src,/mfstudio-skipmanual/);assert.match(src,/if\(toolEntry&&!b.dataset.mfTab/);assert.match(src,/function mfCommandReport\(/);assert.match(src,/prior.target-state.season/);});
