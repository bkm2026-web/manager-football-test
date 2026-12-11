import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {classify,canSplit}=require('../js/r25-adaptive-workspace.js');
test('adaptive presentation uses both dimensions and primary pointer, not device name',()=>{
 for(const [w,h,touch,expected,split] of [[640,280,true,'mobile-compact',false],[732,292,true,'mobile-compact',false],[844,390,true,'mobile-extended',false],[932,430,true,'mobile-extended',false],[1024,600,true,'tablet',false],[1280,800,true,'tablet',false],[1024,600,false,'desktop',false],[1366,768,false,'desktop',true],[1920,1080,false,'desktop',true],[2560,1440,false,'desktop-wide',true],[3440,1440,false,'desktop-wide',true],[1920,400,false,'mobile-extended',false],[400,844,true,'portrait',false]]){
  const p=classify(w,h,touch);assert.equal(p,expected,`${w}x${h}, touch ${touch}`);assert.equal(canSplit(p,w,h),split);
 }
});
test('split panes are disabled when desktop window is narrow or low',()=>{
 for(const [w,h] of [[1279,800],[1280,639],[1024,600]])assert.equal(canSplit(classify(w,h),w,h),false);
 assert.equal(canSplit(classify(1280,640),1280,640),true);
 assert.equal(canSplit(classify(3440,1440,true),3440,1440),false);
});
