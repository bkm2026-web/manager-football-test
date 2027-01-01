"""CX5: bounded, real UI smoke matrix. Not exhaustive visual or physical-device certification.
16 profiles cover eight themes in mobile + desktop, both languages, six viewports.
All navigation is through visible controls; only isolated test fixtures are seeded.
"""
import importlib.util
import base64
import hashlib
import re
import json
import os
import sys
import time
from pathlib import Path
from playwright.sync_api import sync_playwright
from mfw_cx_navigation import navigate, section
from mfw_sqx import check_squad_center
from mfw_responsive_audit import attach_responsive_audit, capture_responsive
root=Path(sys.argv[1]).resolve();out=Path(sys.argv[2]).resolve();out.parent.mkdir(parents=True,exist_ok=True)
spec=importlib.util.spec_from_file_location('helpers',root/'scripts/check-r25-10-3-2-ui-browser.py')
h=importlib.util.module_from_spec(spec);spec.loader.exec_module(h)
report={'status':'RUNNING','profiles':[],'errors':[],'limits':'Injected Chromium with synthetic localStorage; no installed PWA, actual Android, cloud or exhaustive accessibility certification.'}
def save():out.write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
def raw(p):return p.evaluate('keys=>keys.map(k=>localStorage.getItem(k))',h.SLOT_KEYS)
def close_cpx_details(p,method):
 # Native modal dialogs intentionally block the navigation behind them.
 # Exercise the actual Back control, never a forced click or script close.
 for _ in range(6):
  top=p.locator('dialog.r24112-dialog[open]:not(:has(dialog[open]))')
  if not top.count():break
  assert top.count()==1,'Ambiguous open detail stack'
  # Pin the leaf by its key before clicking: the leaf selector would
  # otherwise re-resolve to its still-open parent after a child closes.
  key=top.get_attribute('data-r24112-key')
  assert key
  current=p.locator('dialog.r24112-dialog[data-r24112-key='+json.dumps(key)+']')
  assert current.count()==1
  getattr(current.locator(':scope > .r24112-dialog-head > button'),method)()
  current.wait_for(state='hidden')
 assert p.locator('dialog[open]').count()==0,'Context route did not return to workspace'
# The injected offline browser converts CSS assets to data URLs. Compare the
# exact decoded WebP digest; do not mistake an inlined image for a missing asset.
ART_FILE='mfw-match-tunnel-3d.webp'
ART_HASH=hashlib.sha256((root/'assets'/ART_FILE).read_bytes()).hexdigest()
def normalize_art(value):
 def replace(match):
  raw=base64.b64decode(match.group(1))
  digest=hashlib.sha256(raw).hexdigest()
  return ART_FILE if digest==ART_HASH else 'embedded:'+digest
 return re.sub(r'data:[^;]+;base64,([A-Za-z0-9+/=]+)',replace,value)
def normalize_art_record(record):
 return {k:normalize_art(v) if isinstance(v,str) else v for k,v in record.items()}
def assert_art_hover(p,item,label):
 # Exercise real pointer movement, not a synthetic :hover class.
 if not p.evaluate("()=>matchMedia('(hover:hover) and (pointer:fine)').matches"):
  return
 p.mouse.move(0,0)
 def snapshot():
  return normalize_art_record(item.evaluate("""e=>{const c=getComputedStyle(e),b=getComputedStyle(e,'::before'),a=getComputedStyle(e,'::after');return {image:c.backgroundImage,size:c.backgroundSize,position:c.backgroundPosition,before:b.backgroundImage,after:a.backgroundImage,hovered:e.matches(':hover')};}"""))
 before=snapshot()
 assert 'mfw-match-tunnel-3d.webp' in before['image'],(label,before)
 try:
  item.hover()
  hovered=snapshot()
  assert hovered.pop('hovered'),(label,'pointer did not reach artwork')
  before.pop('hovered')
  assert hovered==before,(label,'artwork changed on hover',before,hovered)
 finally:
  p.mouse.move(0,0)
 after=snapshot()
 after.pop('hovered')
 assert after==before,(label,'artwork changed on mouse leave',before,after)
def entry_metrics(p,mode):
 entry=p.locator('#r23-entry[data-mfw-entry-mode="'+mode+'"]')
 entry.wait_for(state='visible')
 hero=entry.locator('.mfw-entry-brand');careers=entry.locator('.r249-careers')
 title=hero.locator('#mfw-entry-title')
 assert title.inner_text().replace('\n',' ').lower()=='manager football world'
 assert hero.get_attribute('data-mfw-game-identity')=='1'
 art=hero.evaluate("""e=>{const c=getComputedStyle(e),copy=e.querySelector('.r249-hero-copy'),r=e.getBoundingClientRect(),q=copy.getBoundingClientRect(),before=getComputedStyle(e,'::before');return {image:c.backgroundImage,size:c.backgroundSize,align:c.alignItems,overlay:before.backgroundImage,inside:q.top>=r.top-1&&q.bottom<=r.bottom+1&&q.left>=r.left-1&&q.right<=r.right+1};}""")
 art=normalize_art_record(art)
 assert ART_FILE in art['image'] and art['size']=='cover' and art['align'] in ('flex-end','end','flow-end') and 'linear-gradient' in art['overlay'] and art['inside'],('ENTRYART-01 welcome art',art)
 assert_art_hover(p,hero,'ENTRYART-01 welcome '+mode)
 # The career container also owns a hidden backups dialog with its own h2.
 # Measure the actual entry heading, rather than both unrelated descendants.
 google=careers.locator('[data-fr02-google-entry]');assert google.count()==1
 for item in [hero,title,careers.locator('#r23-careers-title'),google]:h.in_view(h.geometry(item),'CX entry '+mode)
 assert google.bounding_box()['height']>=43.9
 assert google.bounding_box()['width']>=43.9
 assert google.evaluate("e=>{const r=e.getBoundingClientRect(),a=document.querySelector('#r23-careers-title').getBoundingClientRect(),b=document.querySelector('[data-mfw-cx4-settings-launch]').getBoundingClientRect();const hit=q=>r.left<q.right-1&&r.right>q.left+1&&r.top<q.bottom-1&&r.bottom>q.top+1;return !hit(a)&&(!b.width||!b.height||!hit(b));}"),'Google launcher overlaps title or settings'
 g=entry.evaluate("""e=>{const h=e.querySelector('.mfw-entry-brand'),c=e.querySelector('.r249-careers'),t=h.querySelector('h1'),q=c.querySelector('#r23-careers-title'),b=document.querySelector('[data-mfw-cx4-settings-launch]');const r=h.getBoundingClientRect(),s=c.getBoundingClientRect(),a=q.getBoundingClientRect(),u=b.getBoundingClientRect();return {share:r.width/(r.width+s.width),title:parseFloat(getComputedStyle(t).fontSize),section:parseFloat(getComputedStyle(q).fontSize),settingsOverlap:u.width>0&&u.height>0&&a.left<u.right&&a.right>u.left&&a.top<u.bottom&&a.bottom>u.top};}""")
 assert .45<=g['share']<=.57 and g['title']>g['section']*1.35 and not g['settingsOverlap'],g
 if mode=='first':assert g['share']>=.51,g
 assert entry.locator('[data-r23-slot]').count()==3
 for b in entry.locator('[data-r23-slot]').all():assert b.bounding_box()['height']>=43.9
 return g
def control_geometry(p,screen):
 # Measure actionable controls whose centers are genuinely within the
 # visible workspace and every clipping/scroll ancestor. Ignore offscreen
 # rows, hidden dialogs, disabled controls and deliberate overlays.
 return screen.evaluate("""e=>{
  if(document.querySelector('dialog[open]'))return {checked:0,occluded:[],modalOpen:true};
  const hits=[],issues=[];let stickyClipped=0;
  for(const b of e.querySelectorAll('button:not(:disabled),a[href],summary')){
   if(b.closest('dialog:not([open]),[hidden],[inert]')||!b.getClientRects().length)continue;
   const r=b.getBoundingClientRect();
   let left=Math.max(0,r.left),right=Math.min(innerWidth,r.right),top=Math.max(0,r.top),bottom=Math.min(innerHeight,r.bottom);
   for(let a=b.parentElement;a&&a!==document.body;a=a.parentElement){
    const c=getComputedStyle(a),q=a.getBoundingClientRect();
    if(['auto','scroll','hidden','clip'].includes(c.overflowX)){left=Math.max(left,q.left+a.clientLeft);right=Math.min(right,q.left+a.clientLeft+a.clientWidth);}
    if(['auto','scroll','hidden','clip'].includes(c.overflowY)){top=Math.max(top,q.top+a.clientTop);bottom=Math.min(bottom,q.top+a.clientTop+a.clientHeight);}
   }
   // A scrolling row can be partly behind its own sticky table heading.
   // Hit-test its exposed area, not the invisible portion, and never
   // exempt other overlays or another table's header.
   if(b.matches('.r24114-player-line')){
    const list=b.closest('.r24114-player-table'),head=list?.querySelector(':scope > .r24114-list-heading');
    if(head&&getComputedStyle(head).position==='sticky'){
     const q=head.getBoundingClientRect(),t=list.getBoundingClientRect();
     if(q.top<=t.top+3&&q.bottom>top&&q.right>left&&q.left<right){top=Math.max(top,q.bottom);stickyClipped++;}
    }
   }
   if(right-left<2||bottom-top<2)continue;
   const x=(left+right)/2,y=(top+bottom)/2;
   const hit=document.elementFromPoint(x,y),label=(b.getAttribute('aria-label')||b.title||b.textContent.trim()).slice(0,80);
   hits.push(label);
   if(!hit||!b.contains(hit)&&!hit.contains(b))issues.push({label,action:b.dataset.r23Act||b.dataset.r24121Context||b.dataset.r251032PageButton||null,cover:hit?hit.tagName+':'+String(hit.className).slice(0,100):'no hit target'});
  }
  return {checked:hits.length,occluded:issues,stickyClipped};
 }""")
