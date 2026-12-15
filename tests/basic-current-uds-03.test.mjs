import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
// These generated stylesheets deliberately use flat rules (plus media blocks).
// Guard against missing braces AND accidental rule nesting, not token presence alone.
function checkFlatCSS(source){
 const stack=[];let token='',quote='',escaped=false,ruleCount=0;
 for(const ch of source.replace(/\/\*[\s\S]*?\*\//g,'')){
  if(quote){token+=ch;if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}
  if(ch==='"'||ch==="'"){quote=ch;token+=ch;continue;}
  if(ch==='{'){
   const header=token.trim();assert.ok(header,'empty CSS rule');
   assert.notEqual(stack.at(-1),'rule','rule unexpectedly nested: '+header.slice(0,150));
   const media=header.startsWith('@media');
   stack.push(media?'media':'rule');if(!media)ruleCount++;
   token='';
  }else if(ch==='}'){
   assert.ok(stack.length,'unexpected closing brace');stack.pop();token='';
  }else if(ch===';'&&stack.at(-1)==='rule'){token='';}
  else token+=ch;
 }
 assert.equal(stack.length,0,'unclosed CSS rule');
 assert.ok(ruleCount>20,'expected management rules');
 return ruleCount;
}
test('UDS-03 generated styles have balanced flat rules, not invalid nested selectors',()=>{
 for(const path of ['css/mfw-uds.css','css/mfw-home-cx.css','css/mfw-career-cx.css'])checkFlatCSS(read(path));
});
test('UDS-03 retains full-size Home destinations and short landscape Campus facility targets',()=>{
 const home=read('css/mfw-home-cx.css'),live=read('css/mfw-cx-live.css');
 assert.ok(home.includes('grid-template-columns:repeat(15,minmax(0,1fr))'));
 assert.ok(home.includes('minmax(104px,1.35fr) minmax(44px,1fr) minmax(44px,.82fr)'));
 assert.ok(home.includes('min-block-size:44px'));
 assert.ok(live.includes('grid-template-rows:repeat(4,44px)'));
 assert.ok(live.includes('grid-template-rows:repeat(2,44px)'));
});

test('UDS-03B Home first card has the shared neutral surface; native action and header share the accent',()=>{
 const css=read('css/mfw-home-cx.css');
 const block=css.split('/* UDS-03B:')[1];
 assert.ok(block);
 assert.doesNotMatch(css,/background:color-mix\(in srgb,var\(--mfw-uds-accent\) 7%,var\(--mfw-uds-surface\)\)/);
 assert.match(block,/\[data-mfw-home-tile=match\] \{\s*--home-accent:var\(--mfw-uds-link\) !important;\s*background:var\(--mfw-uds-surface\) !important;/);
 assert.ok(block.includes('.mfw-home-match-cta,')&&block.includes('.r24120-continue {'));
 assert.ok(block.includes('background:var(--mfw-uds-accent) !important;')&&block.includes('color:var(--mfw-uds-on-accent) !important;'));
 assert.ok(block.includes('border-radius:var(--mfw-uds-control-radius) !important;'));
 assert.doesNotMatch(block,/\[data-r2482-screen=match\]|\[data-mfw-visual-section=match\]|#[0-9a-f]{3,8}\b/i);
});
