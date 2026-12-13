import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
test('FR03C: 80 resize events schedule one measurement; immediate refresh cancels redundant callback',()=>{
 const src=readFileSync(new URL('../js/r25-start-workspace.js',import.meta.url),'utf8');
 const block=src.slice(src.indexOf(' function scheduleMeasure()'),src.indexOf(' function sync(select,button)'));
 let serial=0,measures=0,writes=0,px='42px',height=42;
 const callbacks=new Map(),root={requestAnimationFrame:fn=>{callbacks.set(++serial,fn);return serial},cancelAnimationFrame:id=>callbacks.delete(id)};
 const doc={querySelector:()=>({getBoundingClientRect(){measures++;return {height}}}),documentElement:{style:{getPropertyValue:()=>px,setProperty(k,v){writes++;px=v}}}};
 const api=new Function('root','doc','let measureFrame=0;'+block+'return {scheduleMeasure,measure};')(root,doc);
 for(let i=0;i<80;i++)api.scheduleMeasure();
 assert.equal(callbacks.size,1);assert.equal(measures,0);
 for(const [id,fn] of [...callbacks]){callbacks.delete(id);fn();}
 assert.equal(measures,1);assert.equal(writes,0);
 height=43;api.scheduleMeasure();api.measure();
 assert.equal(callbacks.size,0);assert.equal(measures,2);assert.equal(writes,1);assert.equal(px,'43px');
});