def uds_style_metrics(p,scope):
 # Read-only computed styles on real rendered management elements.
 # Existing geometry and route assertions remain the source of layout QA.
 data=scope.evaluate("""root=>{
  const ctx=document.createElement('canvas').getContext('2d');
  const norm=v=>{ctx.fillStyle='#000000';ctx.fillStyle=v;return ctx.fillStyle;};
  const matchExcluded=e=>!!e.closest('dialog[data-r24112-key^="match:"],[data-mfw-match-prep],.mfw109-room');
  const visible=e=>e.getClientRects().length&&!e.closest('[hidden],dialog:not([open])')&&!matchExcluded(e);
  const items=[];
  for(const e of root.querySelectorAll('.r24114-list-heading,.mfw-trx-card-heading,.mfw-finance-sort-head,.mfw-inbox-heading,.mfw-staff-sort-heading,table[data-mfw-comp-sorted] th')){
   if(!visible(e))continue;
   const c=getComputedStyle(e),expected=c.getPropertyValue('--mfw-uds-header').trim();
   items.push({kind:'header',name:e.className||e.tagName,actual:norm(c.backgroundColor),expected:norm(expected),hasToken:!!expected});
  }
  for(const e of root.querySelectorAll('.r24114-player-table,.mfw129-table-wrap,.r24114-message-list,.mfw-rule3-player-scroll,.mfw-adaptive-pane')){
   if(!visible(e))continue;
   const c=getComputedStyle(e);
   items.push({kind:'surface',name:e.className,actual:c.borderTopLeftRadius,expected:'14px',hasToken:!!c.getPropertyValue('--mfw-uds-panel-radius').trim()});
  }
  if(root.matches('dialog.r24112-dialog[data-r24112-key]')&&!matchExcluded(root)){
   const c=getComputedStyle(root);
   items.push({kind:'dialog',name:root.dataset.r24112Key,actual:c.borderTopLeftRadius,expected:'18px',hasToken:!!c.getPropertyValue('--mfw-uds-dialog-radius').trim()});
  }
  return items;
 }""")
 assert all(x['hasToken'] and x['actual']==x['expected'] for x in data),('UDS computed style mismatch',data)
 return {'checked':len(data),'items':data}
def uds_home_palette(p,screen):
 # The unchanged league tile and priority action are the references.
 # Never alter peer cards or header controls just to satisfy this comparison.
 if p.evaluate("()=>matchMedia('(hover:hover) and (pointer:fine)').matches"):
  p.mouse.move(0,0)
 data=screen.evaluate("""e=>{
  const h=e.querySelector('[data-mfw-ucx-home]');
  const style=n=>{const c=getComputedStyle(n);return {background:c.backgroundColor,foreground:c.color,image:c.backgroundImage,radius:c.borderTopLeftRadius,border:c.borderTopColor};};
  const first=h.querySelector('[data-mfw-home-tile=match]'),reference=h.querySelector('[data-mfw-home-tile=league]');
  const cta=first.querySelector('.mfw-home-match-cta'),action=h.querySelector('.mfw-home-active-priorities .mfw-cx2-home-heading>.r23-btn');
  return {first:style(first),reference:style(reference),cta:style(cta),action:style(action),art:first.dataset.mfwHomeMatchArt==='true',peers:[...h.querySelectorAll(':scope > [data-mfw-home-tile]:not([data-mfw-home-tile=match])')].map(n=>style(n).image)};
 }""")
 for k in ('first','reference','cta','action'):
  data[k]=normalize_art_record(data[k])
 data['peers']=[normalize_art(image) for image in data['peers']]
 for key in ('background','foreground','radius','border'):
  assert data['first'][key]==data['reference'][key],('Home first tile must match unchanged reference',key,data)
 if data['art']:
  assert 'mfw-match-tunnel-3d.webp' in data['first']['image'],data
  assert_art_hover(p,screen.locator('[data-mfw-home-tile=match][data-mfw-home-match-art=true]'),'MATCHART-02 Home')
 else:
  assert data['first']['image']==data['reference']['image'],data
 assert all('mfw-match-tunnel-3d.webp' not in image for image in data['peers']),data
 for key in ('background','foreground','image','radius'):
  assert data['cta'][key]==data['action'][key],('Home action must match unchanged priority action',key,data)
 return data
def ucx_home_metrics(p,screen):
 home=screen.locator('[data-mfw-ucx-home]')
 home.wait_for(state='visible')
 data=home.evaluate("""e=>{
  const r=e.getBoundingClientRect(),cards=[...e.querySelectorAll(':scope > [data-mfw-home-tile],:scope > [data-mfw-home-priority-count]')];
  const rect=n=>{const q=n.getBoundingClientRect();return {x:q.x,y:q.y,w:q.width,h:q.height,right:q.right,bottom:q.bottom};};
  const items=cards.map(n=>({key:n.dataset.mfwHomeTile||'priorities',...rect(n)}));
  const inside=q=>q.w>0&&q.h>0&&q.x>=r.left-1&&q.y>=r.top-1&&q.right<=r.right+1&&q.bottom<=r.bottom+1;
  const overlap=items.some((a,i)=>items.slice(i+1).some(b=>a.x<b.right-1&&a.right>b.x+1&&a.y<b.bottom-1&&a.bottom>b.y+1));
  const hero=items.find(a=>a.key==='match'),attention=items.find(a=>a.key==='priorities');
  const controls=[...e.querySelectorAll(':scope > button,.mfw-home-active-priorities button')].map(n=>({label:n.textContent.trim().slice(0,50),...rect(n)}));
  return {count:cards.length,fit:e.scrollHeight<=e.clientHeight+2&&e.scrollWidth<=e.clientWidth+2&&items.every(inside),overlap,items,controls,heroShare:hero.w/(hero.w+attention.w),topAligned:Math.abs(hero.y-attention.y)<2&&hero.right<=attention.x+1,visiblePriorities:Number(e.querySelector('[data-mfw-home-priority-count]').dataset.mfwHomePriorityCount),actualPriorities:e.querySelectorAll('.r24121-priority').length,controlsFit:controls.every(inside)};
 }""")
 assert data['count']==10 and data['visiblePriorities']==data['actualPriorities']<=3,data
 if p.evaluate("()=>matchMedia('(orientation: landscape) and (min-width: 541px)').matches"):
  assert data['fit'] and data['controlsFit'] and not data['overlap'] and data['topAligned'],('UCX-05 home geometry',data)
  assert .64<=data['heroShare']<=.70,('UCX-05 hero priority share',data)
  assert all(q['h']>=43.9 and q['w']>=43.9 for q in data['items'] if q['key']!='priorities'),('UDS-03 Home native destination targets',data)
  assert all(q['h']>=23 for q in data['controls']),('UCX-05 usable compact priority actions',data)
 return data
def desktop_nav_style(p,shell):
 # Measure the actual active main-nav face and its existing inset bottom accent.
 # Match is the reference, not a second style that is normalized to the others.
 if p.evaluate("()=>!['desktop','desktop-wide'].includes(document.documentElement.dataset.mfwLayout)"):
  return None
 p.mouse.move(0,0)
 nav=shell.locator(':scope > .r251032-career-rail .r251032-main-nav [aria-current="page"]')
 assert nav.count()==1,'Expected one active native main navigation item'
 return nav.evaluate("""n=>{
  const c=getComputedStyle(n),b=getComputedStyle(n,'::before');
  const icon=n.querySelector('svg');
  return {face:{background:c.backgroundColor,image:c.backgroundImage,color:c.color,radius:c.borderTopLeftRadius,border:c.borderTopColor,shadow:c.boxShadow,weight:c.fontWeight},accent:{content:b.content,background:b.backgroundColor,shadow:b.boxShadow,radius:b.borderTopLeftRadius,top:b.top,right:b.right,bottom:b.bottom,left:b.left},iconColor:icon?getComputedStyle(icon).color:null};
 }""")
def navigation_text_metrics(labels,context):
 # Measure complete words against the real clickable face. Glyph ascenders
 # may extend past a short line box when overflow is visible; that is not
 # clipping if they remain inside the button and its visible menu.
 data=labels.evaluate_all("""labels=>labels.map(label=>{
  const button=label.closest('button'),box=button.getBoundingClientRect(),c=getComputedStyle(label),broken=[],rects=[];
  const walker=document.createTreeWalker(label,NodeFilter.SHOW_TEXT);
  for(let n=walker.nextNode();n;n=walker.nextNode())for(const match of n.textContent.matchAll(/\\S+/g)){
   const range=document.createRange();range.setStart(n,match.index);range.setEnd(n,match.index+match[0].length);
   const parts=[...range.getClientRects()].filter(r=>r.width&&r.height);rects.push(...parts);
   if(parts.length>1)broken.push(match[0]);
  }
  return {text:label.textContent.trim(),brokenWords:broken,fit:rects.every(r=>r.left>=box.left-1&&r.right<=box.right+1&&r.top>=box.top-1&&r.bottom<=box.bottom+1)&&label.scrollWidth<=label.clientWidth+1&&(c.overflowY==='visible'||label.scrollHeight<=label.clientHeight+1)};
 })""")
 assert all(q['fit'] and not q['brokenWords'] for q in data),('Navigation text clipped or split inside a word',context,data)
 return data
def competition_nav_metrics(p):
 # The rail rectangle can fit while its text is ellipsized or a legacy label
 # paints a second selected face. Measure the actual labels and every group.
 rail=p.locator('.mfw-cc1-navigation:visible')
 assert rail.count()==1,'Expected one visible competition navigation'
 h.in_view(h.geometry(rail),'Competition navigation')
 data=rail.evaluate("""rail=>{
  const visible=e=>e.getClientRects().length&&!e.closest('[hidden]');
  const inside=(r,b)=>r.left>=b.left-1&&r.right<=b.right+1&&r.top>=b.top-1&&r.bottom<=b.bottom+1;
  const controls=[...rail.querySelectorAll('button')].filter(visible).map(b=>{
   const label=b.querySelector('.mfw129-button-label'),r=b.getBoundingClientRect();
   if(!label)return {text:b.textContent.trim(),labelMissing:true};
   const c=getComputedStyle(label),q=label.getBoundingClientRect(),range=document.createRange();range.selectNodeContents(label);
   const rects=[...range.getClientRects()].filter(t=>t.width&&t.height);
   const broken=[],walker=document.createTreeWalker(label,NodeFilter.SHOW_TEXT);
   for(let node=walker.nextNode();node;node=walker.nextNode())for(const word of node.textContent.matchAll(/\\S+/g)){
    range.setStart(node,word.index);range.setEnd(node,word.index+word[0].length);
    if([...range.getClientRects()].filter(t=>t.width&&t.height).length>1)broken.push(word[0]);
   }
   return {text:label.textContent.trim(),action:b.dataset.mfw129Action,value:b.dataset.mfw129Value,selected:b.getAttribute('aria-pressed')==='true',width:r.width,height:r.height,fit:label.scrollWidth<=label.clientWidth+1&&(c.overflowY==='visible'||label.scrollHeight<=label.clientHeight+1)&&rects.every(t=>t.left>=q.left-1&&t.right<=q.right+1&&inside(t,r)),brokenWords:broken,background:c.backgroundColor,image:c.backgroundImage,shadow:c.boxShadow};
  });
  const groups=[...rail.querySelectorAll('nav')].filter(n=>[...n.querySelectorAll('button')].some(visible)).map(n=>({name:n.className,selected:n.querySelectorAll('button[aria-pressed=true]').length}));
  return {fit:rail.scrollWidth<=rail.clientWidth+2&&rail.scrollHeight<=rail.clientHeight+2,controls,groups};
 }""")
 assert data['fit'] and data['controls'],('Competition rail requires scrolling',data)
 assert all(c.get('fit') and not c['brokenWords'] for c in data['controls']),('Competition navigation label clipped or split inside a word',data)
 assert all(c['background']=='rgba(0, 0, 0, 0)' and c['image']=='none' and c['shadow']=='none' for c in data['controls']),('Competition label paints a nested button',data)
 assert all(g['selected']==1 for g in data['groups']),('Ambiguous competition selection',data)
 return data
