/* Read-only manual/automated CX inspector. Does not click, navigate, change
   layout, game state, storage, network, or send analytics. Never auto-runs. */
(() => {
  'use strict';
  if (window.MFWCxAudit) return;
  const CONTROL = 'button,a[href],input:not([type="hidden"]),select,textarea,[role="button"],[role="tab"],[role="menuitem"],[role="checkbox"],[role="switch"],[role="option"],[data-mfw-cx-role="action-row"]';
  const tidy = s => String(s ?? '').replace(/\s+/g,' ').trim().slice(0,140);
  const box = el => {const r=el.getBoundingClientRect();return {x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width*10)/10,h:Math.round(r.height*10)/10};};
  function visible(el) {
    if (!el.isConnected || el.closest('[hidden],[aria-hidden="true"],template') || !el.getClientRects().length) return false;
    for (let p=el;p&&p.nodeType===1;p=p.parentElement) {const s=getComputedStyle(p);if(s.visibility==='hidden'||s.visibility==='collapse'||s.display==='none'||s.contentVisibility==='hidden'||Number(s.opacity)===0) return false;}
    const r=el.getBoundingClientRect(); return r.width>0&&r.height>0;
  }
  const label = el => tidy(el.getAttribute('aria-label')|| (el.getAttribute('aria-labelledby')||'').split(/\s+/).map(id=>document.getElementById(id)?.textContent||'').join(' ').trim() || (el.labels ? [...el.labels].map(l=>l.textContent).join(' ') : '') || el.innerText || el.getAttribute('alt') || el.getAttribute('title') || el.querySelector('img[alt]')?.getAttribute('alt'));
  const name = el => tidy(el.getAttribute('data-mfw-cx-id')||el.id||el.getAttribute('data-mfw-cx-role')||el.tagName.toLowerCase());
  function inViewport(el){let r=el.getBoundingClientRect(), l=Math.max(0,r.left),t=Math.max(0,r.top),rr=Math.min(innerWidth,r.right),b=Math.min(innerHeight,r.bottom);for(let p=el.parentElement;p&&p!==document.body;p=p.parentElement){const s=getComputedStyle(p),q=p.getBoundingClientRect();if(/auto|scroll|hidden|clip/.test(s.overflowX)){l=Math.max(l,q.left);rr=Math.min(rr,q.right);}if(/auto|scroll|hidden|clip/.test(s.overflowY)){t=Math.max(t,q.top);b=Math.min(b,q.bottom);}}return rr-l>0&&b-t>0;}
  function capture(meta={}) {
    if (!meta.route || !meta.state) throw new Error('Provide verified route and state, not an inferred route.');
    const views=[...document.querySelectorAll('[data-mfw-cx-view]')].filter(visible);
    const view=views.find(el=>el.getAttribute('data-mfw-cx-view')===meta.route)||null;
    const scope=view||document.body;
    const controls=[...document.querySelectorAll(CONTROL)].filter(visible).filter(el=>!el.parentElement?.closest(CONTROL));
    const items=controls.map(el=>({id:name(el),label:label(el),rect:box(el),inViewport:inViewport(el),disabled:el.matches(':disabled,[aria-disabled="true"]')}));
    const issues=[];
    const add=(code,detail,priority='review')=>issues.push({code,priority,...detail});
    if(!view)add('UNMAPPED_VIEW',{route:meta.route});
    if(document.documentElement.scrollWidth>innerWidth+2||document.body.scrollWidth>innerWidth+2)add('DOCUMENT_OVERFLOW_X',{viewport:innerWidth,documentWidth:Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)},'P0');
    items.filter(x=>!x.disabled).forEach(x=>{if(!x.label)add('UNLABELED_CONTROL',x,'P1');if(x.rect.w<43.5||x.rect.h<43.5)add('SMALL_TARGET',x,'P1');});
    for(const el of scope.querySelectorAll('[data-mfw-cx-role="toolbar"],[data-mfw-cx-role="detail-header"],[data-mfw-cx-role="section-menu"],[data-mfw-cx-role="info"],[data-mfw-cx-role="match-actions"],[data-mfw-cx-role="tabs"],[data-mfw-cx-role="nav-panel"],[data-mfw-cx-role="shell-header"],[data-mfw-cx-role="calendar-cards"],[data-mfw-cx-role="dialog-body"]'))if(visible(el)&&el.scrollWidth>el.clientWidth+2)add('COMPONENT_OVERFLOW_X',{id:name(el),client:el.clientWidth,scroll:el.scrollWidth},'P1');
    const brands=[...document.querySelectorAll('[data-mfw-cx-brand]')].filter(visible).filter(inViewport).map(el=>tidy(el.innerText));
    if(!brands.some(s=>/manager\s+football\s+world/i.test(s)))add('FULL_BRAND_NOT_VISIBLE',{brands},'P1');
    const titles=[...scope.querySelectorAll('h1,h2,[data-mfw-cx-title]')].filter(visible).map(el=>({label:tidy(el.innerText),inViewport:inViewport(el)}));
    if(!titles.some(t=>t.label&&t.inViewport))add('NO_VISIBLE_TITLE',{},'P1');
    const scroll=[...scope.querySelectorAll('[data-mfw-cx-role="scroll"]')].filter(visible).map(el=>({id:name(el),clientHeight:el.clientHeight,scrollHeight:el.scrollHeight,scrollTop:Math.round(el.scrollTop)}));
    // Same visible label can be intentional (e.g. Profile for each player).
    // Report only duplicate Back/Toggle controls for manual semantic review.
    const nav=items.filter(x=>x.inViewport&&/^(back|înapoi|inapoi|←|‹|❮|toggle menu|restrânge meniul|extinde meniul)$/i.test(x.label));
    if(nav.length>1)add('NAV_REVIEW',{controls:nav});
    return {schema:1,meta:{route:String(meta.route),state:String(meta.state),language:String(meta.language||document.documentElement.lang||'unknown'),theme:String(meta.theme||'unknown')},viewport:{width:innerWidth,height:innerHeight},titles,brands,controls:items,scroll,issues,limitations:['Geometry and declared labels only; not a functional, visual, accessibility or usefulness verdict.','Offscreen items may be reachable by scrolling; verify bottom manually.','No route traversal, game actions, storage or network.']};
  }
  window.MFWCxAudit=Object.freeze({capture});
})();
