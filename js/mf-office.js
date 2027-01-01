/* Preview 6: read-only career overview; preferences are independent of saves. */
(function(root){
 'use strict';
 const key='mf.office.modules.v1', ids=['club','finance','squad','inbox','history','world','match','simulation'];
 const normalize=v=>Array.isArray(v)?ids.filter(k=>v.includes(k)):ids.slice();
 let chosen=ids.slice();try{chosen=normalize(JSON.parse(root.localStorage.getItem(key)));}catch(_){}
 const set=v=>{chosen=normalize(v);try{root.localStorage.setItem(key,JSON.stringify(chosen));}catch(_){}return chosen.slice();};
 const snapshot=S=>({season:S.season,balance:S.club.budget,capacity:S.club.capacity,confidence:S.board?.conf,players:S.squad.length,injuries:S.squad.filter(p=>p.inj).length,contracts:S.squad.filter(p=>!p.loanIn&&p.cy<=1).length,unread:(S.inbox||[]).filter(m=>m.unread).length,history:(S.history||[]).slice(0,5).map(h=>({season:h.season,pos:h.pos,move:h.move,cup:!!h.cupW}))});
 root.MFOffice=Object.freeze({key,ids:Object.freeze(ids),normalize,set,get:()=>chosen.slice(),snapshot});
 if(typeof render!=='function')return;
 const en=()=>root.MFI18n?.getLanguage()==='en';
 const tr=(ro,english)=>en()?english:ro;
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=String(text);return n;};
 function link(t,v,label){if(t==='joc'&&v==='instrumente-pro'){const b=el('button','btn ghost small',label);b.type='button';b.dataset.mfToolsOpen='';return b;}const route=infoRoute(t,v);if(!route)return null;const a=el('a','mf-office-link',label);a.href=infoHref(route);a.dataset.infoRoute='';return a;}
 function decorate(){const view=document.getElementById('view');if(!view||!state||tab!=='meci'||current173('meci')!=='home'||state.live||state.seasonOver||state.fired)return;
  view.querySelector('.mf-office')?.remove();const s=snapshot(state),section=el('section','panel mf-office');section.dataset.mfLanguage='';
  const header=el('div','mf-office-head');header.append(el('div','eyebrow','MANAGER\u2019S OFFICE'),el('h2','',tr('Biroul managerului','Manager’s office')),el('p','note',`${teamName(0)} · ${tr('Sezon','Season')} ${s.season}`));section.append(header);
  const grid=el('div','mf-office-grid');const modules=[
   ['club',tr('Club și stadion','Club & stadium'),`${Number.isFinite(s.capacity)?s.capacity.toLocaleString(): '—'} ${tr('locuri','seats')} · ${tr('Conducere','Board')}: ${Number.isFinite(s.confidence)?Math.round(s.confidence)+'%':'—'}`, [['club','facilitati',tr('Infrastructură','Facilities')],['club','setari',tr('Identitatea clubului','Club identity')]]],
   ['finance',tr('Finanțe','Finances'),(root.MFMoney?.display(s.balance,moneyEUR(s.balance))??money(s.balance))+' · '+(en()?root.MFI18n.translate(economyLabelMF31()):economyLabelMF31()),[['club','finante-detaliate',tr('Registru financiar','Financial ledger')],['club','responsabilitati',tr('Mandatul staffului','Staff mandate')]]],
   ['squad',tr('Lot și contracte','Squad & contracts'),`${s.players} ${tr('jucători','players')} · ${s.injuries} ${tr('accidentați','injured')} · ${s.contracts} ${tr('contracte expiră','contracts expiring')}`,[['lot','jucatori',tr('Lot principal','First team')],['lot','contracte',tr('Contracte','Contracts')]]],
   ['inbox',tr('Mesaje și decizii','Inbox & decisions'),`${s.unread} ${tr('mesaje necitite','unread messages')}`,[['mesaje','actiuni',tr('De rezolvat','Actions required')],['mesaje','istoric',tr('Corespondență','Correspondence')]]],
   ['history',tr('Istorie și legende','History & legends'),s.history.length? s.history.map(h=>`S${h.season}: #${h.pos??'—'}`).join(' · '):tr('Niciun sezon înregistrat','No recorded seasons'),[['club','istoric',tr('Palmares','Trophy room')],['club','patrimoniu',tr('Patrimoniu și legende','Heritage & legends')]]],
   ['world',tr('Lumea fotbalului','Football world'),en()?root.MFI18n.translate(activeCountry):activeCountry,[['liga','ext',tr('Ligi străine','Foreign leagues')],['liga','world',tr('Fotbal mondial','World football')]]],
   ['match',tr('Centrul de meci','Match centre'),tr('Raport, tactică și analiză','Report, tactics and analysis'),[['meci','raport',tr('Raport de meci','Match report')],['meci','tactica',tr('Tactică','Tactics')]]],
   ['simulation','PRO Simulation',root.MFStudio?.hasAdvanced?.()?tr('Acces activ','Access active'):tr('Verifică accesul în magazin','Check access in store'),[['joc','instrumente-pro',tr('Instrumente PRO','PRO tools')],['club','responsabilitati',tr('Delegare staff','Staff delegation')]]]
  ];
  for(const [id,title,value,links] of modules){if(!chosen.includes(id))continue;const card=el('article','mf-office-card');card.dataset.mfOfficeModule=id;card.append(el('h3','',title),el('p','mf-office-value',value));for(const args of links){const a=link(...args);if(a)card.append(a);}grid.append(card);}const compact=el('details','mf-office-disclosure');compact.append(el('summary','',tr('Biroul managerului · deschide modulele','Manager’s office · open modules')),grid);compact.open=!(root.matchMedia?.('(max-width: 700px)').matches);section.append(compact);
  const settings=el('details','mf-office-settings');settings.append(el('summary','',tr('Personalizează biroul','Customize office')));const options=el('div','mf-office-options');for(const [id,title] of modules){const label=el('label');const input=el('input');input.type='checkbox';input.checked=chosen.includes(id);input.addEventListener('change',()=>{set(input.checked?[...chosen,id]:chosen.filter(k=>k!==id));decorate();view.querySelector('.mf-office-settings').open=true;view.querySelector(`[data-office-module="${id}"]`)?.focus();});input.dataset.officeModule=id;label.append(input,document.createTextNode(title));options.append(label);}const reset=el('button','btn ghost small',tr('Resetează','Reset'));reset.type='button';reset.addEventListener('click',()=>{set(ids);decorate();view.querySelector('.mf-office-settings').open=true;});settings.append(options,reset);section.append(settings);view.append(section);root.MFLivingClub?.refresh?.();
 }
 const previous=render;render=function(...args){const result=previous.apply(this,args);try{decorate();}catch(e){console.warn('MF Office:',e);}return result;};
})(window);