def desktop_visual_metrics(p,shell,key):
 # Desktop must actually use the same visual tokens as the management UX.
 # Match and Home content geometry are not altered by the desktop stylesheet.
 if key=='match' or p.evaluate("()=>!['desktop','desktop-wide'].includes(document.documentElement.dataset.mfwLayout)"):
  return None
 data=shell.evaluate("""e=>{
  const ctx=document.createElement('canvas').getContext('2d');
  const norm=v=>{ctx.fillStyle='#000000';ctx.fillStyle=v;return ctx.fillStyle;};
  const get=getComputedStyle(e),token=k=>norm(get.getPropertyValue(k).trim());
  const style=n=>{const c=getComputedStyle(n),r=n.getBoundingClientRect();return {background:norm(c.backgroundColor),color:norm(c.color),image:c.backgroundImage,radius:c.borderTopLeftRadius,w:r.width,h:r.height};};
  const header=e.querySelector(':scope > .r24120-header'),rail=e.querySelector(':scope > .r251032-career-rail'),screen=e.querySelector(':scope > .r2482-screen'),active=rail?.querySelector('[aria-current=page]'),visible=n=>n.getClientRects().length&&!n.closest('[hidden],dialog');
  const secondary=[...screen.querySelectorAll('.r251032-market-rail,.mfw-sqx-rail,[data-mfw-center-direct],.mfw-cc1-center[data-mfw-comp-cx]>.mfw-cc1-navigation,[data-mfw-inbox-rail],#r252-academy [data-mfw-academy-cx]>.r251032-page-nav')].filter(visible).map(n=>({name:n.className,...style(n),fit:n.scrollHeight<=n.clientHeight+2&&n.scrollWidth<=n.clientWidth+2}));
  const panes=[...screen.querySelectorAll('.mfw-adaptive-player-split>.mfw-adaptive-player-pane')].filter(visible).map(style);
  return {header:style(header),rail:style(rail),active:active?style(active):null,continue:style(header.querySelector('.r24120-continue')),surface:token('--mfw-uds-surface'),accent:token('--mfw-uds-accent'),onAccent:token('--mfw-uds-on-accent'),radius:get.getPropertyValue('--mfw-uds-panel-radius').trim(),controlRadius:get.getPropertyValue('--mfw-uds-control-radius').trim(),commandWidth:Math.min(144,Math.max(112,innerWidth*.085)),secondary,panes,railFit:rail.scrollHeight<=rail.clientHeight+2&&rail.scrollWidth<=rail.clientWidth+2};
 }""")
 for name in ('header','rail'):
  q=data[name]
  assert q['background']==data['surface'] and q['image']=='none' and q['radius']==data['radius'],('Desktop shared shell design',key,name,data)
 q=data['continue']
 assert q is not None and q['background']==data['accent'] and q['color']==data['onAccent'] and q['image']=='none' and q['radius']==data['controlRadius'],('Desktop primary action design',key,data)
 assert data['active'] is not None,('Desktop active section missing',key)
 assert data['railFit'],('Desktop navigation clipping',key,data)
 for q in data['secondary']:
  assert q['background']==data['surface'] and q['image']=='none' and q['radius']==data['radius'],('Desktop secondary design',key,q,data)
  assert abs(q['w']-data['commandWidth'])<=3 and q['fit'],('Desktop command alignment',key,q,data)
 for q in data['panes']:
  assert q['background']==data['surface'] and q['radius']==data['radius'],('Desktop player context design',key,q,data)
 labels=navigation_text_metrics(shell.locator(':scope > .r251032-career-rail .r251032-nav-label:visible'),'Desktop main menu '+key)
 assert labels,('Desktop main menu labels missing',key)
 data['labels']=labels
 return data
