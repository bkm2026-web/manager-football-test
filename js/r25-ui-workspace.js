/* R25.10.3.2 — presentation-only navigation. Original controls remain authoritative. */
(function (root) {
  'use strict';
  const preferenceKey = 'mf.interface.sidebar.v1', sectionPreferenceKey='mf.interface.section-sidebar.v1';
  const selections = new Map(),scrollPositions=new Map();
  // AX15: ephemeral, bounded UI memory. Never part of a career save.
  function rememberPosition(key,value){scrollPositions.delete(key);scrollPositions.set(key,Math.max(0,value||0));if(scrollPositions.size>64)scrollPositions.delete(scrollPositions.keys().next().value);}
  function rememberScroll(panel){for(const host of panel.querySelectorAll('[data-r251032-ready]'))host._mfwRememberScroll?.();}
  let resizeFrame=0;
  function scheduleSync(){if(!resizeFrame)resizeFrame=root.requestAnimationFrame(()=>{resizeFrame=0;sync();});}
  function updateIcon(b,name){const shape=b.querySelector('svg');if(shape&&b.dataset.mfwNavGlyph!==name){shape.replaceWith(icon(name));b.dataset.mfwNavGlyph=name;}}
  let serial = 0;
  let preference = null, sectionPreference=null;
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
    filter: 'M4 6h16M8 3v6M4 12h16M16 9v6M4 18h16M11 15v6',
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
    finance: 'M4 6h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6zm0 0 12-3v3m4 5h-5a2 2 0 0 0 0 4h5',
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
  // CX1: one full labelled navigation list on short landscape; desktop retains its rail.
  const drawerMode=()=>root.matchMedia('(orientation: landscape) and (max-height: 500px), (orientation: landscape) and (max-width: 999px)').matches;
  function collapsed(main=true) {
    const cached=main?preference:sectionPreference;if(cached!==null)return cached;
    try{const value=root.localStorage.getItem(main?preferenceKey:sectionPreferenceKey);if(value==='collapsed'||value==='expanded'){if(main)preference=value==='collapsed';else sectionPreference=value==='collapsed';return value==='collapsed';}}catch{}
    const profile=root.MFWAdaptive?.profile();return profile?profile.startsWith('mobile'):main?root.matchMedia('(max-width: 900px)').matches:false;
  }
  // FR03C: compute the layout policy once, then write only changed DOM state.
  // Explicit sync remains synchronous for new rails and accessibility labels.
  function sync() {
    const owners=document.querySelectorAll('[data-r251032-collapsible]'),buttons=document.querySelectorAll('[data-r251032-toggle]');
    if(!owners.length&&!buttons.length)return;
    const mainCollapsed=collapsed(true),sectionCollapsed=collapsed(false),draw=drawerMode();
    const set=(el,key,value)=>{if(el.getAttribute(key)!==value)el.setAttribute(key,value);};
    for(const el of owners){
      const value=el.classList.contains('r251032-shell')?mainCollapsed:sectionCollapsed;
      if(el.classList.contains('r251032-collapsed')!==value)el.classList.toggle('r251032-collapsed',value);
    }
    const menuOpen=draw&&!!document.querySelector('dialog[data-mfw-cx1-menu="main"][open]');
    for(const b of buttons){
      const owner=b.closest('[data-r251032-collapsible]'),main=owner?.classList.contains('r251032-shell'),value=main?mainCollapsed:sectionCollapsed;
      if(main&&draw){
        const label=tr('Deschide navigarea','Open navigation');
        set(b,'aria-haspopup','dialog');set(b,'aria-expanded',String(menuOpen));set(b,'aria-label',label);
        if(b.title!==label)b.title=label;updateIcon(b,'menu');continue;
      }
      if(main&&b.hasAttribute('aria-haspopup'))b.removeAttribute('aria-haspopup');
      const label=value?tr('Extinde meniul','Expand menu'):tr('Restrânge meniul','Collapse menu');
      set(b,'aria-expanded',String(!value));set(b,'aria-label',label);if(b.title!==label)b.title=label;
      updateIcon(b,value?'expand':'collapse');const text=b.querySelector('.r251032-nav-label');if(text&&text.textContent!==label)text.textContent=label;
    }
  }
  function toggle(event) {
    const owner=event.currentTarget.closest('[data-r251032-collapsible]'),main=owner?.classList.contains('r251032-shell'),value=!collapsed(main);
    if(main)preference=value;else sectionPreference=value;
    try{root.localStorage.setItem(main?preferenceKey:sectionPreferenceKey,value?'collapsed':'expanded');}catch{}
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
    if(!container?.isConnected||!target?.isConnected||container.hasAttribute('data-mfw-center-direct'))return;
    const a=container.getBoundingClientRect(),b=target.getBoundingClientRect();
    const shortcut=container.querySelector(':scope > .mfw128-shortcut'),inset=shortcut?.getClientRects().length?shortcut.getBoundingClientRect().height+4:0;
    if(b.top<a.top+4+inset)container.scrollTop-=a.top+4+inset-b.top;
    else if(b.bottom>a.bottom-4)container.scrollTop+=b.bottom-a.bottom+4;
  }
  function keepSelected(container,target) {
    root.requestAnimationFrame(()=>showInRail(container,target));
  }
  function keyboard(nav) {
    nav.addEventListener('keydown',e=>{
      // A launcher can own an open dialog. Its controls are not rail items.
      if(e.defaultPrevented||e.target.closest('dialog')!==nav.closest('dialog'))return;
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
    const settings=document.createElement('button');settings.type='button';settings.className='r23-btn';settings.dataset.r23Act='settings';settings.dataset.mfwCx4CareerSettings='';settings.textContent=tr('Setări','Settings');decorate(settings,'overview');settings.addEventListener('click',e=>{e.stopPropagation();root.MFWStartWorkspace?.openSettings(drawerMode()?shell.querySelector('[data-r24120-menu]'):settings);});bottom.append(settings);
    const exit=document.createElement('button');exit.type='button';exit.className='r23-btn';exit.dataset.r23Act='close';exit.textContent=tr('Meniu principal','Main menu');decorate(exit,'exit');bottom.append(exit);
    side.append(nav,bottom);shell.querySelector('.r2482-screen').before(side);shell.querySelector(':scope > .r23-footer')?.remove();
    const b=shell.querySelector('[data-r24120-menu]');if(b){b.dataset.r251032Toggle='';b.addEventListener('click',e=>{if(!drawerMode())toggle(e);});quickMenu(panel,'main',tr('Navigarea carierei','Career navigation'),()=>[...nav.querySelectorAll('button'),...bottom.querySelectorAll('button')].map(button=>({button,id:button.dataset.r23Tab||button.dataset.r23Act,label:(button.getAttribute('aria-label')||button.title||button.textContent.trim())+(button.querySelector('.r2482-count')?' · '+button.querySelector('.r2482-count').textContent:''),selected:button.getAttribute('aria-current')==='page'})),b,drawerMode);}
    keyboard(side);sync();keepSelected(side,nav.querySelector('[aria-current="page"]'));
  }
  function makePages(host,groups,key) {
    groups=groups.filter(g=>g.nodes?.length);if(!groups.length||host.dataset.r251032Ready!==undefined)return;
    host.dataset.r251032Ready='';host.dataset.r251032Pages=key;host.dataset.r251032Collapsible='';host.classList.add('r251032-section-layout');
    const matchPrep=host.hasAttribute('data-mfw-match-prep-tabs'),horizontal=key==='academy:workspace'||matchPrep,aside=rail(tr('Secțiuni','Sections')),nav=document.createElement('nav'),body=document.createElement('div');
    nav.className='r251032-page-nav';nav.setAttribute('role','tablist');nav.setAttribute('aria-orientation',horizontal&&key!=='academy:workspace'?'horizontal':'vertical');nav.setAttribute('aria-label',tr('Secțiuni','Sections'));body.className='r251032-pages-body';
    if(host.closest('.r2482-screen')&&!horizontal)nav.dataset.mfwDensityMenu='vertical';
    const prefix='r251032-pages-'+(++serial),buttons=[],pages=[];
    const actions=groups.filter(g=>g.action);groups=groups.filter(g=>!g.action);
    groups.forEach((g,i)=>{
      const page=g.page||document.createElement('section');page.classList.add('r251032-page');page.dataset.r251032Page=g.id||String(i);page.id=prefix+'-'+i;page.setAttribute('role','tabpanel');page.setAttribute('tabindex','0');
      if(!g.page)page.append(...g.nodes);
      const b=document.createElement('button');b.type='button';b.className='r23-btn';b.dataset.r251032PageButton=page.dataset.r251032Page;b.textContent=g.label;decorate(b,g.icon||['overview','attributes','development','contract'][i%4]);b.id=prefix+'-tab-'+i;b.setAttribute('role','tab');b.setAttribute('aria-controls',page.id);page.setAttribute('aria-labelledby',b.id);b.addEventListener('click',()=>select(i));buttons.push(b);pages.push(page);nav.append(b);body.append(page);
      page._mfwReveal=()=>select(i);
    });
    const rosterToolbar=horizontal?pages.find(p=>p.dataset.r251032Page==='roster')?.querySelector(':scope > .mfw-rule3-roster-toolbar'):null;
    let selected=0,desktop=false;
    function updatePages(){if(matchPrep)host.classList.toggle('mfw-prep-team-active',pages[selected].dataset.r251032Page==='match:section:r24-formation');if(horizontal&&!matchPrep){const roster=pages[selected].dataset.r251032Page==='roster';host.classList.toggle('mfw-rule3-roster-active',roster);if(rosterToolbar)rosterToolbar.hidden=!roster;}const academy=key==='club:workspace'&&!!pages[selected].querySelector('[data-r251032-pages="academy:workspace"]');if(key==='club:workspace')host.classList.toggle('mfw-rule3-academy-active',academy);const paired=desktop&&!host.hasAttribute('data-mfw-center-rail')&&((key==='finance:main'&&pages.length===2)||(key==='club:workspace'&&pages.length>1&&!pages[selected].querySelector('[data-r251032-pages="academy:workspace"]')));
      const secondary=key==='finance:main'?1:selected===0?1:selected;
      host.classList.toggle('mfw-adaptive-paired',!!paired);body.classList.toggle('mfw-adaptive-pair-body',!!paired);
      pages.forEach((p,j)=>{const visible=paired?(j===0||j===secondary):j===selected;p.hidden=!visible;p.setAttribute('role',paired?'region':'tabpanel');buttons[j].setAttribute('aria-selected',String(j===selected));buttons[j].setAttribute('aria-pressed',String(j===selected));buttons[j].tabIndex=j===selected?0:-1;});
    }
    let initialized=false;
    const detailNavigation=key.startsWith('detail:')||key.startsWith('sections:');
    const positionKey=()=>key+'::'+pages[selected].dataset.r251032Page;
    host._mfwRememberScroll=()=>{if(initialized&&body.getClientRects().length)rememberPosition(positionKey(),body.scrollTop);};
    function select(i) {const next=Math.max(0,Math.min(i,pages.length-1));if(initialized&&next===selected)return;const fresh=initialized&&detailNavigation;host._mfwRememberScroll();selected=next;selections.set(key,pages[selected].dataset.r251032Page);updatePages();initialized=true;if(fresh)rememberPosition(positionKey(),0);body.scrollTop=scrollPositions.get(positionKey())||0;keepSelected(aside,buttons[selected]);}
    host._mfwAdaptiveLayout=value=>{desktop=!!value;updatePages();};
    host._mfwSelectPage=id=>{const i=pages.findIndex(p=>p.dataset.r251032Page===id);if(i>=0)select(i);};
    nav.addEventListener('keydown',e=>{if([...(horizontal&&key!=='academy:workspace'?['ArrowRight','ArrowLeft']:['ArrowDown','ArrowUp']),'Home','End'].includes(e.key)){const i=buttons.indexOf(document.activeElement);if(i<0)return;e.preventDefault();const next=e.key==='Home'?0:e.key==='End'?buttons.length-1:(i+(['ArrowDown','ArrowRight'].includes(e.key)?1:-1)+buttons.length)%buttons.length;select(next);buttons[next].focus({preventScroll:true});}});
    host.addEventListener('click',e=>{const b=e.target.closest('[data-r251032-page-link]');if(b){const owner=b.closest('[data-r251032-pages]');if(owner===host){e.preventDefault();host._mfwSelectPage(b.dataset.r251032PageLink);}}});
    for(const g of actions){const wrapper=g.nodes[0],b=wrapper.querySelector(':scope > button');if(!b)continue;wrapper.classList.add('r251041-rail-action');b.replaceChildren(document.createTextNode(g.label));decorate(b,g.icon||'overview',g.label);nav.append(wrapper);}
    if(horizontal){host.classList.add(matchPrep?'mfw-match-prep-tabs':'mfw-rule3-academy-tabs');delete host.dataset.r251032Collapsible;host.replaceChildren(nav,body);if(rosterToolbar)host.insertBefore(rosterToolbar,body);}else{aside.append(nav);host.replaceChildren(aside,body);}const saved=selections.get(key);select(Math.max(0,pages.findIndex(p=>p.dataset.r251032Page===saved)));sync();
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
  function railAction(side,wrapper,label,kind){const b=wrapper?.querySelector(':scope > .r24112-open');if(!b)return;wrapper.classList.add('r251041-rail-action');b.replaceChildren(document.createTextNode(label));decorate(b,kind,label);side.append(wrapper);}
  // SQX-01: preserve the original squad dialogs and read-only selectors.
  // The left rail is the only command band; column headers own sorting.
  function squadCenter(screen){
    const main=screen.querySelector(':scope > #r24101-players[data-mfw-sqx-navigation]');
    const toolbar=main?.querySelector(':scope > .r24114-list-toolbar');
    const order=toolbar?.querySelector('[data-r24104-squad-sort]'),filter=toolbar?.querySelector('[data-r24104-squad-filter]');
    if(!main||!toolbar||!order||!filter||screen.hasAttribute('data-mfw-sqx'))return false;
    const side=document.createElement('aside'),nav=document.createElement('nav');
    side.className='mfw-sqx-rail';side.setAttribute('aria-label',tr('Secțiunile lotului','Squad sections'));
    nav.className='mfw-sqx-nav';nav.setAttribute('aria-label',tr('Lot','Squad'));side.append(nav);
    const contract=order.value==='contract',count=toolbar.querySelector('h2')?.textContent?.split(' · ').at(-1);
    screen.dataset.mfwSqx=contract?'contracts':'players';
    function view(id,label,value){
      const b=document.createElement('button');b.type='button';b.className='r23-btn';b.dataset.mfwSqxView=id;
      b.setAttribute('aria-pressed',String((id==='contracts')===contract));
      b.textContent=label;
      if(id==='players'&&count){b.title=tr('Jucători afișați','Displayed players')+': '+count;}
      b.addEventListener('click',()=>{if(b.getAttribute('aria-pressed')==='true')return;order.value=value;order.dispatchEvent(new Event('change',{bubbles:true}));});
      nav.append(b);
    }
    view('players',tr('Jucători','Players'),'position');
    if([...order.options].some(o=>o.value==='contract'))view('contracts',tr('Contracte','Contracts'),'contract');
    const analysis=toolbar.querySelector('[data-ax03-open]'),analysisDialog=main.querySelector(':scope > dialog[data-r24112-key="squad:overview"]');
    if(analysis&&analysisDialog){const wrap=document.createElement('div');wrap.className='mfw-sqx-action';analysis.textContent=tr('Analiză','Analysis');analysis.dataset.mfwSqxTool='analysis';wrap.append(analysis,analysisDialog);nav.append(wrap);}
    const team=toolbar.querySelector('.r24120-team-actions'),teamTrigger=team?.querySelector(':scope > button');
    if(team&&teamTrigger){team.classList.add('mfw-sqx-action');teamTrigger.textContent=tr('Echipă','Team');teamTrigger.dataset.mfwSqxTool='team';nav.append(team);}
    const selection=filter.closest('label'),trigger=filter.nextElementSibling;
    if(selection&&trigger?.classList.contains('r251031-picker-trigger')){
      selection.classList.add('mfw-sqx-selection');trigger.dataset.mfwSqxSelection='';
      const caption=trigger.querySelector('span');
      if(caption)caption.textContent=filter.value==='all'?tr('Selecție','Selection'):filter.selectedOptions[0]?.textContent||tr('Selecție','Selection');
      trigger.title=trigger.getAttribute('aria-label')||tr('Selecție','Selection');
      if(filter.value!=='all')trigger.dataset.mfwSqxFiltered='';
      nav.append(selection);
    }
    nav.style.setProperty('--mfw-sqx-count',String(nav.children.length));
    toolbar.dataset.mfwSqxRedundantToolbar='';
    // Empty filtered views still keep the message inside the actual list.
    screen.prepend(side);keyboard(side);return true;
  }
  function filters(panel) {
    const screen=panel.querySelector('.r2482-screen');if(!screen||screen.classList.contains('r251032-market-workspace')||screen.hasAttribute('data-mfw-sqx'))return;
    if(screen.dataset.r2482Screen==='squad'&&squadCenter(screen))return;
    const marketTabs=screen.querySelector('.r24104-market-tabs');
    if(screen.dataset.r2482Screen==='market'&&marketTabs){
      const body=document.createElement('div');body.className='r251032-market-body';body.append(...screen.childNodes);
      const side=rail(tr('Piață și filtre','Market & filters'));side.classList.add('r251032-market-rail');marketTabs.classList.add('r251032-market-nav');
      marketTabs.dataset.mfwDensityMenu='vertical';
      for(const b of marketTabs.querySelectorAll('[data-r24-view]'))decorate(b,b.dataset.r24View);
      side.append(marketTabs);
      // Filters stay above the table; navigation uses the side, not a second toolbar.
      for(const f of body.querySelectorAll('.r24114-list-toolbar > .r24104-filters,.r24114-list-toolbar > .r23-market-filter')){filterControls(f);f.classList.add('r251041-inline-filters');}
      for(const b of body.querySelectorAll('.r24114-market-select,.r251031-market-trigger'))b.hidden=true;
      const trx=marketTabs.hasAttribute('data-mfw-trx-navigation');
      const tools=body.querySelector('.r24130-market-inline')||(trx?body.querySelector('.r24112-market-head'):null);
      if(tools){
        if(trx){
          const content=tools.querySelector(':scope > dialog .r24112-dialog-content');
          if(content){
            // Preserve the actual window status and available budget, not the large repeated banner.
            for(const item of [...tools.querySelectorAll(':scope > p,:scope > .r23-budget')]){
              if(![...content.children].some(n=>n.textContent.trim()===item.textContent.trim()))content.prepend(item);
              else item.remove();
            }
          }
        }
        railAction(side,tools,tr('Buget și reguli','Budget & rules'),'finance');
      }
      const toolbar=body.querySelector('.r24114-list-toolbar');const analysis=toolbar?.querySelector(':scope > .r24112-open');if(analysis){const d=body.querySelector('dialog[data-r24112-key^="market:listinfo:"]');if(d){
        const wrap=document.createElement('div'),content=d.querySelector('.r24112-dialog-content'),gain=toolbar.querySelector('.mfw-cx-gain-help');
        if(trx&&gain&&content)content.prepend(gain);
        wrap.append(analysis,d);railAction(side,wrap,tr('Analiză','Analysis'),'attributes');
      }}
      if(trx&&toolbar&&toolbar.closest('.r24114-list-view')?.querySelector('.r24114-player-table'))toolbar.dataset.mfwTrxRedundantToolbar='';
      const strip=body.querySelector(':scope > .r24112-strip');if(strip){for(const wrap of [...strip.children]){const title=wrap.querySelector(':scope > dialog')?.getAttribute('aria-label');if(title)railAction(side,wrap,title,'contract');}if(!strip.children.length)strip.remove();}
      screen.classList.add('r251032-market-workspace','r251041-market');screen.dataset.r251032Collapsible='';screen.append(side,body);keyboard(side);keepSelected(side,marketTabs.querySelector('[aria-pressed="true"]'));
    }else{
      for(const toolbar of screen.querySelectorAll('.r24114-list-toolbar')){const f=toolbar.querySelector('.r24104-filters,.r23-market-filter');if(!f)continue;filterControls(f);f.classList.add('r251041-inline-filters');toolbar.classList.add('r251041-inline-toolbar');}
    }
  }
  // Reuse the original launcher content as pages. Keep the hidden dialog stub for
  // section jumps and leave large tactical/Campus tools in their original modal.

 // Match day is three direct pages, not an index of nested launchers.
 function matchPrepGroups(host,strip,key){
  const wrappers=[...strip.children],team=wrappers.find(w=>w.matches('#r24-formation')),tactics=wrappers.find(w=>w.matches('#ax02-plan')),opponent=wrappers.find(w=>w.matches('#ax02-opponent'));
  if(!team||!tactics||!opponent||!team.querySelector('[data-mfw-prep-roster]'))return false;
  const ids=new Map([[team,'match:section:r24-formation'],[tactics,'match:section:ax02-plan'],[opponent,'match:section:ax02-opponent']]),groups=[{id:ids.get(team),label:tr('Echipă','Team'),icon:'club',nodes:[team]},{id:ids.get(tactics),label:tr('Tactică','Tactics'),icon:'attributes',nodes:[tactics]},{id:ids.get(opponent),label:tr('Adversar','Opponent'),icon:'overview',nodes:[opponent]}],inline=[];
  const extras=document.createElement('details');extras.className='mfw-prep-context';const summary=document.createElement('summary');summary.textContent=tr('Alte informații de carieră','Other career context');extras.append(summary);
  for(const wrapper of wrappers){
   const d=wrapper.querySelector(':scope > dialog.r24112-dialog'),trigger=wrapper.querySelector(':scope > .r24112-open'),content=d?.querySelector(':scope > .r24112-dialog-content');
   if(d&&trigger&&content){wrapper.classList.remove('r23-card','r24112-launcher');wrapper.classList.add('r251041-inline-content');trigger.hidden=true;d.classList.add('r251041-inline-stub');d.hidden=true;wrapper.append(...content.childNodes);inline.push([d,ids.get(wrapper)||ids.get(opponent),wrapper]);}
   if(wrapper===team)wrapper.classList.add('mfw-prep-team-host');
   else if(wrapper===tactics){
    const advanced=wrapper.querySelector(':scope > [data-r254-tactics]');
    if(advanced?.querySelector('[data-r23-plan]')){
     const tips=wrapper.querySelectorAll(':scope > .r23-note,:scope > [data-r254-tactics] > .r23-note');
     if(tips.length){
      const help=document.createElement('details'),label=document.createElement('summary');
      label.textContent=tr('Cum influențează tactica jocul','How tactics affect play');
      help.className='mfw-tactic-help';help.append(label,...tips);wrapper.append(help);
     }
    }
   }
   else if(wrapper!==opponent){if(wrapper.matches('.r23-opponent-memory'))groups[2].nodes.push(wrapper);else extras.append(wrapper);}
  }
  if(extras.children.length>1)groups[2].nodes.push(extras);
  host.dataset.mfwMatchPrepTabs='';makePages(host,groups,key);host.classList.remove('r251032-section-layout','r251041-launcher-workspace');
  // Content-first (70/30): navigation and match actions occupy ONE band.
  // Move the existing live tabs, retaining their listeners and ARIA links.
  const head=host.parentElement.querySelector(':scope > .r24112-dialog-head'),nav=host.querySelector(':scope > .r251032-page-nav'),actions=head?.querySelector('.mfw-prep-play-actions');
  if(head&&nav&&actions){nav.dataset.mfwPrepNav='';head.insertBefore(nav,actions);host.parentElement.dataset.mfwCx7030='';}
  for(const [d,id,wrapper] of inline){d._mfwInlineReveal=()=>{const parent=d.parentElement.closest('dialog:not(.r251041-inline-stub)');if(parent&&!parent.open)parent._mfwOpen?.();host._mfwSelectPage(id);const more=wrapper.closest('.mfw-prep-context');if(more)more.open=true;};d._mfwOpen=d._mfwInlineReveal;}
  return true;
 }

  function launcherGroups(host,strip,key,initial=[]){
    if(!strip)return;if(key==='sections:match:more'&&host.closest('dialog[data-mfw-match-prep]')&&matchPrepGroups(host,strip,key))return;const groups=[...initial],inline=[];
    for(const [i,wrapper] of [...strip.children].entries()){
      const d=wrapper.querySelector(':scope > dialog.r24112-dialog'),trigger=wrapper.querySelector(':scope > .r24112-open'),content=d?.querySelector(':scope > .r24112-dialog-content');if(!d||!trigger||!content)continue;
      const id=d.dataset.r24112Key||key+':'+i,title=(wrapper.matches('[data-r246-club]')?'MFW Campus':d.getAttribute('aria-label'))||trigger.textContent.trim().replace(/\s*›\s*$/,'');
      const glyph=wrapper.matches('[data-r246-club]')?'club':wrapper.matches('[data-r246-sponsor]')?'contract':wrapper.matches('[data-r252-academy]')?'development':wrapper.matches('.r2482-finance-link')?'finance':['overview','reports','history','attributes','club','calendar'][i%6];
      const direct=wrapper.matches('.r2482-finance-link')?content.querySelector('[data-r23-act="tab"][data-r23-tab="finance"]'):null;
      if(direct){trigger.remove();wrapper.prepend(direct);d.hidden=true;d.classList.add('r251041-inline-stub');d._mfwOpen=()=>direct.click();groups.push({label:tr('Finanțe','Finances'),icon:'finance',nodes:[wrapper],action:true});continue;}
      if(wrapper.matches('[data-r246-club],#r24-formation,.r24112-identity-tile')||content.querySelector('.r24120-campus-layout,.r24120-tactics-layout')){groups.push({label:title,icon:glyph,nodes:[wrapper],action:true});continue;}
      wrapper.classList.remove('r23-card','r24112-launcher');wrapper.classList.add('r251041-inline-content');trigger.hidden=true;d.classList.add('r251041-inline-stub');d.hidden=true;wrapper.append(...content.childNodes);
      groups.push({id,label:title,icon:glyph,nodes:[wrapper]});inline.push([d,id]);
    }
    if(!groups.some(g=>!g.action))return;
    host.classList.add('r251041-launcher-workspace');makePages(host,groups,key);
    for(const [d,id] of inline){d._mfwInlineReveal=()=>{const parent=d.parentElement.closest('dialog:not(.r251041-inline-stub)');if(parent&&!parent.open)parent._mfwOpen?.();host._mfwSelectPage(id);};d._mfwOpen=d._mfwInlineReveal;}
  }
  function navigationWorkspaces(panel){
    const club=panel.querySelector('[data-r2482-screen="club"]');if(club){const strip=club.querySelector(':scope > .r24112-strip'),main=club.querySelector(':scope > .r24112-main'),identity=club.querySelector(':scope > .r24112-identity-tile');if(strip&&main){
      const story=main.querySelector(':scope > dialog[data-r24112-key="club:story"]'),button=main.querySelector(':scope > .r24112-open');if(story&&button){const wrap=document.createElement('section');wrap.className='r24112-launcher';wrap.append(button,story);strip.prepend(wrap);}
      if(identity)strip.prepend(identity);launcherGroups(club,strip,'club:workspace',[{id:'overview',label:tr('Rezumat','Overview'),icon:'overview',nodes:[main]}]);
      const academy=club.querySelector('[data-r252-academy]'),title=academy?.querySelector(':scope > h2');
      if(title&&academy.querySelector('[data-r251032-pages="academy:workspace"]')){const header=document.createElement('header'),back=document.createElement('button');header.className='mfw-rule3-academy-head';back.type='button';back.className='r23-btn';back.dataset.mfwRule3ClubBack='';back.textContent=tr('← Club','← Club');back.setAttribute('aria-label',tr('Înapoi la secțiunile clubului','Back to club sections'));back.addEventListener('click',()=>{club._mfwSelectPage('overview');club.querySelector(':scope > .r251032-section-rail [aria-selected="true"]')?.focus({preventScroll:true});});header.append(title,back);academy.querySelector('[data-r251032-pages="academy:workspace"]').prepend(header);}}}
    for(const d of panel.querySelectorAll('dialog[data-r24112-key="match:more"],dialog[data-r24112-key="table:sections"],dialog[data-r24112-key="squad:team-actions"]')){const content=d.querySelector(':scope > .r24112-dialog-content'),strip=content?.querySelector(':scope > .r24112-strip');if(strip){d.classList.add('r251032-detail-dialog');launcherGroups(content,strip,'sections:'+d.dataset.r24112Key);}}
  }
  // Split only semantic sibling blocks. Original form and transaction ancestors stay intact.
  function hasPageContent(node) {
    // A heading or explanatory sentence alone is not a destination. Merge it with nearby content.
    if(node.nodeType===3)return false;
    if(node.nodeType!==1||node.matches('h2,h3,summary,script,style,template,[hidden]'))return false;
    if(node.matches('button,a[href],input:not([type=hidden]),select,textarea,canvas,svg,img,video,audio,progress,meter'))return true;
    if(node.matches('table,dl,ul,ol,.r23-event,.r246-invest-row,.r259-staff-row,.r24106-timeline,.r24106-league-summary,.r24121-money-breakdown')&&node.textContent.trim())return true;
    if(node.matches('p:not(.r23-note)')&&node.querySelector('b,strong')&&node.textContent.trim())return true;
    return [...node.childNodes].some(hasPageContent);
  }
  function usefulGroups(groups) {
    const useful=[],pending=[];
    for(const g of groups){
      const prior=useful.at(-1);
      if(g.nodes.some(hasPageContent)){
        if(pending.length)g.nodes.unshift(...pending.splice(0));
        if(prior&&prior.label===g.label)prior.nodes.push(...g.nodes);else useful.push(g);
      }else if(prior)prior.nodes.push(...g.nodes);else pending.push(...g.nodes);
    }
    return useful;
  }
  function semanticGroups(target) {
    const groups=[];let current=null;
    const start=(label,node)=>{current={label,nodes:[]};groups.push(current);if(node)current.nodes.push(node);};
    for(const node of [...target.childNodes]) {
      if(node.nodeType===3&&!node.textContent.trim()){if(current)current.nodes.push(node);continue;}
      if(node.nodeType===1&&node.matches('h2,h3'))start(node.textContent.trim(),node);
      else if(node.nodeType===1&&node.matches('section,details')&&node.querySelector(':scope > h2,:scope > h3,:scope > summary')){start(node.querySelector(':scope > h2,:scope > h3,:scope > summary').textContent.trim(),node);if(node.tagName==='DETAILS'&&hasPageContent(node))node.open=true;}
      else{if(!current)start(tr('Prezentare','Overview'));current.nodes.push(node);}
    }
    return usefulGroups(groups);
  }
  function singleIdentity(d,content) {
    if(!d.parentElement?.matches('.r24112-identity-tile')||!content.querySelector(':scope > .r2411-identity-art')||!content.querySelector(':scope > .r2411-swatches'))return false;
    d.classList.add('mfw-cx-identity-single');
    const headings=[...content.querySelectorAll(':scope > h2')];
    if(headings.length>1&&headings[0].textContent.trim()===d.getAttribute('aria-label'))headings[0].classList.add('mfw-cx-identity-repeat');
    return true;
  }
  // CPX-06C: a recruitment recommendation is part of Squad Analysis, not
  // a new semantic destination. Keep the actual details and player links,
  // put the collapsed recommendation first, and retain one scrolling body.
  function singleSquadAnalysis(d,content) {
    if(d.dataset.r24112Key!=='squad:overview')return false;
    const recommendation=content.querySelector(':scope > [data-cpx-recruitment]');
    if(!recommendation)return false;
    content.prepend(recommendation);
    d.classList.add('mfw-cpx-squad-analysis');
    return true;
  }
  function detailPages(panel) {
    for(const d of panel.querySelectorAll('.r24112-dialog:not(.r24114-profile-dialog):not(.r251041-inline-stub)')){
      const content=d.querySelector(':scope > .r24112-dialog-content');if(d.hasAttribute('data-mfw-match-prep')||d.hasAttribute('data-mfw-live-decisions')||!content||content.classList.contains('r251032-section-layout')||content.querySelector('.r251032-section-layout')||content.querySelector('.r24120-tactics-layout,.r24120-campus-layout'))continue;
      if(singleIdentity(d,content)||singleSquadAnalysis(d,content))continue;
      let target=content;
      const elements=[...content.children];if(elements.length===1&&elements[0].matches('section,div,details')&&!elements[0].matches('.r24112-strip'))target=elements[0];
      const groups=semanticGroups(target);
      // ROUTECX-01: label the actual financial sections, not their long sentences.
      // Keep every original amount, explanatory paragraph and native action.
      if(d.dataset.r24112Key==='finance:detail'&&target.matches('.r24121-finance-details')){
        for(const g of groups){
          const owns=selector=>g.nodes.some(n=>n.nodeType===1&&n.matches(selector));
          if(owns('dl.r24121-money-breakdown[data-r25104-economy]'))Object.assign(g,{id:'recurring',label:tr('Venituri și costuri','Income & costs'),icon:'attributes'});
          else if(owns('dl.r24121-money-breakdown'))Object.assign(g,{id:'due',label:tr('Scadență','Due date'),icon:'finance'});
          else Object.assign(g,{id:'reserve',label:tr('Rezervă','Reserve'),icon:'overview'});
        }
      }
      if(groups.length>1){d.classList.add('r251032-detail-dialog');makePages(target,groups,'detail:'+d.dataset.r24112Key);target.classList.add('r251032-detail-pages');}
    }
    const finance=panel.querySelector('.r24120-finance-layout');if(finance){const summary=finance.querySelector(':scope > .r24120-finance-summary'),ledger=finance.querySelector(':scope > .r24120-finance-ledger');if(summary&&ledger)makePages(finance,[{label:tr('Sold și scadență','Cash & due date'),icon:'finance',nodes:[summary]},{label:tr('Operațiuni','Transactions'),icon:'contract',nodes:[ledger]}],'finance:main');}
    for(const tools of panel.querySelectorAll('.r24120-tactics-tools')){const nav=tools.querySelector(':scope > .r24120-tactics-tabs'),body=tools.querySelector(':scope > .r24120-tactics-body');if(!nav||!body)continue;const host=document.createElement('div'),side=rail(tr('Pregătire','Preparation'));host.className='r251032-section-layout r251032-tactics-sections';host.dataset.r251032Collapsible='';nav.before(host);nav.classList.add('r251032-page-nav');for(const [i,b]of [...nav.children].entries())decorate(b,['profile','club','attributes'][i]);side.append(nav);host.append(side,body);keyboard(nav);}
    for(const layout of panel.querySelectorAll('.r24120-campus-layout')){const side=layout.querySelector('.r24120-campus-side');if(!side)continue;const facility=side.querySelector(':scope > .r24121-facilities'),links=side.querySelector(':scope > .r259-campus-links');if(facility&&links){const rest=[...side.childNodes].filter(n=>n!==facility&&n!==links);makePages(side,[{label:tr('Facilități','Facilities'),icon:'club',nodes:[facility,...rest]},{label:tr('Proiecte și personal','Projects & staff'),icon:'development',nodes:[links]}],'campus:sections');}}
  }
  // UAT07: a deliberate detail open starts at the top. Do not reset nested
  // tables, roster scroll, or the user's scroll when a command re-renders.
  function resetDetailScroll(dialog){
    if(!dialog?.matches('.r251032-detail-dialog'))return;
    const content=dialog.querySelector(':scope > .r24112-dialog-content');
    if(content)content.scrollTop=0;
    for(const body of dialog.querySelectorAll('.r251032-pages-body')){
      if(body.closest('dialog')===dialog&&body.getClientRects().length)body.scrollTop=0;
    }
  }
  // CPX-06E: Academy expands over the Club rail, which also owns native
  // Campus/identity dialogs. Those rail actions are not semantic tab panels.
  // Restore the existing Club overview before revealing any rail-owned target;
  // an Academy target itself must keep its full-width workspace.
  function revealClubRailAction(target) {
    const club=target?.closest?.('[data-r251032-pages="club:workspace"]');
    if(!club?.classList.contains('mfw-rule3-academy-active'))return false;
    const rail=club.querySelector(':scope > .r251032-section-rail');
    if(!rail?.contains(target)||typeof club._mfwSelectPage!=='function')return false;
    club._mfwSelectPage('overview');
    return true;
  }
  function reveal(target) {
    if(!target)return;
    revealClubRailAction(target);
    const chain=[];for(let p=target;p;p=p.parentElement)if(p.hasAttribute?.('data-r251032-page'))chain.unshift(p);
    for(const p of chain)if(p.hidden)p._mfwReveal?.();
  }
  // R25.10.28: on short landscape screens, expose all secondary destinations
  // and list filters without scrolling the rail or cramming the toolbar.
  // The original controls remain authoritative; these menus never write a save.
  function quickMenu(panel,key,title,options,existing=null,enabled=()=>true) {
    const launch=existing||document.createElement('button');launch.type='button';launch.dataset.mfw128Shortcut=key;
    if(!existing){launch.className='r23-btn mfw128-shortcut';launch.setAttribute('aria-label',title);launch.setAttribute('aria-haspopup','dialog');launch.setAttribute('aria-expanded','false');launch.title=title;launch.append(icon(key==='filters'?'filter':'overview'));const caption=document.createElement('span');caption.textContent=title;launch.append(caption);}
    const focusBack=(source)=>{
      const target=launch.isConnected&&launch.getClientRects().length?launch:panel.querySelector(`[data-mfw128-shortcut="${key}"]`);
      if(target?.getClientRects().length){target.focus({preventScroll:true});return;}
      if(source?.isConnected&&source.getClientRects().length){source.focus({preventScroll:true});return;}
      // Desktop list -> non-list Market route can rebuild the rail.
      // Restore focus to the actual new visible source, not a detached button.
      const id=source?.dataset.mfwCx1Option;
      if(id){const replacement=[...panel.querySelectorAll('[data-mfw-cx1-option]')].find(b=>b.dataset.mfwCx1Option===id&&b.getClientRects().length);replacement?.focus({preventScroll:true});}
    };
    launch.addEventListener('click',()=>{
      if(!enabled()||!launch.isConnected||panel.querySelector('dialog.mfw128-menu[open]'))return;
      const available=options().filter(x=>x.button?.isConnected&&!x.button.hidden);
      // CX-NAV-01: groups are presentation only, not additional navigation levels.
      const mainGroups=[{label:tr('Sport','Sport'),ids:['home','match','squad','table']},{label:tr('Club','Club'),ids:['market','finance','club','messages']},{label:tr('Administrare','Administration'),ids:['export','settings','close']}];
      const known=new Set(mainGroups.flatMap(g=>g.ids));
      const entries=key==='main'?mainGroups.flatMap((g,i)=>[...g.ids.map(id=>available.find(e=>e.id===id)).filter(Boolean),...(i===2?available.filter(e=>!known.has(e.id)):[])].map((e,j)=>({...e,group:g.label,navColumn:i+1,navRow:j+2}))):available;
      if(!entries.length)return;
      const d=document.createElement('dialog');d.className='mfw128-menu mfw-cx1-menu';d.dataset.mfwCx1Menu=key;d.setAttribute('aria-label',title);
      const route=panel.querySelector('.r2482-screen[data-mfw-route-cx]')?.dataset.mfwRouteCx;if(key!=='main'&&route)d.dataset.mfwRouteCx=route;
      const head=document.createElement('header'),h=document.createElement('h2'),back=document.createElement('button');h.textContent=title;back.type='button';back.className='r23-btn';back.textContent=tr('Închide','Close');const cue=document.createElement('small');cue.className='mfw-cx5-menu-cue';cue.textContent=String(entries.length);cue.setAttribute('aria-hidden','true');head.append(h,cue,back);d.append(head);
      const grid=document.createElement('div');grid.className='mfw128-menu-grid mfw-cx1-menu-list';grid.dataset.mfwDensityMenu='vertical';if(key==='main')grid.dataset.mfwNavGrouped='';grid.setAttribute('role','group');grid.setAttribute('aria-label',title+' · '+entries.length);d.append(grid);let chosen=null,lastGroup=null;
      function updateCue(){const above=grid.scrollTop>2,below=grid.scrollTop+grid.clientHeight<grid.scrollHeight-2;cue.textContent=String(entries.length)+(above?' ↑':'')+(below?' ↓':'');cue.title=tr('Destinații; derulează lista pentru toate opțiunile','Destinations; scroll the list for all options');}
      grid.addEventListener('scroll',updateCue,{passive:true});keyboard(grid);
      if(key==='main')grid.addEventListener('keydown',e=>{
        if(!['ArrowLeft','ArrowRight'].includes(e.key)||getComputedStyle(grid).display!=='grid')return;
        const current=document.activeElement;if(!current?.matches('[data-mfw-nav-column][data-mfw-nav-row]'))return;
        const column=Number(current.dataset.mfwNavColumn)+(e.key==='ArrowRight'?1:-1),row=Number(current.dataset.mfwNavRow);
        const candidates=[...grid.querySelectorAll('button:not(:disabled)')].filter(b=>Number(b.dataset.mfwNavColumn)===column);
        if(!candidates.length)return;
        const next=candidates.sort((a,b)=>Math.abs(Number(a.dataset.mfwNavRow)-row)-Math.abs(Number(b.dataset.mfwNavRow)-row))[0];
        e.preventDefault();next.focus({preventScroll:true});showInRail(grid,next);
      });
      for(const entry of entries){if(entry.group&&entry.group!==lastGroup){const group=document.createElement('h3');group.className='mfw-cx2-menu-group';group.textContent=entry.group;if(entry.navColumn){group.style.gridColumn=String(entry.navColumn);group.style.gridRow='1';group.dataset.mfwNavColumn=String(entry.navColumn);}grid.append(group);lastGroup=entry.group;}const source=entry.button,b=document.createElement('button');b.type='button';b.className='r23-btn mfw128-option';b.disabled=source.disabled;b.dataset.mfw128Option=entry.id;if(entry.navColumn){b.dataset.mfwNavColumn=String(entry.navColumn);b.dataset.mfwNavRow=String(entry.navRow);b.style.gridColumn=String(entry.navColumn);b.style.gridRow=String(entry.navRow);}const label=document.createElement('span');label.textContent=entry.label;const glyph=source.querySelector('svg');if(glyph){const copy=glyph.cloneNode(true);copy.setAttribute('aria-hidden','true');b.append(copy);}else b.append(icon(entry.id==='rail-toggle'?'menu':'overview'));b.append(label);const end=document.createElement('i');end.setAttribute('aria-hidden','true');end.textContent=entry.selected?'✓':'›';b.append(end);if(entry.selected){b.dataset.selected='true';b.setAttribute('aria-current','true');}grid.append(b);b.addEventListener('click',()=>{if(source.disabled||!source.isConnected)return;chosen=source;d.close();source.click();if(key==='main')return;root.requestAnimationFrame(()=>{const dialogs=[...panel.querySelectorAll('dialog[open]')].filter(x=>x!==d),top=dialogs.at(-1);if(top)top.addEventListener('close',()=>{if(!panel.querySelector('dialog[open]'))focusBack(source);},{once:true});else focusBack(source);});});}
      back.addEventListener('click',()=>d.close());d.addEventListener('close',()=>{d.remove();launch.setAttribute('aria-expanded','false');if(!chosen)focusBack();});if(key==='main'){/* UI-01: show the running release so players can report it. */const release=document.querySelector('meta[name="mf-release"]')?.content;if(release){const v=document.createElement('small');v.className='mfw-cx1-version';v.dataset.mfwRelease=release;v.textContent=release;v.title=tr('Versiune','Version')+' '+release;v.setAttribute('aria-label',tr('Versiune','Version')+' '+release);head.insertBefore(v,cue);}}panel.append(d);launch.setAttribute('aria-expanded','true');d.showModal();const first=grid.querySelector('[data-selected=true]:not(:disabled)')||grid.querySelector('button:not(:disabled)')||back;first.focus({preventScroll:true});root.requestAnimationFrame(()=>{if(!d.open)return;if(grid.contains(first))showInRail(grid,first);updateCue();});
    });return launch;
  }
  // TRX-01: internal routes stay usable as contextual filters. Only three
  // permanent navigation commands are rendered for a current career.
  function trxGroup(route){
    if(['sell','loans'].includes(route))return 'sell';
    if(['negotiations','history','reports'].includes(route))return 'activity';
    return 'buy';
  }
  function trxPrimaryNavigation(screen,rail,menu,entries){
    const routes=entries.filter(e=>e.button.hasAttribute('data-r24-view'));
    const active=routes.find(e=>e.selected),group=trxGroup(active?.id);
    const nav=document.createElement('nav');nav.className='mfw-trx-primary';nav.setAttribute('aria-label',tr('Transferuri','Transfers'));
    const has=id=>routes.some(e=>e.id===id);
    const labels={club:tr('Cluburi','Clubs'),free:tr('Liberi','Free agents'),watch:tr('Urmăriți','Watchlist'),scouting:tr('Observare','Scouting'),loans:tr('Împrumuturi','Loans'),history:tr('Istoric','History'),negotiations:tr('Negocieri','Negotiations'),reports:tr('Rapoarte','Reports')};
    const primary=[['buy',has('all')?'all':'club',tr('Cumpără','Buy')],['sell','sell',tr('Vinde','Sell')],['activity',has('negotiations')?'negotiations':'history',tr('Activitate','Activity')]];
    for(const [id,route,label] of primary){
      const b=document.createElement('button');b.type='button';b.className='r23-btn';b.dataset.r23Act='market-view';b.dataset.mfwTrxPrimary=id;b.dataset.mfwTrxRoute=route;b.setAttribute('aria-pressed',String(group===id));b.textContent=label;nav.append(b);
      if(group!==id)continue;
      for(const entry of routes.filter(e=>trxGroup(e.id)===id&&e.id!==route)){
        const sub=document.createElement('button');sub.type='button';sub.className='r23-btn mfw-trx-subroute';sub.dataset.r23Act='market-view';sub.dataset.mfwTrxRoute=entry.id;sub.dataset.mfwTrxSubroute=entry.id;sub.setAttribute('aria-pressed',String(entry.selected));sub.disabled=entry.button.disabled;sub.textContent=labels[entry.id]||entry.label;sub.title=entry.label;nav.append(sub);
      }
    }
    nav.style.setProperty('--mfw-trx-count',String(nav.children.length));
    screen.dataset.mfwTrx=group;rail.removeAttribute('data-mfw-cx1-drawer');rail.querySelector(':scope > [data-r251032-toggle]')?.setAttribute('hidden','');
    rail.prepend(nav);menu.classList.add('mfw-trx-context');
    const activeFilters=[...screen.querySelectorAll('.r24114-list-toolbar [data-r23-market-filter],.r24114-list-toolbar [data-r24104-market-goal]')].some(s=>s.value!=='all');
    if(activeFilters){menu.dataset.mfwTrxFiltered='';menu.querySelector('span').textContent=tr('Detalii •','Details •');}
  }
  // UCX-01: use the actual page/action controls in a single bounded rail.
  // Never clone a club action, form, modal, or finance record.
  function compactCenterRail(screen,rail,page){
    if(!['club','finance'].includes(page)||!screen.querySelector('[data-mfw-center-current]'))return false;
    const host=rail.parentElement,nav=rail.querySelector(':scope > .r251032-page-nav');
    if(!nav||!nav.children.length)return false;
    const detail=page==='finance'?screen.querySelector('[data-mfw-finance-detail]'):null;
    // The current Club and Finance centers fit within eight useful entries.
    // If a future version has more, retain the existing grouped menu until
    // those destinations have been deliberately reorganized.
    if(nav.children.length+(detail?1:0)>8)return false;
    if(detail){
      const wrap=document.createElement('div');wrap.className='r251041-rail-action';
      detail.textContent=tr('Detalii','Details');decorate(detail,'finance',tr('Scadență, costuri și rezervă','Due date, costs & reserve'));
      wrap.append(detail);nav.append(wrap);
    }
    for(const entry of nav.children){
      const b=entry.matches('button')?entry:entry.querySelector(':scope > button');if(!b)continue;
      const id=b.dataset.r251032PageButton||b.dataset.r23Tab||entry.querySelector(':scope > dialog')?.dataset.r24112Key||(b.hasAttribute('data-mfw-finance-detail')?'finance:detail':'action');
      b.dataset.mfwCx1Option=id;
      let label=null;
      if(page==='finance')label=id==='0'?tr('Sold','Cash'):id==='1'?tr('Operațiuni','Transactions'):id==='finance:detail'?tr('Detalii','Details'):null;
      else if(id==='overview')label=tr('Rezumat','Overview');
      else if(id==='club:story')label=tr('Palmares','Honours');
      else if(entry.matches('[data-r246-club]'))label='Campus';
      else if(entry.matches('.r24112-identity-tile'))label=tr('Identitate','Identity');
      else if(id.includes('academy')||id.includes('r252-academy'))label=tr('Academie','Academy');
      else if(id.includes('sponsor'))label=tr('Sponsori','Sponsors');
      else if(b.dataset.r23Tab==='finance')label=tr('Finanțe','Finance');
      if(label){const span=b.querySelector('.r251032-nav-label,.r24112-nav-label');if(span)span.textContent=label;else b.textContent=label;}
    }
    host.dataset.mfwCenterRail=page;rail.dataset.mfwCenterDirect='';
    delete host.dataset.r251032Collapsible;host.classList.remove('r251032-collapsed');
    rail.removeAttribute('data-mfw-cx1-drawer');rail.querySelector(':scope > [data-r251032-toggle]')?.setAttribute('hidden','');
    nav.style.setProperty('--mfw-center-count',String(nav.children.length));
    return true;
  }
  function compactShortcuts(panel){
    const screen=panel.querySelector('.r2482-screen');if(!screen)return;
    const page=screen.dataset.r2482Screen;
    const rail=page==='market'?screen.querySelector(':scope > .r251032-market-rail'):page==='club'?screen.querySelector(':scope > .r251032-section-rail'):page==='finance'?screen.querySelector('[data-r251032-pages="finance:main"] > .r251032-section-rail'):null;
    if(rail&&compactCenterRail(screen,rail,page))return;
    if(rail&&!rail.querySelector(':scope > [data-mfw128-shortcut]')){
      const toggle=rail.querySelector(':scope > [data-r251032-toggle]');if(toggle){const title=tr('Secțiuni','Sections');const entries=()=>[...rail.querySelectorAll(':scope > .r251032-page-nav > button, :scope > .r251032-market-nav > button, :scope > .r251041-rail-action > button, :scope > .r251032-page-nav > .r251041-rail-action > button, :scope > .r251032-market-nav > .r251041-rail-action > button')].map((button,i)=>{const id=button.dataset.r24View||button.dataset.r251032PageButton||button.dataset.r23Tab||button.parentElement.querySelector(':scope > dialog')?.dataset.r24112Key||'action-'+i;button.dataset.mfwCx1Option=id;return {button,id,label:button.getAttribute('aria-label')||button.title||button.textContent.trim(),selected:button.getAttribute('aria-selected')==='true'||button.getAttribute('aria-pressed')==='true'};});entries();const grouped=()=>{const all=entries();if(page==='club'){return all.map(entry=>({...entry,group:entry.id==='overview'||entry.id.includes('identity')||entry.id.includes('story')?tr('Club și palmares','Club & honours'):entry.id.includes('finance')||entry.id.includes('sponsor')?tr('Finanțe și comercial','Finance & commercial'):tr('Infrastructură și personal','Facilities & staff')})).sort((a,b)=>{const order=[tr('Club și palmares','Club & honours'),tr('Infrastructură și personal','Facilities & staff'),tr('Finanțe și comercial','Finance & commercial')];return order.indexOf(a.group)-order.indexOf(b.group);});}if(page!=='market')return all;const order=[{ids:['all','club','free'],label:tr('Caută jucători','Find players')},{ids:['negotiations','sell','loans','history'],label:tr('Tranzacții','Deals')},{ids:['scouting','watch','reports'],label:tr('Observare','Scouting')}];const used=new Set(),out=[];for(const g of order)for(const id of g.ids){const entry=all.find(e=>e.id===id);if(entry){used.add(entry);out.push({...entry,group:g.label});}}for(const entry of all)if(!used.has(entry))out.push({...entry,group:tr('Instrumente','Tools')});return out;};const trx=page==='market'&&!!rail.querySelector('[data-mfw-trx-navigation]');const contextual=()=>{const list=grouped();if(!trx)return list;
        const tools=list.filter(e=>!e.button.hasAttribute('data-r24-view'));
        // Only genuine filtering remains optional. Column headings own all sort commands.
        for(const [id,selector] of [['position','[data-r23-market-filter]'],['goal','[data-r24104-market-goal]']]){
          const select=screen.querySelector('.r24114-list-toolbar '+selector),button=select?.nextElementSibling;
          if(button?.classList.contains('r251031-picker-trigger'))tools.push({button,id,label:button.getAttribute('aria-label')||button.textContent.trim(),group:tr('Selecție opțională','Optional selection')});
        }
        return tools;
      };const menu=quickMenu(panel,'sections',trx?tr('Detalii','Details'):title,contextual);
      if(page==='market'&&!trx){
        const active=entries().find(e=>e.selected);
        if(active){const label=document.createElement('span');label.className='mfw-desktop-market-current';label.textContent=active.label;label.setAttribute('aria-hidden','true');menu.append(label);menu.dataset.mfwDesktopMarketCurrent=active.id;menu.title=title+' · '+active.label;menu.setAttribute('aria-label',menu.title);}
      }
      rail.classList.add('mfw128-section-shortcuts');rail.dataset.mfwCx1Drawer='';toggle.before(menu);if(trx)trxPrimaryNavigation(screen,rail,menu,entries());}
    }
    if(!['squad','market'].includes(page)||screen.hasAttribute('data-mfw-trx')||screen.hasAttribute('data-mfw-sqx'))return;
    const toolbar=screen.querySelector('.r24114-list-toolbar'),group=toolbar?.querySelector(':scope > .r251041-inline-filters');if(!group||group.querySelectorAll('.r251031-picker-trigger').length<2||toolbar.querySelector('[data-mfw128-shortcut="filters"]'))return;
    const menu=quickMenu(panel,'filters',tr('Filtre și ordine','Filters & sort'),()=>[...group.querySelectorAll('.r251031-picker-trigger')].map((button,i)=>({button,id:'filter-'+i,label:button.getAttribute('aria-label')||button.textContent.trim()})));
    const fields=[...group.querySelectorAll('select')],summary=fields.map(s=>s.selectedOptions[0]?.textContent).filter(Boolean).join(' · ');
    if(summary){menu.title=tr('Filtre și ordine','Filters & sort')+': '+summary;menu.setAttribute('aria-label',menu.title);}
    if(fields.some(s=>s.selectedIndex>0)){menu.querySelector('span').textContent=tr('Filtre active','Active filters');menu.dataset.mfw128Active='true';}
    group.dataset.mfw128FilterSource='';group.before(menu);
  }
  // ROUTECX-01: follow the actual rendered management route into its native
  // descendants (including competition:choose and nested staff/facility cards).
  // Do not infer the section from a dialog key prefix, or touch Match / founding.
  function markRouteCX(panel){
    const screen=panel.querySelector('.r2482-screen[data-r2482-screen]'),key=screen?.dataset.r2482Screen;
    if(!['squad','market','finance','table','club','messages'].includes(key))return;
    screen.dataset.mfwRouteCx=key;
    for(const d of screen.querySelectorAll('dialog.r24112-dialog:not(.r251041-inline-stub)')){
      if(d.closest('[data-mfw-match-prep],.mfw109-room,dialog[data-r24112-key^="match:"]'))continue;
      d.dataset.mfwRouteCx=key;
      for(const layout of d.querySelectorAll('.r251032-section-layout')){
        if(layout.closest('dialog')!==d||!layout.querySelector(':scope > .r251032-section-rail'))continue;
        layout.dataset.mfwRouteDetailLayout='';
      }
    }
  }
  function enhance(panel) {markedPages(panel);profileTabs(panel);filters(panel);navigationWorkspaces(panel);detailPages(panel);sync();compactShortcuts(panel);markRouteCX(panel);}
  root.addEventListener('storage',e=>{if(e.key===preferenceKey||e.key===sectionPreferenceKey){preference=null;sectionPreference=null;sync();}});
  root.addEventListener('resize',scheduleSync,{passive:true});
  root.MFWWorkspace=Object.freeze({career,enhance,reveal,sync,rememberScroll,resetDetailScroll,reset:()=>{selections.clear();scrollPositions.clear();root.MFWAdaptive?.reset();},preferenceKey});
})(globalThis);
