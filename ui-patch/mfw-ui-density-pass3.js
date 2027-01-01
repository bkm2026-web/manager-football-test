/* MFW UI Density Pass 3 - runtime adapter. No network, storage, navigation or game handlers. */
(() => {
  'use strict';
  if (window.MFWUiDensityPass3) return;
  const root = document.documentElement;
  const explicitOnly = root.hasAttribute('data-mfw-density-explicit');
  const CTRL = 'button:not([type="submit"]), a[href], [role="button"], [role="tab"], [role="menuitem"], [role="option"]';
  const SKIP = '[data-mfw-density-skip], [hidden], [aria-hidden="true"]';
  const SELECTED = '[aria-selected="true"], [aria-pressed="true"], [aria-current]:not([aria-current="false"]), .active, .selected, .is-active, [data-active="true"]';
  const SECTION_WORDS = new Set(['sections','sectiuni','sectiunile','subsections','subsectiuni']);
  const KNOWN = new Set(['overview','prezentare generala','prezentare','club story','istoria clubului','povestea clubului','finances','finante','sponsors','sponsori','cash & due date','cash and due date','numerar si scadenta','disponibil si scadenta','cash & scadenta','transactions','tranzactii','clubs','cluburi','negotiations','negocieri','free agents','jucatori liberi','agenti liberi','sales','vanzari','filters & sort','filtre si sortare','settings','setari','calendar','lot','squad','tactics','tactici','training','antrenament','domestic','national','continental','world','mondial','explore','exploreaza','table','clasament','matches','meciuri','qualification','calificare','more','mai multe','history','istoric','youth','juniori','staff','personal','facilities','facilitati']);
  const GROUPS = '[data-mfw-density-menu], nav, [role="navigation"], [role="menu"], [role="tablist"], [role="listbox"], .tabs, .tabbar, .tab-bar, .subtabs, .sub-tabs, .toolbar .group, .section-menu, .section-nav, .sections-menu, .sections-nav, .subnav, .sub-nav, .submenu, .sub-menu, .context-menu, .expanded-menu, .sidebar-menu, .filter-menu, .drawer-menu';
  let tracked = new Map(), report = {groups:[],tables:0,info:0,unmatchedSections:[]}, observer, raf = 0, enabled = true;
  const norm = s => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().replace(/\s+/g,' ').toLowerCase();
  const visual = el => norm(el.innerText || el.textContent);
  const names = el => [el.getAttribute('aria-label'),el.getAttribute('title'),el.innerText,el.textContent].map(norm).filter(Boolean);
  const match = (el,set) => names(el).some(s=>set.has(s));
  const label = el => (el.getAttribute('aria-label') || el.innerText || el.getAttribute('title') || '').trim().replace(/\s+/g,' ').slice(0,100);
  const shown = el => !!(el.isConnected && !el.closest(SKIP) && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden');
  const blocked = el => !!el.closest('table,[role="grid"],[role="table"],form');
  function controls(el,explicit=false) {
    return [...el.querySelectorAll(CTRL)].filter(c=>shown(c) && (explicit || !blocked(c)) && !c.parentElement?.closest(CTRL));
  }
  function vertical(cs) {
    if(cs.length<2) return false;
    const rs=cs.map(c=>c.getBoundingClientRect());
    const xs=rs.map(r=>r.left), ys=rs.map(r=>r.top);
    return Math.max(...xs)-Math.min(...xs)<Math.max(14,Math.max(...rs.map(r=>r.width))*0.3) && Math.max(...ys)-Math.min(...ys)>16;
  }
  function simple(el,cs) {
    const children=[...el.children].filter(shown);
    return children.length>0 && children.every(ch=>cs.includes(ch) || (ch.matches('li,[role="presentation"],[role="none"]') && cs.filter(c=>ch.contains(c)).length===1));
  }
  function infer(el,cs) {
    const explicit=el.getAttribute('data-mfw-density-menu');
    if(['vertical','tab','rail','grid'].includes(explicit)) return explicit;
    if(el.getAttribute('aria-orientation')==='vertical') return 'vertical';
    if(el.getAttribute('role')==='tablist' || el.matches('.tabs,.tabbar,.tab-bar,.subtabs,.sub-tabs,.toolbar .group')) return 'tab';
    if(cs.filter(c=>!visual(c) || !!c.querySelector('.sr-only,.sr,[class*="visually-hidden"]')).length>=Math.ceil(cs.length/2)) return 'rail';
    if(el.matches('[role="menu"],[role="listbox"],.section-menu,.section-nav,.sections-menu,.sections-nav,.subnav,.sub-nav,.submenu,.sub-menu,.context-menu,.expanded-menu,.sidebar-menu,.filter-menu,.drawer-menu')) return vertical(cs)||el.getAttribute('role')!=='menu'?'vertical':'tab';
    return vertical(cs)?'vertical':'tab';
  }
  function set(next,el,attr,val) {
    if(!next.has(el)) next.set(el,new Map());
    next.get(el).set(attr,String(val));
  }
  function scan() {
    if(!enabled || !document.body) return report;
    const next=new Map(), candidates=new Map(), unmatched=[];
    for(const el of document.querySelectorAll(explicitOnly ? '[data-mfw-density-menu]' : GROUPS)) {
      if(!shown(el)) continue;
      const explicit=el.hasAttribute('data-mfw-density-menu');
      const cs=controls(el,explicit);
      if(cs.length<1) continue;
      const kind=infer(el,cs);
      // Non-simple horizontal navigation may contain important layout/branding.
      // Mark only its controls, not its overall display, if explicitly identified.
      if(kind==='tab'&&!simple(el,cs)&&!explicit&&!el.matches('[role="tablist"],.tabs,.toolbar .group')) continue;
      candidates.set(el,{el,cs,kind,source:explicit?'explicit':'semantic/class',priority:explicit?3:1});
    }
    // Runtime recognition of the actual expanded Sections panel using labels from
    // the supplied screenshots. Do not use screen coordinates or index paths.
    for(const trigger of explicitOnly ? [] : document.querySelectorAll(`${CTRL}, h2, h3, h4`)) {
      if(!shown(trigger)||blocked(trigger)||!match(trigger,SECTION_WORDS)) continue;
      let found=false, el=trigger.parentElement;
      for(let depth=0;el && depth<6;depth++,el=el.parentElement) {
        if(el.matches('body,html,main,article,#app')) break;
        if(el.querySelector('table,[role="table"],[role="grid"],main,article')) continue;
        const cs=controls(el).filter(c=>!match(c,SECTION_WORDS));
        if(cs.length<1 || cs.length>24) continue;
        const known=cs.filter(c=>match(c,KNOWN)).length;
        const box=el.getBoundingClientRect();
        const narrow=box.width<=Math.max(330,innerWidth*.45);
        if(!narrow || !(vertical(cs)||cs.length===1)) continue;
        if(known<1 && (cs.length<2 || !simple(el,controls(el)))) continue;
        const all=controls(el);
        const old=candidates.get(el);
        if(!old||old.priority<3) candidates.set(el,{el,cs:all,kind:'vertical',source:'Sections label',priority:2});
        found=true;break;
      }
      if(!found) unmatched.push(label(trigger)||'Sections');
    }
    // Prefer specific inner groups, then explicit opt-ins. Never mark a control twice.
    const chosen=new Set(), groups=[];
    const ordered=[...candidates.values()].sort((a,b)=>b.priority-a.priority || a.cs.length-b.cs.length);
    for(const g of ordered) {
      const cs=g.cs.filter(c=>!chosen.has(c));
      if(!cs.length) continue;
      set(next,g.el,'data-mfw-dp-group',g.kind);
      if(simple(g.el,g.cs)) set(next,g.el,'data-mfw-dp-simple','true');
      for(const c of cs) {
        chosen.add(c);
        set(next,c,'data-mfw-dp-item',g.kind);
        if(c.matches(SELECTED)||c.parentElement?.matches(SELECTED)) set(next,c,'data-mfw-dp-selected','true');
        if(c.parentElement?.parentElement===g.el && c.parentElement.matches('li,[role="presentation"],[role="none"]')) set(next,c.parentElement,'data-mfw-dp-wrapper','true');
      }
      groups.push({kind:g.kind,source:g.source,controls:cs.map(label)});
    }
    let tables=0,info=0;
    const dataHeaders=/\b(player|jucator|club|cluburi|ovr|pts|puncte|fee|transfer|echipa|team|clasament)\b/;
    for(const t of document.querySelectorAll(explicitOnly ? '[data-mfw-density-table]' : 'table,[role="table"],[data-mfw-density-table]')) {
      if(!shown(t)) continue;
      const heading=norm([...t.querySelectorAll('th,[role="columnheader"]')].map(h=>h.textContent).join(' '));
      if(t.hasAttribute('data-mfw-density-table')||dataHeaders.test(heading)) {set(next,t,'data-mfw-dp-table','true');tables++;}
    }
    for(const e of document.querySelectorAll('[data-mfw-density-info]')) if(shown(e)){set(next,e,'data-mfw-dp-info','true');info++;}
    // Update only our own attributes. Existing nodes and handlers remain intact.
    for(const [el,attrs] of tracked) for(const key of attrs.keys()) if(!next.get(el)?.has(key)) el.removeAttribute(key);
    for(const [el,attrs] of next) for(const [key,val] of attrs) if(el.getAttribute(key)!==val) el.setAttribute(key,val);
    tracked=next;
    const theme=getComputedStyle(root);
    if(theme.getPropertyValue('--active').trim()&&theme.getPropertyValue('--accent').trim()) root.setAttribute('data-mfw-dp-theme','tokens');
    else root.removeAttribute('data-mfw-dp-theme');
    report={groups,tables,info,unmatchedSections:unmatched};
    return report;
  }
  function schedule(){if(enabled&&!raf) raf=setTimeout(()=>{raf=0;scan();},80);}
  function changed(records){
    const relevant=records.some(r=>r.type==='attributes' || [...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1) || r.target.parentElement?.closest(`${CTRL}, h2, h3, h4`) || (r.target.nodeType===1&&r.target.matches(`${CTRL}, h2, h3, h4`)));
    if(relevant)schedule();
  }
  function enable(){
    enabled=true;root.setAttribute('data-mfw-density-pass3','on');
    if(document.body && !observer){observer=new MutationObserver(changed);observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','role','aria-selected','aria-pressed','aria-current','aria-expanded','aria-hidden','hidden','data-active','data-mfw-density-menu','data-mfw-density-skip','data-mfw-density-table','data-mfw-density-info']});observer.observe(root,{attributes:true,attributeFilter:['class','data-theme','style']});}
    window.addEventListener('resize',schedule);scan();
  }
  function disable(){
    enabled=false;if(raf){clearTimeout(raf);raf=0;}
    observer?.disconnect();observer=null;window.removeEventListener('resize',schedule);
    root.removeAttribute('data-mfw-density-pass3');root.removeAttribute('data-mfw-dp-theme');
    for(const [el,attrs] of tracked) for(const key of attrs.keys()) el.removeAttribute(key);
    tracked.clear();report={groups:[],tables:0,info:0,unmatchedSections:[]};
  }
  window.MFWUiDensityPass3=Object.freeze({scan,status:()=>JSON.parse(JSON.stringify(report)),enable,disable});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',enable,{once:true});else enable();
})();