def screen_metrics(p,key):
 screen=p.locator(f'[data-r2482-screen="{key}"]')
 screen.wait_for(state='visible')
 g=h.geometry(screen)
 h.in_view(g,'workspace '+key)
 assert p.evaluate('()=>document.scrollingElement.scrollWidth<=innerWidth+2'),'page overflow '+key
 assert screen.inner_text().strip(),'empty workspace '+key
 shell=screen.locator('xpath=ancestor::div[@data-mfw-visual="1"][1]')
 assert shell.get_attribute('data-mfw-visual-section')==key
 assert shell.locator('header[data-mfw-game-identity="1"]').count()==1
 assert shell.locator('header[data-mfw-game-identity="1"] [data-mfw-brand]').count()==1
 info={'screen':key,'width':round(g['width'],1),'height':round(g['height'],1),'overflowX':g['overflowX'],'overflowY':g['overflowY']}
 if key=='table':info['competitionNav']=competition_nav_metrics(p)
 if key in ('squad','market','finance','table','club','messages'):
  info['udsStyle']=uds_style_metrics(p,screen)
 if p.evaluate("()=>matchMedia('(orientation:landscape) and (min-width:1000px) and (min-height:540px)').matches"):
  fill=shell.evaluate("""e=>{const panel=e.closest('#r23-panel'),style=getComputedStyle(panel),available=panel.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight),width=e.getBoundingClientRect().width;return {available,width,gap:available-width};}""")
  assert abs(fill['gap'])<=4,('Desktop shell does not fill the panel',key,fill)
  info['desktopShellFit']=fill
  info['desktopNavStyle']=desktop_nav_style(p,shell)
  info['desktopVisual']=desktop_visual_metrics(p,shell,key)
 info['controlGeometry']=control_geometry(p,screen)
 assert not info['controlGeometry']['occluded'],('Overlapping active controls',key,info['controlGeometry'])
 if key=='home':
  tile=screen.locator('.mfw-home-tile[data-mfw-home-tile="league"]')
  tile.wait_for(state='visible')
  radius=tile.evaluate('e=>parseFloat(getComputedStyle(e).borderTopLeftRadius)')
  assert radius>=12,('Home visual radius',radius)
  info['homeCardRadius']=radius
  info['ucxHome']=ucx_home_metrics(p,screen)
  info['homePalette']=uds_home_palette(p,screen)
  venue=screen.locator('[data-mfw-home-tile=match] [data-mfw-match-venue]')
  if info['homePalette']['art']:
   assert venue.count()==1 and venue.is_visible(),'Confirmed Home fixture must expose venue'
   assert venue.evaluate("e=>{const r=e.getBoundingClientRect(),b=e.closest('[data-mfw-home-tile=match]').getBoundingClientRect();return r.height>0&&r.top>=b.top-1&&r.bottom<=b.bottom+1;}"),'Home venue clipped'
  info['venue']=venue.get_attribute('data-mfw-match-venue') if venue.count() else None
 if key=='match':
  board=screen.locator(':is(.mfw126-prematch,.mfw-rule3-prematch) > .r24102-board:not(.mfw109-board):visible')
  assert board.count()==1,'Expected the native pre-match board'
  image=board.evaluate("""async e=>{
   const style=getComputedStyle(e),urls=[...style.backgroundImage.matchAll(/url\("?(.*?)"?\)/g)].map(m=>m[1]);
   const src=urls.find(u=>u.includes('mfw-match-tunnel-3d.webp')||u.startsWith('data:image/webp;'));
   if(!src)throw Error('Missing actual WebP background');
   const img=new Image();img.src=src;await img.decode();
   return {background:style.backgroundImage,position:style.backgroundPosition,width:img.naturalWidth,height:img.naturalHeight};
  }""")
  image=normalize_art_record(image)
  assert ART_FILE in image['background'] and image['width']==1440 and image['height']==810,('MATCHART-01 pre-match image',image)
  info['matchArt']=image
  venue=board.locator('[data-mfw-match-venue]')
  assert venue.count()==1 and venue.is_visible(),'Match venue missing'
  info['venue']=venue.get_attribute('data-mfw-match-venue')
  assert p.locator('.mfw109-field-wrap:visible').count()==0
 if key=='market':
  shortcut=screen.locator(':scope > .r251032-market-rail > .mfw128-shortcut')
  if shortcut.is_visible():
   radius=shortcut.evaluate('e=>parseFloat(getComputedStyle(e).borderTopLeftRadius)')
   assert radius>=10,('Market shortcut visual radius',radius)
   assert shortcut.bounding_box()['height']>=(24 if screen.get_attribute('data-mfw-trx') else 43.9)
   info['marketShortcutRadius']=radius
 if key=='table' and screen.locator('[data-mfw-comp-cx]').count():
  rail=screen.locator('.mfw-cc1-navigation')
  fit=rail.evaluate("""e=>{const r=e.getBoundingClientRect(),b=e.parentElement.querySelector('[data-mfw129-content]').getBoundingClientRect(),a=[...e.querySelectorAll('button')];return {count:a.length,fit:e.scrollHeight<=e.clientHeight+2&&a.every(n=>{const q=n.getBoundingClientRect();return q.height>=24&&q.left>=r.left-1&&q.right<=r.right+1&&q.top>=r.top-1&&q.bottom<=r.bottom+1;}),separate:r.right<=b.left+1};}""")
  assert fit['count']>=3 and fit['fit'] and fit['separate'],('Competition rail',fit)
  info['compactCompetition']=fit
 if key in ('club','finance'):
  direct=screen.locator('[data-mfw-center-direct]:visible')
  if direct.count():
   assert direct.count()==1
   fit=direct.evaluate("""e=>{const r=e.getBoundingClientRect(),nav=e.querySelector(':scope > .r251032-page-nav'),body=e.parentElement.querySelector(':scope > .r251032-pages-body'),b=body.getBoundingClientRect(),p=e.parentElement.getBoundingClientRect(),items=[...nav.children].map(n=>n.matches('button')?n:n.querySelector(':scope > button')).filter(Boolean);return {count:items.length,fit:e.scrollHeight<=e.clientHeight+2&&items.every(n=>{const q=n.getBoundingClientRect();return q.height>=20&&q.left>=r.left-1&&q.right<=r.right+1&&q.top>=r.top-1&&q.bottom<=r.bottom+1;}),separate:r.right<=b.left+1,share:b.width*b.height/Math.max(1,p.width*p.height)};}""")
   assert fit['count']>=2 and fit['fit'] and fit['separate'] and fit['share']>=.70,('Compact center rail',key,fit)
   assert direct.locator('[data-mfw128-shortcut]:visible,[data-r251032-toggle]:visible').count()==0
   info['compactCenter']=fit
 info['workspaceShare']=screen.evaluate("""e=>{const s=e.getBoundingClientRect(),r=e.closest('.r251032-shell').getBoundingClientRect();return Math.round(1000*s.width*s.height/Math.max(1,r.width*r.height))/1000}""")
 if key=='messages' and screen.locator('.mfw-cx2-inbox').count():
  assert screen.locator(':scope > .r24112-strip').count()==0,'Inbox has a redundant bottom command band'
  tools=screen.locator('.mfw-cx2-inbox-tools')
  assert tools.count()==1
  assert tools.locator('[data-mfw-cx2-inbox-filter]').count()==3
  rail=tools.get_attribute('data-mfw-inbox-rail') is not None
  for button in tools.locator('button:visible').all():
   assert button.bounding_box()['height']>=(24 if rail else 43.9),'Inbox command below touch minimum'
  if rail:
   fit=tools.evaluate("""e=>{const r=e.getBoundingClientRect(),l=e.parentElement.querySelector('.r24114-message-list').getBoundingClientRect(),a=[...e.querySelectorAll('button')].filter(n=>n.getClientRects().length&&!n.closest('dialog'));return {fit:e.scrollHeight<=e.clientHeight+2&&a.every(n=>{const q=n.getBoundingClientRect();return q.height>=24&&q.left>=r.left-1&&q.right<=r.right+1&&q.top>=r.top-1&&q.bottom<=r.bottom+1;}),separate:r.right<=l.left+1,count:a.length};}""")
   assert fit['fit'] and fit['separate'] and fit['count']>=3,('Inbox navigation clips',fit)
   assert screen.locator('[data-mfw-inbox-sort]').count()==3
   info['compactInbox']=fit
 if key=='market':
  info['marketRailShared']=screen.evaluate("""e=>{const r=e.querySelector(':scope > .r251032-section-rail'),b=e.querySelector(':scope > .r251032-market-body');return !!(r&&b&&Math.abs(r.getBoundingClientRect().left-b.getBoundingClientRect().left)<=6)}""")
 if key in ('squad','market'):
  pane=screen.locator('.mfw-adaptive-player-pane:visible')
  if pane.count():
   info['desktopContextShare']=pane.first.evaluate("""e=>Math.round(1000*e.getBoundingClientRect().width/e.parentElement.getBoundingClientRect().width)/1000""")
   assert info['desktopContextShare']<=.30,info
 selectors={'squad':'.r24114-player-table:visible','market':'.r24114-player-table:visible','messages':'.r24114-message-list:visible'}
 if key in selectors:
  ls=screen.locator(selectors[key])
  if ls.count():
   info['list']=ls.first.evaluate("""e=>{const s=e.closest('.r2482-screen').getBoundingClientRect(),r=e.getBoundingClientRect();const rows=[...e.querySelectorAll('.r24114-list-row,[data-r247d-message]')].filter(n=>!n.hidden&&n.getClientRects().length);const left=Math.max(r.left,s.left,0),right=Math.min(r.right,s.right,innerWidth),top=Math.max(r.top,s.top,0),bottom=Math.min(r.bottom,s.bottom,innerHeight);const header=e.querySelector(':scope > .r24114-list-heading')?.getBoundingClientRect(),rowTop=header&&header.top<=top+2?Math.max(top,header.bottom):top;const visible=rows.filter(n=>{const q=n.getBoundingClientRect();return q.top>=rowTop-1&&q.bottom<=bottom+1;});return {width:r.width,height:r.height,areaRatio:Math.round(100*Math.max(0,right-left)*Math.max(0,bottom-top)/(s.height*s.width))/100,rows:rows.length,fullyVisible:visible.length,rowGap:parseFloat(getComputedStyle(e).rowGap)||0,scrollHeight:e.scrollHeight,clientHeight:e.clientHeight,scrollWidth:e.scrollWidth,clientWidth:e.clientWidth};}""")
   assert info['list']['width']>0 and info['list']['height']>0,info
   if key in ('squad','market') and info['list']['rows']:
    assert info['list']['rowGap']<=0.1, 'Player rows have redundant gaps: '+str(info)
    rating=ls.first.locator('[data-field="ovr"] > b:visible').first
    rating.wait_for()
    info['ovrCapsuleRadius']=rating.evaluate('e=>parseFloat(getComputedStyle(e).borderTopLeftRadius)')
    assert info['ovrCapsuleRadius']>=20,info
    assert rating.inner_text().strip().isdigit(), 'OVR text lost'
    triggers=screen.locator('.r251032-filter-trigger:visible,[data-mfw128-shortcut="filters"]:visible')
    for trigger in triggers.all():
     radius=trigger.evaluate('e=>parseFloat(getComputedStyle(e).borderTopLeftRadius)')
     assert radius>=20,'Filter not a capsule: '+str(radius)+'px · '+str(trigger.get_attribute('class'))+' · '+str(trigger.get_attribute('data-mfw128-shortcut'))
    info['filterCapsules']=triggers.count()
    if key=='squad':
     if screen.get_attribute('data-mfw-sqx'):
      assert screen.locator('.r24114-list-toolbar:visible,[data-mfw128-shortcut="filters"]:visible').count()==0
      rail=screen.locator('.mfw-sqx-rail')
      assert rail.evaluate("""e=>{const r=e.getBoundingClientRect();return e.scrollHeight<=e.clientHeight+2&&[...e.querySelectorAll('[data-mfw-sqx-view],[data-mfw-sqx-tool],[data-mfw-sqx-selection]')].every(b=>{const q=b.getBoundingClientRect();return q.height>=24&&q.top>=r.top-1&&q.bottom<=r.bottom+1&&q.right<=r.right+1;});}"""),'Squad navigation clips or scrolls'
      assert screen.locator('[data-mfw-trx-sort-heading="squad"] [data-mfw-trx-sort="age"]').count()==1
     # The sticky header also has data-field="energy", but is not a player.
     energy=ls.first.locator('.r24114-list-row > .r24114-player-line [data-field="energy"]')
     assert energy.count()>0,'Missing player energy cells'
     assert energy.evaluate_all("""es=>es.every(e=>{const b=e.querySelector('b'),i=e.querySelector('.r24130-energy-track > i');if(!b||!i)return false;const n=parseFloat(b.textContent),w=parseFloat(i.style.width);return Number.isFinite(n)&&n>=0&&n<=100&&n===w;})"""),'Player energy label and bar disagree'
   if key in ('squad','market') and 'desktopContextShare' in info:
    # Useful area is the union of the visible list and selected player's
    # actual detail pane, clipped to both workspace and viewport.
    useful=ls.first.evaluate("""e=>{const s=e.closest('.r2482-screen').getBoundingClientRect(),a=e.getBoundingClientRect(),b=e.parentElement.querySelector(':scope > .mfw-adaptive-player-pane').getBoundingClientRect();const clip=r=>({l:Math.max(r.left,s.left,0),t:Math.max(r.top,s.top,0),r:Math.min(r.right,s.right,innerWidth),b:Math.min(r.bottom,s.bottom,innerHeight)}),area=r=>Math.max(0,r.r-r.l)*Math.max(0,r.b-r.t),u=clip(a),v=clip(b),overlap=area({l:Math.max(u.l,v.l),t:Math.max(u.t,v.t),r:Math.min(u.r,v.r),b:Math.min(u.b,v.b)}),d=s.width*s.height;return {ratio:Math.round(1000*(area(u)+area(v)-overlap)/d)/1000,paneRatio:Math.round(1000*area(v)/d)/1000,overlap};}""")
    info['desktopUsefulShare']=useful['ratio']
    info['desktopPaneAreaShare']=useful['paneRatio']
    assert useful['overlap']<=2 and useful['ratio']>=.70,info
    assert info['list']['areaRatio']>= (.65 if key=='market' else .68),info
    if key=='market':
     rail=screen.locator(':scope > .r251032-market-rail')
     launch=rail.locator(':scope > .mfw128-shortcut')
     if screen.get_attribute('data-mfw-trx'):
      primary=rail.locator('[data-mfw-trx-primary]:visible')
      assert primary.count()==3
      assert primary.locator('xpath=self::button[@aria-pressed="true"]').count()==1
      assert all(b.bounding_box()['height']>=20 for b in primary.all())
      assert rail.evaluate("""e=>{const r=e.getBoundingClientRect();return e.scrollHeight<=e.clientHeight+2&&[...e.querySelectorAll('.mfw-trx-primary>button,.mfw-trx-context')].filter(b=>b.getClientRects().length).every(b=>{const q=b.getBoundingClientRect();return q.height>=20&&q.top>=r.top-1&&q.bottom<=r.bottom+1&&q.right<=r.right+1;});}"""),'Transfer rail scrolls or clips'
      assert screen.locator('[data-mfw128-shortcut="filters"]:visible,.r251032-filter-trigger:visible').count()==0
      assert screen.locator('.r251032-market-body>.r24112-market-head:visible').count()==0
      assert rail.locator('.r251032-market-nav [data-r24-view]').count()==10
      assert rail.locator('.r251032-market-nav [data-r24-view]:visible').count()==0
      assert screen.evaluate("""e=>{const r=e.querySelector(':scope > .r251032-market-rail').getBoundingClientRect(),t=e.querySelector('.r24114-player-table').getBoundingClientRect();return r.right<=t.left+1;}"""),'Transfer destinations overlap list'
      assert launch.is_visible() and launch.bounding_box()['height']>=24
     else:
      assert info['marketRailShared'] and launch.is_visible(),info
      assert launch.bounding_box()['height']>=43.9
      assert launch.locator('.mfw-desktop-market-current').is_visible()
      assert rail.locator('.r251032-market-nav [data-r24-view]').count()==9
      assert launch.get_attribute('data-mfw-desktop-market-current')==rail.locator('.r251032-market-nav [aria-pressed="true"]').get_attribute('data-r24-view')
      assert screen.evaluate("""e=>{const r=e.querySelector(':scope > .r251032-market-rail > .mfw128-shortcut').getBoundingClientRect(),t=e.querySelector('.r24114-player-table').getBoundingClientRect();return r.bottom<=t.top+1;}"""),'Market launcher overlaps player rows'
 return info
