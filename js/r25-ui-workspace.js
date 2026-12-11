/* R25.10.3.2 — presentation-only navigation. Original controls remain authoritative. */
(function (root) {
  'use strict';
  const preferenceKey = 'mf.interface.sidebar.v1';
  const selections = new Map();
  let serial = 0;
  let preference = null;
  const tr = (ro, en) => root.MFI18n?.getLanguage() === 'en' ? en : ro;
  const paths = {
    menu: 'M4 6h16M4 12h16M4 18h16',
    overview: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    profile: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21a8 8 0 0 1 16 0',
    attributes: 'M4 20V10m5 10V4m6 16v-7m5 7V7M2 21h20',
    development: 'M4 20 10 14l4 2 7-11m-6 0h6v6',
    contract: 'M6 3h9l4 4v14H6zM14 3v5h5M9 12h7m-7 4h7',
    storage: 'M4 4h16v16H4zM8 4v6h8V4M8 20v-6h8v6',
    advanced: 'm12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
    restore: 'M4 7v5h5M4 12a8 8 0 1 1 2 6',
    filter: 'M3 5h18l-7 8v6l-4 2v-8z',
    sort: 'M7 3v18m-4-4 4 4 4-4M14 5h7m-7 5h5m-5 5h3',
    club: 'm12 3 8 3v6c0 5-5 8-8 9-3-1-8-4-8-9V6z',
    market: 'M3 8h17m-5-5 5 5-5 5M21 16H4m5-5-5 5 5 5',
    free: 'M8 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M2 21v-2a6 6 0 0 1 12 0v2m4-13v8m-4-4h8',
    sell: 'M4 4h9l8 8-9 9-8-8zM8 8h.01',
    loans: 'M4 7h15m-4-4 4 4-4 4M20 17H5m4-4-4 4 4 4',
    watch: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12m13 0a3 3 0 1 0-6 0 3 3 0 0 0 6 0',
    history: 'M3 5v6h6M3 11a9 9 0 1 1 2 7m7-12v6l4 2',
    reports: 'M5 3h14v18H5zM8 7h8m-8 5h8m-8 5h5',
    scouting: 'M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14m5-2 6 6',
    calendar: 'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16',
    finance: 'M4 6h16v14H4zM4 10h16m-7 5h4M7 3h11',
    exit: 'M9 3H4v18h5m5-15 6 6-6 6m-6-6h12',
    collapse: 'm14 5-7 7 7 7',
    expand: 'm9 5 7 7-7 7'
  };
  function icon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    for (const [k,v] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.7','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'})) svg.setAttribute(k,v);
    svg.classList.add('r251032-icon');
    const p = document.createElementNS(svg.namespaceURI, 'path');
    p.setAttribute('d', paths[name] || paths.overview);svg.append(p);return svg;
  }
  function collapsed() {
    if (preference !== null) return preference;
    try {const value = root.localStorage.getItem(preferenceKey);if (value === 'collapsed' || value === 'expanded') return preference = value === 'collapsed';} catch {}
    return root.matchMedia('(max-width: 900px)').matches;
  }
  function sync() {
    const value = collapsed();
    for (const el of document.querySelectorAll('[data-r251032-collapsible]')) el.classList.toggle('r251032-collapsed',value);
    for (const b of document.querySelectorAll('[data-r251032-toggle]')) {
      const label = value ? tr('Extinde meniul','Expand menu') : tr('Restrânge meniul','Collapse menu');
      b.setAttribute('aria-expanded',String(!value));b.setAttribute('aria-label',label);b.title=label;
      const shape=b.querySelector('svg');if(shape)shape.replaceWith(icon(value?'expand':'collapse'));
      const text=b.querySelector('.r251032-nav-label');if(text)text.textContent=label;
    }
  }
  function toggle() {
    preference=!collapsed();
    try {root.localStorage.setItem(preferenceKey,preference?'collapsed':'expanded');} catch {}
    sync();
  }
  function toggleButton() {
    const b=document.createElement('button');b.type='button';b.className='r23-btn r251032-rail-toggle';b.dataset.r251032Toggle='';
    b.append(icon('menu'));const label=document.createElement('span');label.className='r251032-nav-label';b.append(label);b.addEventListener('click',toggle);return b;
  }
  function decorate(b,name,label) {
    if(b.dataset.r251032Decorated!==undefined)return;
    b.dataset.r251032Decorated='';b.classList.add('r251032-rail-item');
    const text=label||b.textContent.trim();b.title=text;if(!b.getAttribute('aria-label'))b.setAttribute('aria-label',text);
    if(!b.querySelector('svg')) b.prepend(icon(name));
    if(!b.querySelector('.r251032-nav-label,.r24112-nav-label')) {
      const span=document.createElement('span');span.className='r251032-nav-label';
      for(const node of [...b.childNodes])if(node.nodeType!==1||node.tagName.toLowerCase()!=='svg')span.append(node);
      b.append(span);
    }
  }
  function rail(label) {
    const aside=document.createElement('aside');aside.className='r251032-section-rail';aside.setAttribute('aria-label',label);aside.append(toggleButton());return aside;
  }
  // Scroll only the owning rail; scrollIntoView can move the page behind a dialog.
  function showInRail(container,target) {
    if(!container?.isConnected||!target?.isConnected)return;
    const a=container.getBoundingClientRect(),b=target.getBoundingClientRect();
    if(b.top<a.top+4)container.scrollTop-=a.top+4-b.top;
    else if(b.bottom>a.bottom-4)container.scrollTop+=b.bottom-a.bottom+4;
  }
  function keepSelected(container,target) {
    root.requestAnimationFrame(()=>showInRail(container,target));
  }
  function keyboard(nav) {
    nav.addEventListener('keydown',e=>{
      if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
      const buttons=[...nav.querySelectorAll('button:not(:disabled)')].filter(b=>b.getClientRects().length);
      const i=buttons.indexOf(document.activeElement);if(i<0||!buttons.length)return;
      e.preventDefault();const next=e.key==='Home'?0:e.key==='End'?buttons.length-1:(i+(e.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length;
      buttons[next].focus({preventScroll:true});showInRail(nav.closest('.r251032-career-rail,.r251032-section-rail')||nav,buttons[next]);
    });
  }
  function career(panel) {
    const shell=panel.querySelector('.r2482-shell'),nav=shell?.querySelector(':scope > .r2482-nav');if(!nav)return;
    shell.classList.add('r24120-shell','r251032-shell');shell.dataset.r251032Collapsible='';
    const side=document.createElement('aside');side.className='r251032-career-rail';side.setAttribute('aria-label',tr('Navigarea carierei','Career navigation'));
    const tabs=[...nav.querySelectorAll('[data-r23-tab]')];
    const exportButton=nav.querySelector('[data-r23-act="export"]')||shell.querySelector('.r23-footer [data-r23-act="export"]');
    nav.replaceChildren(...tabs);nav.className='r251032-main-nav';
    for(const b of tabs)decorate(b,b.dataset.r23Tab);
    const bottom=document.createElement('nav');bottom.className='r251032-rail-footer';
    if(exportButton){decorate(exportButton,'storage',tr('Exportă','Export'));exportButton.querySelector('.r251032-nav-label').textContent=tr('Exportă','Export');bottom.append(exportButton);}
    const exit=document.createElement('button');exit.type='button';exit.className='r23-btn';exit.dataset.r23Act='close';exit.textContent=tr('Meniu principal','Main menu');decorate(exit,'exit');bottom.append(exit);
    side.append(nav,bottom);shell.querySelector('.r2482-screen').before(side);shell.querySelector(':scope > .r23-footer')?.remove();
    const b=shell.querySelector('[data-r24120-menu]');if(b){b.dataset.r251032Toggle='';b.addEventListener('click',toggle);}
    keyboard(side);sync();keepSelected(side,nav.querySelector('[aria-current="page"]'));
  }
  function makePages(host,groups,key) {
    groups=groups.filter(g=>g.nodes.length);if(!groups.length||host.dataset.r251032Ready!==undefined)return;
    host.dataset.r251032Ready='';host.dataset.r251032Pages=key;host.dataset.r251032Collapsible='';host.classList.add('r251032-section-layout');
    const aside=rail(tr('Secțiuni','Sections')),nav=document.createElement('nav'),body=document.createElement('div');
    nav.className='r251032-page-nav';nav.setAttribute('role','tablist');nav.setAttribute('aria-orientation','vertical');nav.setAttribute('aria-label',tr('Secțiuni','Sections'));body.className='r251032-pages-body';
    const prefix='r251032-pages-'+(++serial),buttons=[],pages=[];
    groups.forEach((g,i)=>{
      const page=g.page||document.createElement('section');page.classList.add('r251032-page');page.dataset.r251032Page=g.id||String(i);page.id=prefix+'-'+i;page.setAttribute('role','tabpanel');page.setAttribute('tabindex','0');
      if(!g.page)page.append(...g.nodes);
      const b=document.createElement('button');b.type='button';b.className='r23-btn';b.dataset.r251032PageButton=page.dataset.r251032Page;b.textContent=g.label;decorate(b,g.icon||['overview','attributes','development','contract'][i%4]);b.id=prefix+'-tab-'+i;b.setAttribute('role','tab');b.setAttribute('aria-controls',page.id);page.setAttribute('aria-labelledby',b.id);b.addEventListener('click',()=>select(i));buttons.push(b);pages.push(page);nav.append(b);body.append(page);
      page._mfwReveal=()=>select(i);
    });
    function select(i) {i=Math.max(0,Math.min(i,pages.length-1));selections.set(key,pages[i].dataset.r251032Page);pages.forEach((p,j)=>{p.hidden=i!==j;buttons[j].setAttribute('aria-selected',String(i===j));buttons[j].setAttribute('aria-pressed',String(i===j));buttons[j].tabIndex=i===j?0:-1;});body.scrollTop=0;keepSelected(aside,buttons[i]);}
    host._mfwSelectPage=id=>{const i=pages.findIndex(p=>p.dataset.r251032Page===id);if(i>=0)select(i);};
    nav.addEventListener('keydown',e=>{if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){const i=buttons.indexOf(document.activeElement);if(i<0)return;e.preventDefault();const next=e.key==='Home'?0:e.key==='End'?buttons.length-1:(i+(e.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length;select(next);buttons[next].focus({preventScroll:true});}});
    host.addEventListener('click',e=>{const b=e.target.closest('[data-r251032-page-link]');if(b){const owner=b.closest('[data-r251032-pages]');if(owner===host){e.preventDefault();host._mfwSelectPage(b.dataset.r251032PageLink);}}});
    aside.append(nav);host.replaceChildren(aside,body);const saved=selections.get(key);select(Math.max(0,pages.findIndex(p=>p.dataset.r251032Page===saved)));sync();
  }
  function markedPages(panel) {
    for(const host of panel.querySelectorAll('[data-r251032-pages]:not([data-r251032-ready])')) {
      const pages=[...host.children].filter(x=>x.hasAttribute('data-r251032-page'));
      makePages(host,pages.map(p=>({page:p,nodes:[p],id:p.dataset.r251032Page,label:p.dataset.r251032Title||p.querySelector('h2,h3')?.textContent||tr('Detalii','Details'),icon:p.dataset.r251032Icon})),host.dataset.r251032Pages);
    }
  }
  function profileTabs(panel) {
    for(const nav of panel.querySelectorAll('.r24112-card-tabs')) {
      const content=nav.nextElementSibling;if(!content?.classList.contains('r24112-dialog-content'))continue;
      const pages=[...content.children],buttons=[...nav.children],host=document.createElement('div'),aside=rail(tr('Profilul jucătorului','Player profile'));
      host.className='r251032-section-layout r251032-profile-sections';host.dataset.r251032Collapsible='';nav.before(host);nav.classList.add('r251032-page-nav');nav.setAttribute('role','tablist');nav.setAttribute('aria-orientation','vertical');
      buttons.forEach((b,i)=>{decorate(b,['profile','attributes','development','contract'][i]);b.dataset.r251032PageButton=String(i);b.setAttribute('role','tab');b.id='r251032-profile-tab-'+(++serial);pages[i].id='r251032-profile-page-'+serial;b.setAttribute('aria-controls',pages[i].id);pages[i].setAttribute('aria-labelledby',b.id);pages[i].setAttribute('role','tabpanel');pages[i].dataset.r251032Page=String(i);pages[i]._mfwReveal=()=>b.click();});
      const syncTabs=()=>{buttons.forEach((b,i)=>{b.setAttribute('aria-selected',String(!pages[i].hidden));b.tabIndex=pages[i].hidden?-1:0;});keepSelected(aside,buttons.find((b,i)=>!pages[i].hidden));};nav.addEventListener('click',syncTabs);
      nav.addEventListener('keydown',e=>{if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;const i=buttons.indexOf(document.activeElement);if(i<0)return;e.preventDefault();const n=e.key==='Home'?0:e.key==='End'?buttons.length-1:(i+(e.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length;buttons[n].click();buttons[n].focus({preventScroll:true});});
      aside.append(nav);content.classList.add('r251032-pages-body');host.append(aside,content);syncTabs();
    }
  }
  function filterControls(filters) {
    filters.classList.add('r251032-filter-fields');
    for(const label of filters.matches('label')?[filters]:filters.querySelectorAll('label')){
      const text=[...label.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim();
      for(const n of [...label.childNodes])if(n.nodeType===3){const span=document.createElement('span');span.className='r251032-filter-label';span.textContent=n.textContent;n.replaceWith(span);}
      const trigger=label.querySelector('.r251031-picker-trigger');if(trigger&&!trigger.classList.contains('r251032-filter-trigger')){const kind=label.querySelector('[data-r24104-squad-sort],[data-r24104-market-sort]')||/sort|ordon/i.test(text)?'sort':label.querySelector('[data-r257-club]')||/club/i.test(text)?'club':'filter';trigger.prepend(icon(kind));trigger.classList.add('r251032-filter-trigger');trigger.title=trigger.getAttribute('aria-label')||text;}
    }
  }
  function filters(panel) {
    const screen=panel.querySelector('.r2482-screen');if(!screen||screen.classList.contains('r251032-market-workspace'))return;
    const marketTabs=screen.querySelector('.r24104-market-tabs');
    if(screen.dataset.r2482Screen==='market'&&marketTabs){
      const body=document.createElement('div');body.className='r251032-market-body';body.append(...screen.childNodes);
      const side=rail(tr('Piață și filtre','Market & filters'));side.classList.add('r251032-market-rail');
      marketTabs.classList.add('r251032-market-nav');
      for(const b of marketTabs.querySelectorAll('[data-r24-view]'))decorate(b,b.dataset.r24View);
      side.append(marketTabs);
      for(const f of body.querySelectorAll('.r24114-list-toolbar > .r24104-filters,.r24114-list-toolbar > .r23-market-filter')){filterControls(f);side.append(f);}
      for(const b of body.querySelectorAll('.r24114-market-select,.r251031-market-trigger'))b.hidden=true;
      screen.classList.add('r251032-market-workspace');screen.dataset.r251032Collapsible='';screen.append(side,body);keyboard(marketTabs);keepSelected(side,marketTabs.querySelector('[aria-pressed="true"]'));
    }else{
      for(const host of screen.querySelectorAll('.r24112-list-panel:not(.r251032-filter-layout):has(> .r23-player-list)')){
        const toolbar=host.querySelector(':scope > .r24114-list-toolbar'),f=toolbar?.querySelector('.r24104-filters,.r23-market-filter');if(!f)continue;
        const side=rail(tr('Filtre și ordine','Filters & sorting'));side.classList.add('r251032-filter-rail');filterControls(f);side.append(f);host.classList.add('r251032-filter-layout');host.dataset.r251032Collapsible='';toolbar.after(side);
      }
    }
  }
  // Split only semantic sibling blocks. Original form and transaction ancestors stay intact.
  function semanticGroups(target) {
    const groups=[];let current=null;
    const start=(label,node)=>{current={label,nodes:[]};groups.push(current);if(node)current.nodes.push(node);};
    for(const node of [...target.childNodes]) {
      if(node.nodeType===3&&!node.textContent.trim()){if(current)current.nodes.push(node);continue;}
      if(node.nodeType===1&&node.matches('h2,h3'))start(node.textContent.trim(),node);
      else if(node.nodeType===1&&node.matches('section,details')&&node.querySelector(':scope > h2,:scope > h3,:scope > summary')){start(node.querySelector(':scope > h2,:scope > h3,:scope > summary').textContent.trim(),node);if(node.tagName==='DETAILS')node.open=true;}
      else{if(!current)start(tr('Prezentare','Overview'));current.nodes.push(node);}
    }
    return groups.filter(g=>g.nodes.some(n=>n.nodeType===1&&!n.matches('h2,h3')||n.nodeType===3&&n.textContent.trim()));
  }
  function detailPages(panel) {
    for(const d of panel.querySelectorAll('.r24112-dialog:not(.r24114-profile-dialog)')){
      const content=d.querySelector(':scope > .r24112-dialog-content');if(!content||content.querySelector('.r251032-section-layout')||content.querySelector('.r24120-tactics-layout,.r24120-campus-layout'))continue;
      let target=content;
      const elements=[...content.children];if(elements.length===1&&elements[0].matches('section,div,details')&&!elements[0].matches('.r24112-strip'))target=elements[0];
      const groups=semanticGroups(target);if(groups.length>1){d.classList.add('r251032-detail-dialog');makePages(target,groups,'detail:'+d.dataset.r24112Key);target.classList.add('r251032-detail-pages');}
    }
    const finance=panel.querySelector('.r24120-finance-layout');if(finance){const summary=finance.querySelector(':scope > .r24120-finance-summary'),ledger=finance.querySelector(':scope > .r24120-finance-ledger');if(summary&&ledger)makePages(finance,[{label:tr('Sold și scadență','Cash & due date'),icon:'finance',nodes:[summary]},{label:tr('Operațiuni','Transactions'),icon:'contract',nodes:[ledger]}],'finance:main');}
    for(const tools of panel.querySelectorAll('.r24120-tactics-tools')){const nav=tools.querySelector(':scope > .r24120-tactics-tabs'),body=tools.querySelector(':scope > .r24120-tactics-body');if(!nav||!body)continue;const host=document.createElement('div'),side=rail(tr('Pregătire','Preparation'));host.className='r251032-section-layout r251032-tactics-sections';host.dataset.r251032Collapsible='';nav.before(host);nav.classList.add('r251032-page-nav');for(const [i,b]of [...nav.children].entries())decorate(b,['profile','club','attributes'][i]);side.append(nav);host.append(side,body);keyboard(nav);}
    for(const layout of panel.querySelectorAll('.r24120-campus-layout')){const side=layout.querySelector('.r24120-campus-side');if(!side)continue;const facility=side.querySelector(':scope > .r24121-facilities'),links=side.querySelector(':scope > .r259-campus-links');if(facility&&links){const rest=[...side.childNodes].filter(n=>n!==facility&&n!==links);makePages(side,[{label:tr('Facilități','Facilities'),icon:'club',nodes:[facility,...rest]},{label:tr('Proiecte și personal','Projects & staff'),icon:'development',nodes:[links]}],'campus:sections');}}
  }
  function reveal(target) {
    if(!target)return;
    const chain=[];for(let p=target;p;p=p.parentElement)if(p.hasAttribute?.('data-r251032-page'))chain.unshift(p);
    for(const p of chain)if(p.hidden)p._mfwReveal?.();
  }
  function enhance(panel) {markedPages(panel);profileTabs(panel);filters(panel);detailPages(panel);sync();}
  root.addEventListener('storage',e=>{if(e.key===preferenceKey){preference=null;sync();}});
  root.addEventListener('resize',sync);
  root.MFWWorkspace=Object.freeze({career,enhance,reveal,reset:()=>selections.clear(),preferenceKey});
})(globalThis);
