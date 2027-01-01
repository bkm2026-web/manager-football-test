/* Preview 10: read-only presentation of recorded career data. */
(function(root){
 'use strict';
 const arr=v=>Array.isArray(v)?v:[], num=v=>typeof v==='number'&&Number.isFinite(v)?v:null;
 const text=v=>typeof v==='string'?v:'';
 function snapshot(S){if(!S?.club)return null;
  const trophies=arr(S.trophies).filter(t=>t&&text(t.title)).map(t=>({title:t.title,season:num(t.season)}));
  const seasons=arr(S.history).filter(h=>h&&num(h.season)!==null).map(h=>({season:h.season,position:num(h.pos),points:num(h.pts),division:num(h.div),move:text(h.move)})).sort((a,b)=>b.season-a.season);
  const players=Object.values(S.rec?.sc||{}).filter(p=>p&&text(p.name)).map(p=>({name:p.name,apps:num(p.apps),goals:num(p.goals)}));
  const goals=players.filter(p=>p.goals>0).sort((a,b)=>b.goals-a.goals).slice(0,10), appearances=players.filter(p=>p.apps>0).sort((a,b)=>b.apps-a.apps).slice(0,10);
  const manager=arr(S.managerCareer?.honours).filter(h=>h&&text(h.trophy)).map(h=>({season:num(h.season),club:text(h.club),country:text(h.country),title:h.trophy})).sort((a,b)=>(b.season??0)-(a.season??0));
  const countries=new Map();for(const t of [...arr(S.teams),...arr(S.foreign)]){if(!t)continue;const country=text(t.country)||text(t.cc);if(country)countries.set(country,(countries.get(country)||0)+1);}
  const world=Array.from(countries,([country,count])=>({country,count})).sort((a,b)=>a.country.localeCompare(b.country));
  const win=S.rec?.bigWin,att=S.rec?.maxAtt;
  return {trophies,seasons,goals,appearances,manager,world,win:win?{my:num(win.my),op:num(win.op),opponent:text(win.opp),season:num(win.season)}:null,attendance:att?{count:num(att.n),opponent:text(att.opp),season:num(att.season)}:null};
 }
 root.MFLegacy=Object.freeze({snapshot});if(typeof render!=='function')return;
 const tr=(ro,en)=>root.MFI18n?.getLanguage()==='en'?en:ro;
 const el=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!=null)n.textContent=String(value);return n;};
 const fmt=v=>v==null?'—':String(v), season=v=>'S'+fmt(v);
 function group(title,rows){const d=el('details','mf-legacy-group');d.append(el('summary','',title+' · '+rows.length));if(!rows.length)d.append(el('p','note',tr('Nicio înregistrare disponibilă.','No recorded data.')));else {let offset=0;const more=el('button','btn ghost small',tr('Mai multe','Show more'));more.type='button';const append=()=>{for(const r of rows.slice(offset,offset+5))d.insertBefore(el('p','mf-legacy-row',r),more);offset+=5;more.hidden=offset>=rows.length;};d.append(more);more.addEventListener('click',append);d.addEventListener('toggle',()=>{if(d.open&&!offset)append();});}return d;}
 function build(s,world){const section=el('section','panel mf-legacy');section.dataset.mfLanguage='';section.append(el('h2','',world?tr('Explorarea lumii','World explorer'):tr('Patrimoniul carierei','Football legacy')));
  if(world){section.append(group(tr('Cluburi înregistrate după țară/cod','Recorded clubs by country/code'),s.world.map(r=>r.country+' · '+r.count)));}
  else{section.append(group(tr('Sala trofeelor','Trophy room'),s.trophies.map(t=>season(t.season)+' · '+t.title)),group(tr('Cronologia clubului','Club timeline'),s.seasons.map(h=>`${season(h.season)} · L${fmt(h.division)} · #${fmt(h.position)} · ${fmt(h.points)} pts${h.move==='up'?' ↑':h.move==='down'?' ↓':''}`)),group(tr('Golgheteri înregistrați','Recorded top scorers'),s.goals.map(p=>p.name+' · '+fmt(p.goals))),group(tr('Recorduri de apariții','Appearance leaders'),s.appearances.map(p=>p.name+' · '+fmt(p.apps))),group(tr('Recordurile clubului','Club records'),[s.win?`${tr('Victorie record','Record win')}: ${fmt(s.win.my)}–${fmt(s.win.op)} · ${s.win.opponent} · ${season(s.win.season)}`:null,s.attendance?`${tr('Spectatori','Attendance')}: ${fmt(s.attendance.count)} · ${s.attendance.opponent} · ${season(s.attendance.season)}`:null].filter(Boolean)),group(tr('Palmaresul managerului','Manager honours'),s.manager.map(h=>`${season(h.season)} · ${h.club} · ${h.title}`)));}
  section.append(el('p','note',tr('Date înregistrate în salvare. Panoul nu editează palmaresul; istoricul clubului afișează mandatul curent.','Recorded save data. Read-only; club history covers the current tenure.')));return section;
 }
 function decorate(){const view=document.getElementById('view');if(!view)return;view.querySelectorAll('.mf-legacy').forEach(n=>n.remove());if(!state)return;const world=tab==='liga'&&current173('liga')==='world',club=tab==='club'&&['istoric','patrimoniu'].includes(current173('club'));if(!world&&!club)return;const s=snapshot(state);if(s)view.append(build(s,world));}
 const previous=render;render=function(...args){const result=previous.apply(this,args);try{decorate();}catch(e){console.warn('MF Legacy:',e);}return result;};
})(window);