def desktop_secondary(p,method):
 # Read-only actual routes; detailed mobile journeys already execute the same
 # features. The observer records sizing and clipping without manufacturing
 # a PASS from mere DOM presence.
 routes=[]
 def visit(label):
  capture_responsive(p,'desktop:'+label)
  dialogs=p.locator('dialog.r24112-dialog[open]:not(:has(dialog[open]))')
  if dialogs.count()==1:
   key=dialogs.get_attribute('data-r24112-key') or ''
   if key.split(':',1)[0] in ('squad','market','finance','table','club','messages'):
    uds_style_metrics(p,dialogs)
  routes.append(label)
 def close_leaf():
  top=p.locator('dialog.r24112-dialog[open]:not(:has(dialog[open]))')
  assert top.count()==1
  key=top.get_attribute('data-r24112-key')
  d=p.locator('dialog.r24112-dialog[data-r24112-key='+json.dumps(key)+']')
  getattr(d.locator(':scope > header > button'),method)()
  d.wait_for(state='hidden')
 navigate(p,'match',method)
 getattr(p.locator('[data-mfw126-command="prepare"]:visible'),method)()
 d=p.locator('dialog[data-r24112-key="match:more"][open]');d.wait_for()
 for key in ('match:section:r24-formation','match:section:ax02-plan','match:section:ax02-opponent'):
  section(p,d.locator('[data-r251032-page-button="'+key+'"]'),method)
  visit(key)
 # The optional recruitment action is at the end of the opponent page.
 # A real click must reach Market without forcing a hidden control.
 market=d.locator('[data-r251032-page="match:section:ax02-opponent"] .r23-market-link [data-r23-tab="market"]:visible')
 if market.count():
  getattr(market.first,method)()
  p.locator('[data-r2482-screen="market"]').wait_for()
  d.wait_for(state='hidden')
  visit('opponent-market-action')
 else:
  close_cpx_details(p,method)
 navigate(p,'squad',method)
 getattr(p.locator('[data-ax03-open]:visible'),method)()
 visit('squad-analysis');close_cpx_details(p,method)
 source=p.locator('dialog[data-r24112-key="squad:team-actions"]').locator('xpath=preceding-sibling::button[1]')
 section(p,source,method)
 host=p.locator('[data-r251032-pages="sections:squad:team-actions"]')
 host.wait_for()
 for key in host.locator('[data-r251032-page-button]').evaluate_all("es=>es.map(e=>e.dataset.r251032PageButton)"):
  section(p,host.locator('[data-r251032-page-button="'+key+'"]'),method);visit('team:'+key)
 close_cpx_details(p,method)
 navigate(p,'finance',method)
 detail=p.locator('[data-mfw-finance-detail]:visible')
 if detail.count():
  getattr(detail,method)();visit('finance-detail');close_cpx_details(p,method)
 navigate(p,'club',method)
 campus_source=p.locator('[data-r246-club] > .r24112-open')
 section(p,campus_source,method)
 campus=p.locator('dialog.r24112-dialog[open]:has(> .r24112-dialog-content > .r24120-campus-layout)')
 campus.wait_for()
 visit('campus')
 for key in ('stadium','academy','training','medical'):
  getattr(campus.locator('.mfw-campus-marker[data-facility="'+key+'"]'),method)()
  child=p.locator('dialog[data-r24112-key="club:facility:'+key+'"][open]');child.wait_for()
  visit('facility:'+key);close_leaf()
 for key in ('projects','staff'):
  source=campus.locator('[data-campus-action="'+key+'"]')
  if source.count():
   getattr(source,method)();p.locator('dialog[data-r24112-key="club:r259:'+key+'"][open]').wait_for();visit('campus:'+key);close_leaf()
 close_cpx_details(p,method)
 host=p.locator('[data-r251032-pages="club:workspace"]')
 section(p,host.locator('[data-r251032-page-button="club:section:r252-academy"]'),method)
 academy=p.locator('#r252-academy:visible');academy.wait_for()
 for key in ('roster','league','history'):
  getattr(academy.locator('[data-r251032-page-button="'+key+'"]'),method)();visit('academy:'+key)
 getattr(academy.locator('[data-mfw-rule3-club-back]'),method)()
 section(p,host.locator('[data-r251032-page-button="club:section:r246-sponsors"]'),method);visit('sponsors')
 navigate(p,'table',method)
 getattr(p.locator('.mfw-cc1-primary [data-mfw129-value="competitions"]'),method)()
 getattr(p.locator('[data-mfw129-choose]'),method)();visit('competition-chooser');close_cpx_details(p,method)
 navigate(p,'messages',method)
 news=p.locator('#mfw-immersion-news > button.r24112-open:visible')
 if news.count():
  getattr(news,method)();visit('news');close_cpx_details(p,method)
 return routes


