/* MFW RPG-01: cardul „Progres” din Acasă și fereastra de detalii. Doar afișare; nu trimite comenzi. */
(function(root){
'use strict';
const C=()=>root.MFR23Career,R=()=>root.MFWRPG;
const en=()=>root.MFI18n?.getLanguage?.()==='en';
const tr=(ro,e)=>en()?e:ro;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=n=>Number(n||0).toLocaleString(en()?'en-GB':'ro-RO');
let last=null;
const api=()=>{const c=C();return c&&{seasonNumber:c.seasonNumber,seasonPlayers:c.seasonPlayers,user:c.user,summary:c.summary,finance:c.finance,managerProfile:c.managerProfile};};
function view(s){try{const a=api(),r=R();return a&&r?r.view(a,s,en()):null;}catch(e){return null;}}
const bar=(pct,label)=>`<span class="mfw-rpg-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"${label?` aria-label="${esc(label)}"`:''}><i style="width:${Math.max(0,Math.min(100,pct))}%"></i></span>`;
const roleLabel=r=>({GK:tr('Portar','GK'),DEF:tr('Fundaș','DEF'),MID:tr('Mijlocaș','MID'),FWD:tr('Atacant','FWD')})[r]||r;

// Cardul din Acasă. Apare doar pentru carierele cu RPG activ; altfel nu întoarce nimic.
function tile(s){
 const v=s?.rpgVersion===1?view(s):null;if(!v)return '';
 last=s;
 const done=v.missions.filter(m=>m.done).length;
 const top=v.players[0];
 return `<button type="button" class="r23-btn mfw-rpg-strip" data-mfw-rpg-open aria-haspopup="dialog"><span class="mfw-rpg-strip-level" aria-hidden="true">${v.club.level}</span><span class="mfw-rpg-strip-text"><b>${tr('Progres','Progress')} · ${tr('club niv.','club lv')} ${v.club.level}</b><small>${tr('Misiuni','Missions')} ${done}/3 · ${esc(v.manager.rank)}${top?` · ★ ${esc(top.name)} ${tr('niv.','lv')} ${top.level}`:''}</small>${bar(v.club.pct)}</span><i aria-hidden="true">›</i></button>`;
}

function missionRow(m){
 const value=m.id==='rank'?(m.value===null?'—':m.value+'/'+m.target):m.id==='wages'?(m.done?tr('fără restanțe','no arrears'):tr('restanțe','arrears')):num(m.value)+'/'+num(m.target);
 return `<li class="mfw-rpg-mission" data-done="${m.done}"><span class="mfw-rpg-check" aria-hidden="true">${m.done?'✓':'○'}</span><span class="mfw-rpg-mission-text"><b>${esc(m.text)}</b><small>${esc(value)} · +${m.xp} XP ${tr('club','club')}</small>${bar(m.pct)}</span></li>`;
}
function playerRow(p){
 const traits=p.traits.map(t=>`<span class="mfw-rpg-trait" data-unlocked="${t.unlocked}" title="${esc(t.text)}">${t.unlocked?'':'🔒 '}${esc(t.name)}${t.unlocked?'':' · '+tr('niv.','lv')+' '+t.level}</span>`).join('');
 return `<li class="mfw-rpg-player"><div class="mfw-rpg-player-head"><span class="mfw-rpg-level" aria-label="${tr('Nivel','Level')} ${p.level}">${p.level}</span><span class="mfw-rpg-player-name"><b>${esc(p.name)}</b><small>${esc(roleLabel(p.role))} · ${p.age} ${tr('ani','y')}${p.gained>0?` · <em>▲ +${p.gained} ${tr('sezonul acesta','this season')}</em>`:''}</small></span><small class="mfw-rpg-xp">${p.max?tr('maxim','max'):num(p.xp-p.from)+'/'+num(p.to-p.from)+' XP'}</small></div>${bar(p.pct,tr('Progres spre nivelul următor','Progress to next level'))}<div class="mfw-rpg-traits">${traits}</div></li>`;
}
function body(v){
 const hist=v.history.slice(0,5).map(h=>`<li><b>S${h.season}</b> · ${h.rank?tr('locul','rank')+' '+h.rank:'—'}${h.tier?' · D'+h.tier:''} · ${h.missions.length}/3 ${tr('misiuni','missions')} · +${num(h.xp)} XP</li>`).join('');
 const players=v.players;
 return `<header class="mfw-rpg-head"><h2 id="mfw-rpg-title">${tr('Progres','Progress')} · ${tr('sezonul','season')} ${v.season}</h2><button type="button" class="r23-btn ghost" data-mfw-rpg-close>${tr('Închide','Close')}</button></header>
 <div class="mfw-rpg-levels">
  <section class="mfw-rpg-card"><small>${tr('Manager','Manager')}</small><strong>${tr('Nivel','Level')} ${v.manager.level}</strong><span>${esc(v.manager.rank)}</span>${bar(v.manager.pct)}<small>${v.manager.max?tr('Nivel maxim','Max level'):num(v.manager.xp-v.manager.from)+'/'+num(v.manager.to-v.manager.from)+' XP'}</small></section>
  <section class="mfw-rpg-card"><small>${tr('Club','Club')}</small><strong>${tr('Nivel','Level')} ${v.club.level}</strong><span>+${num(v.club.seasonXp)} XP ${tr('în sezonul curent','this season')}</span>${bar(v.club.pct)}<small>${v.club.max?tr('Nivel maxim','Max level'):num(v.club.xp-v.club.from)+'/'+num(v.club.to-v.club.from)+' XP'}</small></section>
 </div>
 <section class="mfw-rpg-section"><h3>${tr('Misiunile sezonului','Season missions')}</h3><ul class="mfw-rpg-missions">${v.missions.map(missionRow).join('')}</ul><p class="mfw-rpg-note">${tr('Misiunile se verifică la finalul sezonului. Clubul primește XP și pentru fiecare punct din campionat, promovare și titlu.','Missions are checked at the end of the season. The club also earns XP for every league point, promotion and title.')}</p></section>
 <section class="mfw-rpg-section"><h3>${tr('Jucători','Players')}</h3><ul class="mfw-rpg-players">${players.slice(0,8).map(playerRow).join('')}</ul>${players.length>8?`<details class="mfw-rpg-more"><summary>${tr('Tot lotul','Whole squad')} (${players.length})</summary><ul class="mfw-rpg-players">${players.slice(8).map(playerRow).join('')}</ul></details>`:''}<p class="mfw-rpg-note">${tr('Jucătorii primesc XP din minute, meciuri și goluri. Trăsăturile se deblochează la nivelurile 3, 6, 10 și 15. În această versiune ele descriu jucătorul și nu schimbă rezultatele meciurilor.','Players earn XP from minutes, appearances and goals. Traits unlock at levels 3, 6, 10 and 15. In this version they describe the player and do not change match results.')}</p></section>
 ${hist?`<section class="mfw-rpg-section"><h3>${tr('Sezoane încheiate','Completed seasons')}</h3><ul class="mfw-rpg-history">${hist}</ul></section>`:''}`;
}
function dialog(){
 let d=document.getElementById('mfw-rpg-dialog');
 if(!d){d=document.createElement('dialog');d.id='mfw-rpg-dialog';d.className='mfw-rpg-dialog';d.setAttribute('aria-labelledby','mfw-rpg-title');(document.getElementById('r23-panel')||document.body).appendChild(d);
  d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-mfw-rpg-close]'))d.close();});}
 return d;
}
function open(s=last){
 const v=s?view(s):null;if(!v)return false;
 const d=dialog();d.innerHTML=body(v);
 if(typeof d.showModal==='function'){if(!d.open)d.showModal();}else d.setAttribute('open','');
 d.querySelector('[data-mfw-rpg-close]')?.focus();
 return true;
}
if(typeof document!=='undefined')document.addEventListener('click',e=>{const b=e.target.closest?.('[data-mfw-rpg-open]');if(!b)return;e.preventDefault();e.stopPropagation();open();},true);
root.MFWRPGUI=Object.freeze({tile,open,view});
})(globalThis);
