import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const css=read('css/mfw-uds.css');
const migration=css.split('/* UDS-02')[1];
test('UDS-02 uses the shared Soft Studio shape, semantic theme colors and management-only scopes',()=>{
 assert.ok(migration);
 for(const key of ['squad','market','finance','table','club','messages'])assert.ok(migration.includes('[data-r2482-screen='+key+']'));
 assert.match(css,/--mfw-uds-panel-radius:\s*var\(--mfw-modern-card,\s*14px\)/);
 assert.match(css,/--mfw-uds-control-radius:\s*var\(--mfw-modern-control,\s*11px\)/);
 assert.match(css,/--mfw-uds-dialog-radius:\s*var\(--mfw-modern-dialog,\s*18px\)/);
 assert.ok(css.includes('--mfw-uds-link: var(--hq-link'));
 assert.ok(migration.includes('dialog[data-r24112-key^="match:"] *')&&migration.includes('[data-mfw-match-prep] *'));
 assert.doesNotMatch(migration,/\[data-r2482-screen=match\]|\[data-mfw-visual-section=match\]/);
 assert.doesNotMatch(css,/#[0-9a-f]{3,8}\b/i);
 assert.doesNotMatch(css,/^\s*(?:display|grid-template[^:]*|height|min-height|width|overflow|position|padding|margin):/m);
 for(const sel of ['.r24114-list-heading','.mfw-finance-sort-head','.mfw-trx-card-heading','.mfw-inbox-heading','.mfw-staff-sort-heading','table[data-mfw-comp-sorted] th','[data-mfw-sqx-filtered]','.mfw-rule3-player-scroll','.r24130-energy-track'])assert.ok(migration.includes(sel),sel);
});
const luminance=h=>[0,2,4].map(i=>parseInt(h.slice(i+1,i+3),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
const ratio=(a,b)=>{const x=luminance(a),y=luminance(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
test('UDS-02 eight existing interface palettes: selection, header link and body text meet 4.5:1',()=>{
 const themes=[...read('css/mf-interface.css').matchAll(/:root\.hq-theme\[data-mf-interface="([^"]+)"\],:root\[data-mf-interface="\1"\]\{([^}]+)\}/g)];
 assert.equal(themes.length,8);
 for(const [,name,body] of themes){
  const v=Object.fromEntries([...body.matchAll(/(--[\w-]+):\s*(#[0-9a-f]{6})\b/gi)].map(m=>[m[1],m[2]]));
  for(const [a,b] of [['--mf-accent','--mf-accent-ink'],['--hq-link','--chip'],['--ink','--surface']]){
   assert.ok(ratio(v[a],v[b])>=4.5,name+' '+a+' '+b);
  }
 }
});