def home_route_audit(p,method,case):
 # Begin every journey at the real Home card. No gameplay or write actions.
 expected={'match':'match','league':'table','squad':'squad','finance':'finance','market':'market','inbox':'messages','campus':'club','academy':'club','staff':'squad'}
 start=raw(p);observed=[];case['routes']=observed
 def record(label):
  screen=p.locator('.r2482-screen:visible');screen.wait_for()
  key=screen.get_attribute('data-r2482-screen')
  h.in_view(h.geometry(screen),'Home route '+label)
  assert screen.inner_text().strip(),('Empty route',label)
  assert p.evaluate('()=>document.scrollingElement.scrollWidth<=innerWidth+2'),('Page overflow',label)
  if key!='match':
   assert screen.get_attribute('data-mfw-route-cx')==key,('Missing shared route design',label)
  dialogs=p.locator('dialog.r24112-dialog[open]:not(:has(dialog[open]))')
  scope=dialogs if dialogs.count()==1 else screen
  if dialogs.count()==1:
   h.in_view(h.geometry(dialogs),'Home route modal '+label)
   if key!='match':
    assert dialogs.get_attribute('data-mfw-route-cx')==key,('Unstyled child route',label)
    metrics=dialogs.evaluate("""d=>{const c=getComputedStyle(d),h=d.querySelector(':scope > header'),s=getComputedStyle(h);return {radius:c.borderTopLeftRadius,expected:c.getPropertyValue('--mfw-uds-dialog-radius').trim(),header:s.borderTopLeftRadius,panel:c.getPropertyValue('--mfw-uds-panel-radius').trim()};}""")
    assert metrics['radius']==metrics['expected'] and metrics['header']==metrics['panel'],(label,metrics)
   assert dialogs.inner_text().strip(),('Empty child route',label)
  capture_responsive(p,'home-route:'+label)
  image='home-route-'+case['kind']+'-'+re.sub(r'[^a-zA-Z0-9_-]+','-',label)+'.png'
  p.screenshot(path=str(out.parent/image),animations='disabled')
  entry={'route':label,'screen':key,'detail':dialogs.get_attribute('data-r24112-key') if dialogs.count()==1 else None,'screenshot':image}
  if key=='table' and not dialogs.count():entry['competitionNav']=competition_nav_metrics(p)
  if key!='match' and dialogs.count()==1:
   entry['detailNavLabels']=navigation_text_metrics(dialogs.locator('[data-mfw-route-detail-layout] > .r251032-section-rail :is(.r251032-nav-label,.r24112-nav-label):visible'),'Home detail '+label)
  observed.append(entry)
  assert raw(p)==start,('Read-only Home journey wrote career',label)
 def click(locator,label):
  assert locator.count()==1,('Ambiguous or missing route',label,locator.count())
  getattr(locator,method)()
  record(label)
 def detail_tabs(dialog,label):
  # Only the current dialog's own tablist. Never click mutation commands.
  collapsed=dialog.locator('[data-mfw-route-detail-layout].r251032-collapsed > .r251032-section-rail > [data-r251032-toggle]:visible')
  if collapsed.count():click(collapsed,label+':expand-menu')
  keys=dialog.evaluate("d=>[...d.querySelectorAll('[data-r251032-page-button]')].filter(e=>e.closest('dialog')===d&&e.getClientRects().length&&!e.closest('[hidden]')).map(e=>e.dataset.r251032PageButton)")
  assert len(keys)==len(set(keys)),('Duplicate detail navigation',label,keys)
  for key in keys:
   button=dialog.locator('[data-r251032-page-button='+json.dumps(key)+']:visible')
   click(button,label+':'+key)
 def close():close_cpx_details(p,method)
 for card,target in expected.items():
  close()
  navigate(p,'home',method)
  tile=p.locator('[data-mfw-home-tile='+json.dumps(card)+']:visible')
  click(tile,card)
  screen=p.locator('[data-r2482-screen='+json.dumps(target)+']:visible');screen.wait_for()
  if card=='league':
   assert screen.locator('.mfw129-table-wrap:visible').count()==1,'Standing must land on current league table'
   for view in ('matches','qual','more'):
    click(screen.locator('.mfw129-views [data-mfw129-value='+json.dumps(view)+']'),card+':'+view)
   for view in ('overview','stats','history','rules'):
    click(screen.locator('.mfw129-more [data-mfw129-value='+json.dumps(view)+']'),card+':more:'+view)
   click(screen.locator('.mfw129-views [data-mfw129-value="table"]'),card+':table')
   click(screen.locator('[data-mfw129-choose]'),card+':competition-chooser');close()
   # Exercise the left menu from the reported screenshot, not only toolbar tabs.
   for primary in ('season','calendar','competitions'):
    click(screen.locator('.mfw-cc1-primary [data-mfw129-action="section"][data-mfw129-value='+json.dumps(primary)+']:visible'),card+':section:'+primary)
    if primary=='calendar':
     for view in ('calendar','timeline','deadlines'):
      click(screen.locator('.mfw-cc1-navigation .mfw129-secondary [data-mfw129-value='+json.dumps(view)+']:visible'),card+':calendar:'+view)
    elif primary=='competitions':
     for level in ('national','continental','world'):
      click(screen.locator('.mfw-cc1-navigation .mfw129-levels [data-mfw129-value='+json.dumps(level)+']:visible'),card+':level:'+level)
   # WLIVE-11: real click/tap through the existing competition chooser, not engine mutation.
   click(screen.locator('.mfw-cc1-navigation .mfw129-levels [data-mfw129-value="national"]:visible'),card+':wlive-national')
   getattr(screen.locator('[data-mfw129-choose]'),method)()
   chooser=p.locator('dialog.mfw129-dialog[open]');chooser.wait_for()
   getattr(chooser.locator('[data-mfw129-action="kind"][data-mfw129-value="youth"]'),method)()
   getattr(p.locator('dialog.mfw129-dialog[open] [data-mfw129-action="apply"]'),method)()
   click(screen.locator('.mfw129-views [data-mfw129-value="qual"]'),card+':wlive-youth-qualification')
   assert screen.locator('[data-mfw129-content]').inner_text().strip(),'Empty U20 qualification'
   getattr(screen.locator('[data-mfw129-choose]'),method)()
   chooser=p.locator('dialog.mfw129-dialog[open]');chooser.wait_for()
   getattr(chooser.locator('[data-mfw129-action="kind"][data-mfw129-value="national"]'),method)()
   getattr(p.locator('dialog.mfw129-dialog[open] [data-mfw129-action="apply"]'),method)()
   link=screen.locator('.mfw-cc3-tie [data-ax11-club]:visible').first
   link.wait_for(state='visible')
   club_id=link.get_attribute('data-ax11-club')
   getattr(link,method)()
   profile=screen.locator('[data-ax11-profile]:visible');profile.wait_for()
   assert profile.get_attribute('data-ax11-profile')==club_id
   assert not screen.locator('.mfw-cc3-bracket-scroll').is_visible(),'Bracket remained visible over club profile'
   trophies=profile.locator('[data-wlive-trophy-total]')
   assert trophies.count()==1,'Senior profile is missing trophy record'
   getattr(trophies.locator(':scope > summary'),method)()
   assert trophies.evaluate('e=>e.open'),'Trophy record did not open'
   record(card+':wlive-bracket-club')
   getattr(profile.locator('[data-ax11-back]'),method)()
   assert screen.locator('.mfw-cc3-bracket-scroll').is_visible()
   assert link.evaluate('e=>document.activeElement===e'),'Profile back did not restore the bracket club'
   assert raw(p)==start,'Competition profile navigation changed career'
  elif card=='finance':
   for page in ('1','0'):
    click(screen.locator('[data-r251032-pages="finance:main"] [data-r251032-page-button='+json.dumps(page)+']:visible'),card+':'+page)
   click(screen.locator('[data-mfw-finance-detail]:visible'),card+':details')
   dialog=p.locator('dialog[data-r24112-key="finance:detail"][open]');dialog.wait_for()
   detail_tabs(dialog,card+':details');close()
  elif card=='squad':
   for tool in ('analysis','team'):
    click(screen.locator('[data-mfw-sqx-tool='+json.dumps(tool)+']:visible'),card+':'+tool)
    dialog=p.locator('dialog.r24112-dialog[open]:not(:has(dialog[open]))');dialog.wait_for()
    detail_tabs(dialog,card+':'+tool);close()
   row=screen.locator('.r24114-player-line:visible').first
   if row.count():
    getattr(row,method)()
    pane=screen.locator('.mfw-adaptive-player-pane button.mfw-adaptive-open:visible')
    if pane.count()==1:getattr(pane,method)()
    dialog=p.locator('dialog.r24114-profile-dialog[open]');dialog.wait_for()
    record(card+':player');detail_tabs(dialog,card+':player');close()
  elif card=='market':
   for view in ('all','club','free','negotiations','sell','loans','history','scouting','watch','reports'):
    source=screen.locator('.r251032-market-nav [data-r24-view='+json.dumps(view)+']')
    section(p,source,method);record(card+':'+view)
  elif card=='inbox':
   for mode in ('unread','read','all'):
    click(screen.locator('[data-mfw-cx2-inbox-filter='+json.dumps(mode)+']:visible'),card+':'+mode)
   for key in ('messages:info',):
    dialog=screen.locator('dialog[data-r24112-key='+json.dumps(key)+']')
    source=dialog.locator('xpath=preceding-sibling::button[1]')
    if source.count()==1 and source.is_visible():click(source,card+':'+key);close()
   news=screen.locator('#mfw-immersion-news > button.r24112-open:visible')
   if news.count()==1:click(news,card+':news');close()
  elif card=='campus':
   # A Home recommendation can legitimately open a nested facility first.
   campus=p.locator('dialog.r24112-dialog[open]:has(> .r24112-dialog-content > .r24120-campus-layout)')
   campus.wait_for()
   child=p.locator('dialog.r24112-dialog[open]:not(:has(dialog[open]))')
   if child.get_attribute('data-r24112-key')!=campus.get_attribute('data-r24112-key'):
    getattr(child.locator(':scope > header > button'),method)()
   record(card+':overview')
   facilities=('stadium','academy','training','medical')
   assert set(campus.locator('.mfw-campus-marker:visible').evaluate_all('es=>es.map(e=>e.dataset.facility)'))==set(facilities),'Expected all four campus facilities'
   for facility in facilities:
    marker=campus.locator('.mfw-campus-marker[data-facility='+json.dumps(facility)+']:visible')
    click(marker,card+':'+facility)
    child=p.locator('dialog.r24112-dialog[open]:not(:has(dialog[open]))')
    detail_tabs(child,card+':'+facility)
    getattr(child.locator(':scope > header > button'),method)()
   for key in ('projects','staff'):
    button=campus.locator('[data-campus-action='+json.dumps(key)+']:visible')
    click(button,card+':'+key)
    child=p.locator('dialog.r24112-dialog[open]:not(:has(dialog[open]))')
    detail_tabs(child,card+':'+key)
    getattr(child.locator(':scope > header > button'),method)()
   close()
  elif card=='academy':
   academy=screen.locator('#r252-academy:visible');academy.wait_for()
   for page in ('roster','league','history'):
    click(academy.locator('[data-r251032-page-button='+json.dumps(page)+']:visible'),card+':'+page)
  elif card=='staff':
   assert p.locator('[data-ax12-mode]:visible').count()==1,'Staff card must expose delegation'
   dialog=p.locator('dialog.r24112-dialog[open]:not(:has(dialog[open]))')
   if dialog.count()==1:detail_tabs(dialog,card+':tools')
   close()
  case['routes']=observed
 navigate(p,'home',method)
 assert {r['route'] for r in observed if r['route'] in expected}==set(expected)
 case['routes']=observed

def setting(p,select,value,method):
 navigate(p,'settings',method)
 menu=p.locator('dialog[data-mfw-cx4-settings][open]');menu.wait_for()
 assert menu.locator('[data-mfw-cx4-settings-row]').count()==3
 getattr(menu.locator(f'[data-mfw-cx4-settings-row="{select}"]'),method)()
 picker=p.locator(f'dialog[data-r251041-select="{select}"][open]');picker.wait_for()
 getattr(picker.locator(f'[data-r251032-value="{value}"]'),method)()
 picker.wait_for(state='hidden')
 assert p.locator('#'+select).input_value()==value
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(headless=True,executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])

  # Independent Home journeys are not skipped when the broad matrix encounters
  # an unrelated failure. Use a fresh fixture and both actual input methods.
  report['homeRouteAudit']=[]
  for kind,w,he,lang in [('mobile',812,369,'ro'),('desktop',1366,768,'en')]:
   method='tap' if kind=='mobile' else 'click'
   case={'kind':kind,'viewport':[w,he],'language':lang,'routes':[]};report['homeRouteAudit'].append(case)
   ctx=browser.new_context(viewport={'width':w,'height':he},has_touch=kind=='mobile',is_mobile=kind=='mobile',service_workers='block',reduced_motion='reduce')
   ctx.route('**/*',lambda route:route.abort())
   p=None
   try:
    p=h.boot(ctx,root,report['errors'],{'mf.global.language.v1':lang,'mf.interface.theme.v1':'compact','mf.interface.sidebar.v1':'expanded','mf.interface.section-sidebar.v1':'expanded'})
    attach_responsive_audit(p,root,report)
    p.evaluate("""keys=>{const C=MFR23Career;let s=C.createCurrent({country:'ROU',manager:'QA Manager',name:'QA Route Club',seed:42,color:'#15803d'});while(!C.fixture(s))s=C.commandCurrent(C.commandCurrent(s,{type:'bye'}),{type:'next'});localStorage.setItem(keys[0],C.pack(s));window.dispatchEvent(new StorageEvent('storage',{key:null}));}""",h.SLOT_KEYS)
    getattr(p.locator('#r23-entry [data-r23-slot="1"]'),method)()
    home_route_audit(p,method,case);case['status']='PASS'
   except Exception as e:
    case['status']='FAIL';case['failure']=normalize_art(str(e))[:4000]
    print('HOME ROUTE FAIL',kind,case['failure'],flush=True)
    if p:
     try:p.screenshot(path=str(out.parent/f'FAIL-home-route-{kind}.png'))
     except Exception:pass
   finally:ctx.close();save()
  mobile=[(732,292),(800,360),(812,369),(844,390)]
  desktop=[(1366,768),(1920,1080)]
  for i,theme in enumerate(h.THEMES):
   for kind,sizes in [('mobile',mobile),('desktop',desktop)]:
    w,he=sizes[i%len(sizes)];lang='ro' if (i+(kind=='desktop'))%2==0 else 'en'
    method='tap' if kind=='mobile' else 'click'
    case={'theme':theme,'language':lang,'viewport':[w,he],'kind':kind,'screens':[]};report['profiles'].append(case)
    ctx=browser.new_context(viewport={'width':w,'height':he},has_touch=kind=='mobile',is_mobile=kind=='mobile',service_workers='block',reduced_motion='reduce')
    ctx.route('**/*',lambda route:route.abort())
    p=None
    try:
     p=h.boot(ctx,root,report['errors'],{'mf.global.language.v1':lang,'mf.interface.theme.v1':theme,'mf.interface.sidebar.v1':'expanded','mf.interface.section-sidebar.v1':'expanded'})
     attach_responsive_audit(p,root,report)
     case['firstEntry']=entry_metrics(p,'first')
     if i in (0,7):p.screenshot(path=str(out.parent/f'{theme}-{kind}-{lang}-first-entry.png'))
     p.evaluate("""keys=>{const C=MFR23Career,make=()=>C.createCurrent({country:'ROU',manager:'QA Manager',name:'Long Name Athletic Football Club',seed:42,color:'#15803d'});let s=make();while(!C.fixture(s))s=C.commandCurrent(C.commandCurrent(s,{type:'bye'}),{type:'next'});localStorage.setItem(keys[0],C.pack(s));localStorage.setItem(keys[1],C.pack(make()));window.dispatchEvent(new StorageEvent('storage',{key:null}));}""",h.SLOT_KEYS)
     before=raw(p)
     case['returnEntry']=entry_metrics(p,'returning')
     if i in (0,7):p.screenshot(path=str(out.parent/f'{theme}-{kind}-{lang}-return-entry.png'))
     assert p.evaluate('()=>MFInterface.get()')==theme
     assert p.evaluate('()=>MFI18n.getLanguage()')==lang
     getattr(p.locator('#r23-entry [data-r23-slot="1"]'),method)()
     for key in ['home','match','squad','market','finance','table','club','messages']:
      started=time.perf_counter()
      navigate(p,key,method)
      p.locator(f'[data-r2482-screen="{key}"]').wait_for(state='visible')
      elapsed=round((time.perf_counter()-started)*1000,1)
      metrics=screen_metrics(p,key);metrics['navigationMs']=elapsed
      capture_responsive(p,'main:'+key)
      metrics['listTarget70']=metrics.get('list',{}).get('areaRatio',0)>=.70 if kind=='mobile' and 'list' in metrics else None
      case['screens'].append(metrics)
      if key=='match':
       home_result=next(m for m in case['screens'] if m['screen']=='home')
       assert home_result['venue']==metrics['venue'] and metrics['venue'],('Home and Match must show same actual fixture venue',home_result['venue'],metrics['venue'])
      if 'list' in metrics:
       print('RESPONSIVE',theme,kind,lang,f'{w}x{he}',key,'listAreaPct',round(100*metrics['list']['areaRatio'],1),'fullyVisible',metrics['list']['fullyVisible'],'workspacePct',round(100*metrics['workspaceShare'],1),flush=True)
      assert raw(p)==before,'Career bytes changed by navigation '+key
      if key=='home':
       squad_tile=p.locator('[data-mfw-home-tile="squad"][data-cpx-squad-role]')
       assert squad_tile.count()==1,'Missing current-XI diagnostic'
       role=squad_tile.get_attribute('data-cpx-squad-role')
       assert role in ('GK','DEF','MID','FWD')
       assert squad_tile.locator('[data-cpx-squad-insight]').is_visible()
       getattr(squad_tile,method)()
       p.locator('[data-r2482-screen="squad"]').wait_for(state='visible')
       assert p.locator('[data-r24104-squad-filter]').input_value()==role
       assert raw(p)==before,'Squad diagnostic changed career'
       case['cpx02Role']=role
       if i==0:
        # The same real ROU fixture exposes current recruitment choices.
        analysis=p.locator('[data-ax03-open]:visible')
        analysis.wait_for()
        getattr(analysis,method)()
        overview=p.locator('dialog[data-r24112-key="squad:overview"][open]')
        overview.wait_for()
        assert overview.get_attribute('class') and 'mfw-cpx-squad-analysis' in overview.get_attribute('class').split()
        assert overview.locator(':scope > .r24112-dialog-content > .r251032-section-rail').count()==0
        alternatives=overview.locator(':scope > .r24112-dialog-content > [data-cpx-recruitment]:visible')
        alternatives.wait_for()
        assert alternatives.evaluate("e=>e.parentElement.firstElementChild===e&&!e.open"),'Recommendation not first or unexpectedly open'
        summary=alternatives.locator(':scope > summary')
        assert summary.bounding_box()['height']>=43.9
        assert summary.evaluate("e=>{const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !!h&&e.contains(h)}"),'Recommendation summary is occluded'
        getattr(summary,method)()
        assert alternatives.evaluate('e=>e.open'),'Recommendation did not expand'
        candidates=alternatives.locator('[data-cpx-candidate]')
        assert candidates.count()<=3
        assert candidates.count()==len(set(candidates.evaluate_all("es=>es.map(e=>e.dataset.cpxCandidate)")))
        links=alternatives.locator('[data-r24121-context]')
        if links.count():
         candidate=links.first
         assert candidate.is_visible()
         assert candidate.bounding_box()['height']>=43.9
         dest=candidate.get_attribute('data-r24121-context')
         player=candidate.get_attribute('data-r24121-id')
         getattr(candidate,method)()
         if dest=='academy-player':
          p.locator('[data-r2482-screen="club"]').wait_for()
          p.locator('[data-r252-player="'+player+'"] summary:visible').wait_for()
         elif dest=='offer':
          p.locator('[data-r2482-screen="market"]').wait_for()
          p.locator('dialog[data-r24112-key$=":offer:player:'+player+'"][open]').wait_for()
         else:
          assert dest=='player'
          p.locator('dialog[data-r24112-key="squad:player:'+player+'"][open]').wait_for()
         case['cpx03Route']=dest
        else:
         case['cpx03Route']='no eligible alternative'
        close_cpx_details(p,method)
        assert raw(p)==before,'Recruitment review changed career'
        if case.get('cpx03Route') not in (None,'no eligible alternative'):
         back=p.locator('[data-r23-act="native-back"]:visible')
         getattr(back,method)()
         p.locator('[data-r2482-screen="squad"]').wait_for()
         assert p.locator('[data-r24104-squad-filter]').input_value()==role
         restored=p.locator('dialog[data-r24112-key="squad:overview"][open] [data-cpx-recruitment][open]')
         restored.wait_for()
         assert restored.evaluate("(e,v)=>{const a=document.activeElement;return !!a&&e.contains(a)&&a.dataset.r24121Context===v[0]&&a.dataset.r24121Id===v[1]}",[dest,player]),'Back did not restore the actual caller focus'
         close_cpx_details(p,method)
         assert raw(p)==before,'Back changed career bytes'
         case['cpxBackRestoredSquad']=True
        else:
         navigate(p,'squad',method)
       # Restore the original all-player measurement state using the existing filter.
       p.locator('[data-r24104-squad-filter]').evaluate("""e=>{e.value='all';e.dispatchEvent(new Event('change',{bubbles:true}));}""")
       navigate(p,'home',method)
       advice=p.locator('[data-mfw-home-tile][data-cpx-advice]')
       assert advice.count()<=1,'More than one growth recommendation'
       assert p.locator('[data-mfw-home-tile]').count()==9,'Home destinations changed'
       # LOG-03: Home shows the season goal. Cumulative wins moved to Honours.
       assert not p.locator('[data-cpx-progress-wins]').count()
       assert p.locator('[data-mfw-home-tile=league] .mfw-home-note:visible').count()
       if advice.count():
        tile=advice.get_attribute('data-mfw-home-tile')
        assert tile in ('finance','campus'),tile
        assert advice.locator('[data-cpx-note]').count()==1
        assert advice.locator('[data-cpx-note]').is_visible()
        route=advice.get_attribute('data-r24121-id') or ''
        if tile=='campus' and i==0:
         # Reproduce the actual remembered full-width Academy state before
         # taking the Home recommendation. No hidden control or JS navigation.
         navigate(p,'club',method)
         club=p.locator('[data-r251032-pages="club:workspace"]')
         academy_button=club.locator(':scope > .r251032-section-rail [data-r251032-page-button="club:section:r252-academy"]')
         if academy_button.get_attribute('aria-selected')!='true':
          section(p,academy_button,method)
         assert club.evaluate("e=>e.classList.contains('mfw-rule3-academy-active')")
         assert not club.locator(':scope > .r251032-section-rail').is_visible()
         navigate(p,'home',method)
         advice=p.locator('[data-mfw-home-tile][data-cpx-advice]')
         assert advice.get_attribute('data-r24121-id')==route
         assert raw(p)==before
         case['cpxCampusAfterAcademy']=True
        getattr(advice,method)()
        p.locator('[data-r2482-screen="'+('finance' if tile=='finance' else 'club')+'"]').wait_for(state='visible')
        if tile=='campus':
         assert route.startswith(('facility:','project:')),route
         if route.startswith('facility:'):
          facility=p.locator('dialog[data-r24112-key="club:'+route+'"][open]')
          facility.wait_for()
          assert not p.locator('[data-r251032-pages="club:workspace"]').evaluate("e=>e.classList.contains('mfw-rule3-academy-active')")
          assert facility.locator(':scope > header > button').is_visible()
          assert p.locator('dialog[open]:has(.mfw-campus-actions)').count()>=1
         else:
          p.locator('dialog[data-r24112-key="club:r259:projects"][open] [data-r259-project="'+route.split(':',1)[1]+'"]:visible').wait_for()
         close_cpx_details(p,method)
        getattr(p.locator('[data-r23-act="native-back"]:visible'),method)()
        p.locator('[data-r2482-screen="home"]').wait_for()
        assert raw(p)==before,'Growth recommendation or Back changed career'
        case['cpx01Route']=tile+':'+route
      if key=='club':
       # LOG-03: the disclosure is in Honours, outside the overview.
       story=p.locator('[data-mfw-cx1-option="club:story"]:visible').first
       getattr(story,method)()
       disclosure=p.locator('[data-cpx-progress-tracks] > summary:visible')
       getattr(disclosure,method)()
       tracks=p.locator('[data-cpx-progress-track]:visible')
       assert tracks.count()==3
       assert tracks.evaluate_all("es=>es.every(e=>Number(e.dataset.next)>Number(e.dataset.count))")
       case['cpx05ClubTracks']=tracks.evaluate_all("es=>es.map(e=>[e.dataset.cpxProgressTrack,Number(e.dataset.count),Number(e.dataset.next)])")
       counts=p.evaluate('k=>MFR23Career.overview(MFR23Career.unpack(localStorage.getItem(k))).wins',h.SLOT_KEYS[0])
       assert int(p.locator('[data-cpx-progress-track=wins]').get_attribute('data-count'))==counts
       getattr(disclosure,method)()
       getattr(p.locator('[data-mfw-cx1-option=overview]:visible').first,method)()
      if 'desktopUsefulShare' in metrics:
       print('DESKTOP CONTENT',theme,lang,f'{w}x{he}',key,'listPct',round(100*metrics['list']['areaRatio'],1),'listAndProfilePct',round(100*metrics['desktopUsefulShare'],1),flush=True)
      if kind=='desktop' or (kind=='mobile' and key in ['home','match','squad','market'] and theme in ['classic','compact']):
       p.screenshot(path=str(out.parent/f'{theme}-{kind}-{lang}-{w}x{he}-{key}.png'))
     if kind=='desktop':
      styles={m['screen']:m['desktopNavStyle'] for m in case['screens']}
      ref=styles['match']
      assert ref is not None and len(styles)==8,styles
      assert ref['accent']['shadow']!='none' and ref['face']['shadow']!='none',('Match reference lost its ring or lower accent',ref)
      for section_key,style in styles.items():
       assert style==ref,('Desktop main nav must match unmodified Match reference',section_key,style,ref)
      case['desktopMainNavMatchParity']=True
     if i in (0,1):
      navigate(p,'squad',method)
      if p.locator('[data-mfw-sqx]').count():
       case['sqx01']=check_squad_center(p,method,raw)
       assert raw(p)==before
      # All real Market categories on short touch and desktop layouts.
      navigate(p,'market',method)
      for view in ('all','club','free','negotiations','sell','loans','history','scouting','watch','reports','club'):
       source=p.locator('.r251032-market-nav [data-r24-view="'+view+'"]')
       section(p,source,method)
       assert source.get_attribute('aria-pressed')=='true',view
       capture_responsive(p,'market:'+view)
       assert raw(p)==before,'Market category changed career '+view
      if p.locator('[data-mfw-trx]').count():
       for group in ('buy','sell','activity'):
        primary=p.locator(f'[data-mfw-trx-primary="{group}"]')
        getattr(primary,method)()
        assert primary.get_attribute('aria-pressed')=='true'
        assert p.locator('[data-mfw-trx-primary]:visible').count()==3
        assert raw(p)==before
        if group=='sell':
         expected=p.evaluate("k=>MFR23Career.user(MFR23Career.unpack(localStorage.getItem(k))).players.map(p=>p.id).sort()",h.SLOT_KEYS[0])
         actual=p.locator('[data-mfw-trx-own]').evaluate_all("es=>es.map(e=>e.dataset.mfwTrxOwn).sort()")
         assert actual==expected,(actual,expected)
       getattr(p.locator('[data-mfw-trx-primary="buy"]'),method)()
      case['marketCategoriesResponsive']=True
     if i in (0,1) and kind=='desktop':
      # Open the original full player profile from the desktop context pane.
      roster=p.locator('.r24114-player-table:visible').first
      pane=p.locator('.mfw-adaptive-player-pane:visible')
      row=roster.locator('.r24114-player-line').nth(1)
      row.click()
      name=row.locator('[data-field="name"]').inner_text().strip()
      assert pane.locator('.mfw-adaptive-player-name').inner_text().strip()==name
      assert row.get_attribute('aria-pressed')=='true'
      pane.locator('button.mfw-adaptive-open').click()
      profile=p.locator('dialog.r24114-profile-dialog[open]')
      profile.wait_for()
      assert profile.get_attribute('aria-label')==name
      capture_responsive(p,'desktop:full-player-profile')
      case['desktopProfileFit']=profile.evaluate("""d=>{const l=d.querySelector(':scope > .r24114-profile-layout'),h=d.querySelector(':scope > header');const available=d.clientWidth-parseFloat(getComputedStyle(d).paddingLeft)-parseFloat(getComputedStyle(d).paddingRight);return {available,layout:l?.getBoundingClientRect().width||0,header:h.getBoundingClientRect().width};}""")
      assert case['desktopProfileFit']['layout']>=case['desktopProfileFit']['available']*.95,case['desktopProfileFit']
      profile.locator(':scope > header > button').click()
      profile.wait_for(state='hidden')
      assert raw(p)==before,'Desktop profile wrote a career'
      case['desktopMarketRoutesAndProfile']=True
      if i==0:
       case['desktopSecondaryResponsive']=desktop_secondary(p,method)
       assert raw(p)==before,'Responsive secondary navigation changed career'
      navigate(p,'squad',method)
     if i==0:
      navigate(p,'squad',method)
      roster=p.locator('.r24114-player-table:visible').first
      roster.wait_for()
      scroll=roster.evaluate('e=>{e.scrollTop=e.scrollHeight;e.scrollLeft=e.scrollWidth;return [e.scrollTop,e.scrollLeft]}')
      if kind=='mobile':assert scroll[0]>0,'Short landscape squad must actually scroll'
      navigate(p,'home',method)
      navigate(p,'squad',method)
      restored=roster.evaluate('e=>[e.scrollTop,e.scrollLeft]')
      assert all(abs(a-b)<=2 for a,b in zip(restored,scroll)), 'Squad list position not restored'
      assert raw(p)==before
      case['listScrollRestored']=True
      if kind=='mobile':
       p.set_viewport_size({'width':812,'height':369})
       p.wait_for_function("()=>MFWAdaptive.profile()==='mobile-extended'")
       case['resizedSquad']=screen_metrics(p,'squad')
       p.set_viewport_size({'width':w,'height':he})
       p.wait_for_function("()=>MFWAdaptive.profile()==='mobile-compact'")
       assert raw(p)==before,'Resize changed career bytes'
       assert screen_metrics(p,'squad')['list']['height']>0
       # Exercise a genuinely exposed row after restoring a scrolled list.
       # This must open the original player dialog on touch layouts.
       index=roster.evaluate("""e=>{const t=e.getBoundingClientRect(),h=e.querySelector(':scope > .r24114-list-heading').getBoundingClientRect();return [...e.querySelectorAll('.r24114-player-line')].findIndex(b=>{const r=b.getBoundingClientRect();return r.top>=h.bottom-1&&r.bottom<=t.bottom+1&&r.width>0;});}""")
       assert index>=0,'No fully exposed squad row after resize'
       row=roster.locator('.r24114-player-line').nth(index)
       row.tap()
       profile=p.locator('dialog.r24114-profile-dialog[open]')
       profile.wait_for()
       capture_responsive(p,'resized-squad-player')
       close_cpx_details(p,method)
       assert raw(p)==before
       case['resizeReadOnly']=True
      # Real preference changes while a career is open; verify both languages
      # and theme/currency source values, without modifying career bytes.
      other='en' if lang=='ro' else 'ro'
      setting(p,'mf-language',other,method)
      assert p.evaluate('()=>MFI18n.getLanguage()')==other
      setting(p,'mf-interface-theme','compact',method)
      assert p.evaluate('()=>MFInterface.get()')=='compact'
      setting(p,'mf-currency','GBP',method)
      setting(p,'mf-currency','EUR',method)
      setting(p,'mf-language',lang,method)
      setting(p,'mf-interface-theme',theme,method)
      assert raw(p)==before
      case['actualPreferences']=True
     navigate(p,'close',method)
     assert raw(p)==before
     if i==0:
      getattr(p.locator('#r23-entry [data-r23-manage-slot="1"]'),method)()
      manage=p.locator('[data-r251032-pages="manage"]')
      manage.wait_for()
      assert manage.locator('[data-r251032-page-button]').count()<=3
      section(p,manage.locator('[data-r251032-page-button="overview"]'),method)
      google=manage.locator('[data-mfw-ucx-google]')
      assert google.is_visible()
      assert manage.locator('[data-r251032-page="storage"]').is_hidden()
      getattr(google,method)()
      cloud=p.locator('dialog[data-fr02-google][open]')
      cloud.wait_for()
      getattr(cloud.locator('[data-fr02-google-back]'),method)()
      cloud.wait_for(state='hidden')
      assert raw(p)==before
      section(p,manage.locator('[data-r251032-page-button="storage"]'),method)
      check=manage.locator('[data-ax14-copy-check]:visible')
      check.wait_for()
      getattr(check.locator('[data-ax14-check-button]'),method)()
      check.locator('[data-ax14-checked="true"]').wait_for()
      assert check.locator('[data-ax14-copy="current"]').get_attribute('data-ax14-copy-status')=='valid'
      assert check.locator('[data-ax14-copy="previous"]').get_attribute('data-ax14-copy-status')=='empty'
      assert check.locator('[data-ax14-cloud="manual"]').count()==1
      assert raw(p)==before
      p.screenshot(path=str(out.parent/f'ax14-{kind}-{lang}-integrity.png'))
      case['continuityReadOnly']=True
     case['status']='PASS'
     print('PASS',theme,kind,lang,f'{w}x{he}',flush=True)
    except Exception as e:
     case['status']='FAIL';case['failure']=normalize_art(str(e))[:4000]
     print('FAIL',theme,kind,lang,case['failure'],flush=True)
     if p:
      try:p.screenshot(path=str(out.parent/f'FAIL-{theme}-{kind}.png'))
      except Exception:pass
    finally:
     ctx.close();save()
  browser.close()
 # 70/30 is a transparent measured target, not a fabricated universal PASS.
 # Desktop split views intentionally include a separately measured context pane.
 observed=[{'theme':c['theme'],'viewport':c['viewport'],'language':c['language'],'screen':m['screen'],'areaRatio':m['list']['areaRatio'],'fullyVisible':m['list']['fullyVisible']} for c in report['profiles'] if c['kind']=='mobile' for m in c['screens'] if 'list' in m]
 missed=[m for m in observed if m['areaRatio']<.70]
 report['responsiveSummary']={'metric':'visible list rectangle / workspace rectangle','target':.70,'observations':len(observed),'met':len(observed)-len(missed),'belowTarget':missed,'minimum':min((m['areaRatio'] for m in observed),default=None),'status':'NOT_MEASURED' if not observed else 'BELOW_TARGET' if missed else 'MET'}
 print('RESPONSIVE SUMMARY',json.dumps(report['responsiveSummary'],ensure_ascii=False),flush=True)
 desktop_observed=[{'theme':c['theme'],'viewport':c['viewport'],'language':c['language'],'screen':m['screen'],'listRatio':m['list']['areaRatio'],'usefulRatio':m['desktopUsefulShare']} for c in report['profiles'] if c['kind']=='desktop' for m in c['screens'] if 'desktopUsefulShare' in m]
 report['desktopSummary']={'metric':'visible list + visible player pane / workspace, union area','target':.70,'observations':len(desktop_observed),'met':sum(m['usefulRatio']>=.70 for m in desktop_observed),'listOnlyBelowTarget':[m for m in desktop_observed if m['listRatio']<.70],'observed':desktop_observed}
 print('DESKTOP SUMMARY',json.dumps(report['desktopSummary'],ensure_ascii=False),flush=True)
 print('RESPONSIVE COVERAGE',json.dumps({'observations':len(report.get('responsiveObservations',[])),'routes':sorted(set(o['route'] for o in report.get('responsiveObservations',[]))),'observerErrors':report.get('responsiveObserverErrors',[])},ensure_ascii=False),flush=True)
 assert not report.get('responsiveObserverErrors'),report.get('responsiveObserverErrors')
 assert not report['errors'],report['errors']
 assert len(report['homeRouteAudit'])==2 and all(c['status']=='PASS' for c in report['homeRouteAudit']),[(c['kind'],c.get('failure')) for c in report['homeRouteAudit'] if c['status']!='PASS']
 assert all(c['status']=='PASS' for c in report['profiles']),[(c['theme'],c['kind'],c.get('failure')) for c in report['profiles'] if c['status']!='PASS']
 assert len(observed)==24 and not missed,report['responsiveSummary']
 assert len(desktop_observed)==16 and report['desktopSummary']['met']==16,report['desktopSummary']
 report['status']='PASS'
except Exception as e:
 report['status']='FAIL';report['failure']=str(e);raise
finally:save()
