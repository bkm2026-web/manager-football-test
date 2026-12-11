
document.addEventListener('click', e => {
  if(window.mfCanPlay2915&&!window.mfCanPlay2915())return;
  const link = e.target.closest('a[data-info-route]');
  if (link) {
    followInfoLink(e, link);
    return;
  }
  const t = e.target.closest('[data-tab],[data-action]');
  if (t?.dataset.action === 'play' && !state) return;
  if (!t || t.disabled || t.getAttribute('aria-disabled')==='true'||seasonWorker176) return;if(handleRecoveryLegacy27(t.dataset.action,t)||handleCareer26(t.dataset.action,t)||handleStaff241(t.dataset.action,t))return;if(handleLive23(t.dataset.action,t))return;if(liveAuto23)pauseAuto23();if(handle176(t.dataset.action,t))return;
  navAction172=t;try{
  if(replayControl172(t.dataset.action,t))return;
  if(!['skipreplay','more'].includes(t.dataset.action))stopReplay();
  if(state?.live && ['buy','sell','bid','offer','loanout','promote','release'].includes(t.dataset.action)){return;}
  if (t.dataset.tab){
    direct173(t);navStack172=[];pending=null;tab=t.dataset.tab;
    if(t.dataset.sub)clubSub=t.dataset.sub;
    if(state?.tut&&tab==='lot')state.tut.lot=true;
    render();window.scrollTo(0,0);
    if(e.detail===0)$('#view').focus({preventScroll:true});
    return;
  }
  const a = t.dataset.action, c = state && state.club; if(handleTactics22(a,t)||handleE12(a,t)){
    if(a==='ux173go'&&t.dataset.target!=='joc'&&e.detail===0)$('#view').focus({preventScroll:true});
    return;
  }
  // cheltuieli mari: confirmare în doi pași
  if (a==='buy'){
    const p = state.market.find(x => x.id === t.dataset.id), price = p ? (p.price ?? p.value) : 0, key = 'buy:' + t.dataset.id;
    if (p && price >= Math.max(500000, state.club.budget * 0.25) && pending !== key){ pending = key; render(); return; }
    pending = null; buy(t.dataset.id); return;
  }
  if (a==='bid'){
    const key = `bidc:${t.dataset.id}:${t.dataset.v}`, tm = T(+t.dataset.team), p = (tm.sq||[]).find(x => x.id === t.dataset.id);
    const amt = p ? Math.round(askPrice(tm, p) * +t.dataset.v / 1000) * 1000 : 0;
    if (p && amt >= Math.max(500000, state.club.budget * 0.25) && pending !== key){ pending = key; render(); return; }
    pending = null; bidAI(+t.dataset.team, t.dataset.id, +t.dataset.v); save(); render(); return;
  }
  if (a==='sell'){
    const key = 'sell:' + t.dataset.id;
    if (pending === key){ pending = null; sell(t.dataset.id); } else { pending = key; render(); }
    return;
  }
  if (a==='slotdel'){
    const n = +t.dataset.slot;
    if (pending === 'del:'+n){ pending = null; try{ deleteSlot(n); }catch(_){} render(); }
    else { pending = 'del:'+n; render(); }
    return;
  }
  if (a==='reset'){
    if (pending === 'reset'){ pending = null; try{ deleteSlot(slot); localStorage.removeItem(OLD_KEY); }catch(_){} state = null; resetNavigation172(); render(); window.scrollTo(0,0); }
    else { pending = 'reset'; render(); }
    return;
  }
  pending = null;
  if(a==='skipreplay'){stopReplay();return;}
  if (a==='cancel'){ backupBox = ''; render(); return; }
  if (a==='bidopen'){ pending = 'bid:' + t.dataset.id; render(); return; }
  if (a==='more'){ const n = t.previousElementSibling; if (n){ n.classList.toggle('open'); t.textContent = n.classList.contains('open') ? 'Mai puțin' : 'Mai mult'; } return; }
  if (a==='colors'){ state.club.colors = CLUB_PALETTES[+t.dataset.v]; save(); render(); return; }
  if (a==='sortlot'){ lotSort = t.dataset.v; render(); return; }
  if (a==='pcard'){ if(tab!=='jucator'||playerId!==t.dataset.id)pushNav172(); if (tab !== 'jucator' && tab !== 'adv') prevTab = tab; playerId = t.dataset.id; tab = 'jucator'; render(); window.scrollTo(0,0); return; }
  if (a==='msgopen'){
    const m = state.inbox[+t.dataset.i], l = m && m.link; if (!l) return;
    if(l.player||l.team!==undefined)pushNav172();
    prevTab = 'mesaje';
    if (l.player){ playerId = l.player; tab = 'jucator'; }
    else if (l.team !== undefined){ advId = l.team; tab = 'adv'; }
    else { tab = l.tab; if (l.sub) clubSub = l.sub; }
    render(); window.scrollTo(0,0); return;
  }
  if (a==='diag'){ runDiagnostics(3); render(); return; }
  if (a==='focus'){ state.club.focus = t.dataset.v; save(); render(); return; }
  if (a==='press'){ if (state.press) answerPress(t.dataset.v); save(); render(); return; }
  if (a==='clubsub'){ clubSub = t.dataset.v; render(); return; }
  if (a==='ligaview'){ ligaView = t.dataset.v; render(); return; }
  if (a==='fdiv'){ fDiv = +t.dataset.v; render(); return; }
  if (a==='neg'){ pending = 'neg:' + t.dataset.id; render(); return; }
  if (a==='loanout'){ loanOut(t.dataset.id); save(); render(); return; }
  if (a==='staff'){appointStaff26(t.dataset.v,(c.staff[t.dataset.v]||0)+1,false,false);save();render();return;}
  if (a==='fire'){if(Object.hasOwn(STAFF,t.dataset.v)&&!state.live){c.staff[t.dataset.v]=0;delete c.staffPeople[t.dataset.v];}save();render();return;}
  if (a==='vip'){ if ((c.vip||0) < 5 && canCommit(vipCost(c),Math.round(c.capacity*.05))){ logFin('Investiție: VIP',{upkeep:-vipCost(c)}); c.vip = (c.vip||0) + 1; } save(); render(); return; }
  if (a==='shop'){ if ((c.shop||0) < 5 && canCommit(shopCost(c),0)){ logFin('Investiție: magazin',{upkeep:-shopCost(c)}); c.shop = (c.shop||0) + 1; } save(); render(); return; }
  if (a==='tix'){ c.seasonTix = !c.seasonTix; if (c.seasonTix && state.week === 0 && !state.seasonOver && !c.stN) sellSeasonTickets(); save(); render(); return; }
  if (a==='renew' || a==='renewc'){ renew(t.dataset.id, a==='renewc'); save(); render(); return; }
  if (a==='offer'){ resolveOffer(t.dataset.id, t.dataset.v); save(); render(); return; }
  if (a==='simone'){ simulate(); tab = 'meci'; render(); window.scrollTo(0,0); return; }
  if (a==='export'){
    if (state.tut) state.tut.export = true; save();
    const code = encodeSave();
    backupBox = `<p class="note" data-mf-static>Codul de mai jos e toată cariera ta. Copiază-l și păstrează-l.</p><textarea id="bkcode" readonly rows="5" style="width:100%;font:12px monospace">${code}</textarea>
      <button class="btn small" data-action="copy" data-mf-static>Copiază codul</button> <span id="cpmsg" class="note"></span>`;
    render(); return;
  }
  if (a==='copy'){
    const el = $('#bkcode'); el.select();
    const ok = () => { const m=$('#cpmsg');if(m)m.textContent = 'Copiat.'; };
    const fail = () => { const m=$('#cpmsg');if(m)m.textContent = 'Copierea automată nu merge aici: ține apăsat pe text și copiază-l manual.'; };
    try{ navigator.clipboard.writeText(el.value).then(ok, () => { try{ document.execCommand('copy') ? ok() : fail(); }catch(_){ fail(); } }); }catch(_){ fail(); }
    return;
  }
  if (a==='importshow'){
    backupBox = `<p class="note" data-mf-static>Lipește codul de rezervă. Cariera de acum va fi înlocuită.</p><textarea id="imcode" rows="5" style="width:100%;font:12px monospace"></textarea>
      <button class="btn danger small" data-action="import" data-mf-static>Importă și înlocuiește cariera</button> <button class="btn ghost small" data-action="cancel" data-mf-static>Renunță</button> <span id="immsg" class="note"></span>`;
    render(); return;
  }
  if (a==='slotplay'){ const n=+t.dataset.slot,oldSlot=slot,oldState=state;if(!slotAllowedMON03(n)||saveDeleting2915.has(n))return;try{const candidate=load(n);if(!candidate)throw Error('Slotul nu poate fi deschis');validateSave(candidate);slot=n;state=candidate;migrate();resetNavigation172();tab='meci';}catch(e){state=oldState;slot=oldSlot;configureCountry(oldState?.country||chosenCountry);markSaveFailure176(n,e);reportError176(e);alert('Cariera nu a putut fi deschisă. Copia existentă a fost păstrată.');}render();window.scrollTo(0,0);return; }
  if (a==='slotnew'){ slot = +t.dataset.slot; const n = ($('#nm'+slot).value || '').trim() || 'FC Ambiția'; try{ localStorage.removeItem(OLD_KEY); }catch(_){} newGame(n); tab = 'meci'; ligaDiv = null; euView = null; render(); window.scrollTo(0,0); return; }
  if (a==='slottake'){ slot = +t.dataset.slot; const n = $('#rc'+slot).value; try{ localStorage.removeItem(OLD_KEY); }catch(_){} newGame(n, true); tab = 'meci'; ligaDiv = null; euView = null; render(); window.scrollTo(0,0); return; }
  if (a==='slots'){ save(); state = null;resetNavigation172(); render(); window.scrollTo(0,0); return; }
  if (a==='import'){
    const n=t.dataset.slot?+t.dataset.slot:slot,raw=$('#imcode')?.value||'';
    if(!confirm('Înlocuiești cariera din slotul '+n+'?'))return;
    importCareer177(()=>decodeCode177(raw),n).catch(e=>{reportError176(e);const m=$('#immsg');if(m)m.textContent='Cod invalid sau cariera s-a schimbat. Datele existente au fost păstrate.';});return;
  }
  if (a==='start'){
    const n = ($('#nm').value || '').trim() || 'FC Ambiția';
    try{ localStorage.removeItem(OLD_KEY); }catch(_){}
    newGame(n); tab = 'meci'; ligaDiv = null; euView = null; render();
  }
  else if (a==='play'){ navStack172=[];const n=state?.live?.comm.length||0,start=state?.live?.score.slice()||[0,0]; onPlay(); tab='meci'; render(); window.scrollTo(0,0); const lines=state?.live?.comm||state?.last?.mine?.comm||[]; startReplay(lines.slice(n),start); }
  else if (a==='restart'){ try{ deleteSlot(slot); }catch(_){} state = null; tab = 'meci'; render(); window.scrollTo(0,0); }
  else if (a==='promote'){ noteYouth171(t.dataset.id); const i = state.youth.findIndex(p=>p.id===t.dataset.id); if (i>=0 && state.squad.length+(state.loans||[]).length < 24){ const y = state.youth.splice(i,1)[0]; y.cy = 3; y.aca = true; state.squad.push(y); save(); render(); } }
  else if (a==='release'){ state.youth = state.youth.filter(p=>p.id!==t.dataset.id); save(); render(); }
  else if (a==='scout'){ const p = state.market.find(x=>x.id===t.dataset.id); if (p && !p.scouted && c.budget >= SCOUT_COST){ logFin('Raport de scouting', {upkeep:-SCOUT_COST}); p.scouted = true; save(); render(); } }
  else if (a==='academy' && c.academyLvl < 5 && canCommit(academyCost(c),Math.round(.8*(facUpkeep(c.academyLvl+1)-facUpkeep(c.academyLvl))))){ logFin('Investiție: academie',{upkeep:-academyCost(c)}); c.academyLvl++; if (c.academyLvl===1 && !state.youth.length) youthIntake(); save(); render(); }
  else if (a==='scoutnet' && c.scoutLvl < 5 && canCommit(scoutCost(c),Math.round(.6*(facUpkeep(c.scoutLvl+1)-facUpkeep(c.scoutLvl))))){ logFin('Investiție: scouting',{upkeep:-scoutCost(c)}); c.scoutLvl++; save(); render(); }
  else if (a==='newseason'){ navStack172=[];newSeason(); tab = 'meci'; ligaDiv = null; euView = null; render(); window.scrollTo(0,0); }
  else if (a==='tactic'){ c.tactic = t.dataset.v; save(); render(); }
  else if (a==='formation'){ c.formation = t.dataset.v; save(); render(); }
  else if (a==='mktpos'){ mktPos=t.dataset.v;render(); }
  else if(a==='mktfilter'){mktFilter=t.dataset.v;render();}
  else if (a==='liga'){ const v = t.dataset.v; ligaDiv = isNaN(+v) ? v : +v; render(); }
  else if (a==='eucomp'){ euView = t.dataset.v; render(); }
  else if (a==='tutshow'){ state.tut.hidden=false;state.tut.lot=false; save();tab='meci';render(); }
  else if (a==='tuthide'){ state.tut.hidden = true; save(); render(); }
  else if (a==='analyze'){ if (+t.dataset.id >= 100) ensureSq(T(+t.dataset.id)); if (state.tut) state.tut.adv = true; if(tab!=='adv'||advId!==+t.dataset.id)pushNav172(); if (tab !== 'adv') prevTab = tab; advId = +t.dataset.id; tab = 'adv'; render(); window.scrollTo(0,0); }
  else if (a==='back'){ backNav172(); }
  else if (a==='sponsor'){ c.sponsor = sponsorOffers(c.fans)[+t.dataset.i]; save(); render(); }
  else if (a==='mode'){
    c.manual = t.dataset.v === 'manual';
    if (c.manual && !c.lineup.length) c.lineup = Object.values(bestXI(state.squad)).flat().map(x=>x.p.id);
    save(); render();
  }
  else if (a==='pick'){
    const id = t.dataset.id, L = c.lineup, i = L.indexOf(id);
    if (i >= 0) L.splice(i,1); else if (L.length < 11) L.push(id);
    save(); render();
  }
  else if (a==='rename'){ const n = ($('#rn').value || '').trim(); if (n){ state.teams[0].name = (LEGACY_BRANDS[hashHue(n)]||n).slice(0,28); save(); render(); } }
  else if (a==='stadium' && canCommit(stadiumCost(c),stadiumStep(c)*3) && c.capacity < STADIUM_MAX){ const step = stadiumStep(c); logFin('Investiție: stadion',{upkeep:-stadiumCost(c)}); c.stadiumLvl++; c.capacity += step; save(); render(); }
  else if (a==='training' && c.trainingLvl < 5 && canCommit(trainingCost(c),facUpkeep(c.trainingLvl+1)-facUpkeep(c.trainingLvl))){ logFin('Investiție: bază de antrenament',{upkeep:-trainingCost(c)}); c.trainingLvl++; save(); render(); }
  }finally{navAction172=null;}
});

document.addEventListener('change', e => { if(e.target?.id==='mf-language')return; if(window.mfCanPlay2915&&!window.mfCanPlay2915())return;navAction172=e.target;try{if(e.target.dataset?.im28||e.target.hasAttribute?.('data-stadium295-demo'))return;if(e.target.id==='live23speed'){const n=+e.target.value;if([300,650,1000].includes(n))liveSpeed23=n;return;}if(liveAuto23)pauseAuto23();if(changeLegacy27(e.target)||changeCareer26(e.target)||changeStaff241(e.target)||handleTacticsChange22(e.target)||handleE12Change(e.target))return; if (e.target && e.target.id === 'ctry'){ fCountry = e.target.value; fDiv = 1; render(); }}finally{navAction172=null;} });
// A browser ResizeObserver delivery warning is not a game/save exception.
// Keep it in local diagnostics (once per page), but do not alter layout by
// inserting an error banner during the resize delivery itself.
function resizeDeliveryWarning2916r3(message){return /^(?:ResizeObserver loop completed with undelivered notifications\.|ResizeObserver loop limit exceeded\.?)$/.test(String(message||'').trim());}
let resizeDeliveryLogged2916r3=false;
window.addEventListener('error', e => {
  if(resizeDeliveryWarning2916r3(e.message))return;
  const v = $('#view');
  if (v) v.insertAdjacentHTML('afterbegin', `<div class="warn">Eroare: ${esc(e.message || 'necunoscută')}</div>`);
});
// 2.2.1: local, bounded, opt-in diagnostic reports; no network or save-state changes.
const REPORT_KEY221='mf-report-events-v1',REPORT_LIMIT221=60;
const reportToken221=v=>typeof v==='string'&&/^[a-zA-Z0-9_:-]{1,45}$/.test(v)?v:undefined;
function reportClean221(value,max=350){return String(value??'').slice(0,4096).replace(/https?:\/\/[^\s<>"']+/gi,'[URL]').replace(/(?:file|blob):[^\s<>"']+/gi,'[adresă locală]').replace(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi,'[email]').replace(/(?:[A-Za-z]:\\|\/(?:home|Users|storage|mnt)\/)[^\s<>"']+/g,'[cale locală]').replace(/[A-Za-z0-9+/=_-]{65,}/g,'[date lungi]').slice(0,max);}
function reportContext221(){
 try{
  const S=state;if(!S)return {screen:setup171?'asistent':'start',wizardStep:setup171?setup171.step+1:null,challenge:reportToken221(setup171?.path),division:setup171?.division??null};
  const c=S.club||{},m=S.live,t=c.tac22||{},route=reportToken221(current173(tab))||'home';
  const instructions=Object.fromEntries(Object.keys(OPTIONS22).filter(k=>OPTIONS22[k][2].some(x=>x[0]===c.instructions?.[k])).map(k=>[k,c.instructions[k]]));
  const roles=Object.entries(t.lines?.[c.formation]||{}).filter(([k,v])=>/^\d-\d$/.test(k)&&v&&typeof v==='object').slice(0,11).map(([position,v])=>({position,role:reportToken221(v.role),duty:reportToken221(v.duty),playerAssigned:!!v.player}));
  return {screen:reportToken221(tab),page:route,tacticPage:tab==='meci'&&route==='tactica'?reportToken221(tacticPage22):undefined,slot,season:S.season,week:S.week,step:S.stepN,country:activeCode(),division:S.teams?.[0]?.div,challenge:reportToken221(S.challenge),difficulty:reportToken221(S.difficulty),owner:reportToken221(c.ownerType178),seasonOver:!!S.seasonOver,fired:!!S.fired,match:m?{segment:m.seg,minute:liveMinute23(m),interactive:!!m.mode23,score:Array.isArray(m.score)?m.score.slice(0,2):null,substitutions:subState().used,opponentAI:m.parts?.at(-1)?.ai24?{formation:m.parts.at(-1).ai24.formation,profile:m.parts.at(-1).ai24.profile,used:m.parts.at(-1).ai24.used,coach:m.parts.at(-1).ai24.coach.key}:null}:null,lastMatch:S.last?.mine?{goalsFor:S.last.mine.myGoals,goalsAgainst:S.last.mine.oppGoals}:null,club:{budget:c.budget,debt:c.debt,players:S.squad?.length,youth:S.youth?.length,loans:S.loans?.length,formation:reportToken221(c.formation),style:reportToken221(t.profile||c.tactic),instructions,roles},storage:{error:!!saveError,pending:savePending176.size,queued:saveQueues176.size,mode:saveDB?'IndexedDB':'localStorage',packedBytes:saveSizes176.get(slot)?.packed??null},simulation:!!seasonWorker176,delegation:{modes:{...delegation241().modes},pending:delegation241().pending.length,spent:delegation241().spent,recent:delegation241().log.slice(-15).map(x=>({task:x.task,role:x.role,status:x.status,season:x.season,step:x.step,minute:x.minute,cost:x.cost}))}};
 }catch(_){return {screen:'necunoscut'};}
}
function reportRoute221(c){return {screen:c.screen,page:c.page,tacticPage:c.tacticPage,slot:c.slot,season:c.season,week:c.week,step:c.step,wizardStep:c.wizardStep,segment:c.match?.segment,minute:c.match?.minute,score:c.match?.score,formation:c.club?.formation,style:c.club?.style};}
let reportEvents221=[],reportTimer221=null,reportOpened221=null,reportTrigger221=null;
// Load only our schema, not arbitrary localStorage content; validate and cap each field.
try{const old=JSON.parse(localStorage.getItem(REPORT_KEY221)||'[]');if(Array.isArray(old))reportEvents221=old.slice(-REPORT_LIMIT221).filter(x=>x&&typeof x==='object'&&['click','change','error','reload'].includes(x.kind)).map(x=>({time:reportClean221(x.time,32),version:reportToken221(x.version)||'?',kind:x.kind,action:reportToken221(x.action),control:reportToken221(x.control),value:typeof x.value==='number'?x.value:reportToken221(x.value),message:x.kind==='error'?reportClean221(x.message):undefined,frames:x.kind==='error'?reportFrames221(x.frames):undefined,before:reportSafeRoute221(x.before),after:reportSafeRoute221(x.after)}));}catch(_){}
function reportSafeRoute221(x){if(!x||typeof x!=='object')return undefined;const o={};for(const k of ['screen','page','tacticPage','formation','style']){const v=reportToken221(x[k]);if(v!==undefined)o[k]=v;}for(const k of ['slot','season','week','step','wizardStep','segment','minute'])if(Number.isFinite(x[k]))o[k]=x[k];if(Array.isArray(x.score)&&x.score.length===2&&x.score.every(Number.isFinite))o.score=x.score;return o;}
function flushReport221(){if(reportTimer221!==null)clearTimeout(reportTimer221);reportTimer221=null;try{localStorage.setItem(REPORT_KEY221,JSON.stringify(reportEvents221.slice(-REPORT_LIMIT221)));}catch(_){} }
function addReportEvent221(e){try{reportEvents221.push({time:new Date().toISOString(),version:GAME_VERSION,...e});if(reportEvents221.length>REPORT_LIMIT221)reportEvents221.shift();if(reportTimer221===null)reportTimer221=setTimeout(flushReport221,350);return reportEvents221.at(-1);}catch(_){return null;}}
function reportFrames221(stack){if(!Array.isArray(stack))return undefined;return stack.slice(0,6).filter(x=>x&&Number.isInteger(x.line)&&Number.isInteger(x.column)).map(x=>({function:reportToken221(x.function),line:x.line,column:x.column}));}
function captureError221(reason){try{const frames=typeof reason?.stack==='string'?reportFrames221(reason.stack.split('\n').slice(1).flatMap(s=>{const m=s.match(/:(\d+):(\d+)\)?\s*$/);return m?[{function:s.match(/^\s*at ([a-zA-Z0-9_:-]{1,45})[ (]/)?.[1],line:+m[1],column:+m[2]}]:[];})):undefined;addReportEvent221({kind:'error',message:reportClean221(reason?.message||reason),frames,before:reportRoute221(reportContext221())});}catch(_){} }
function reportAction221(e){try{const el=e.target?.closest?.(e.type==='click'?'[data-action],[data-tab],#sim176cancel':'select,input[type=checkbox],input[type=range]');if(!el||el.closest('#report221dialog')||el.disabled)return;
 const context=reportRoute221(reportContext221());let action,control,value;
 if(e.type==='click'){action=reportToken221(el.dataset.action)|| (el.dataset.tab?'tab':el.id==='sim176cancel'?'simCancel':undefined);if(!action)return;control=reportToken221(el.dataset.tab);if(el.dataset.tab)value=reportToken221(el.dataset.sub);else if(['t22page','t22slot','t22save','t22load','w171kind','w171next','w171back','w171path','w171level','w171open','liga','mode','territory','territoryperiod','tactic','formation'].includes(action))value=reportToken221(el.dataset.v||el.dataset.slot);}
 else{control=reportToken221(el.id);if(!control)return;action='change';// Only enumerated game controls, never text, import codes or file inputs.
  if(el.dataset.t22==='player'||control==='t22corner')value='selected';else if(el.dataset.t22||control==='w171division'||control==='w171owner'||control==='w171difficulty'||control==='w171country')value=reportToken221(el.value);else if(el.type==='checkbox')value=el.checked?'checked':'unchecked';else if(el.type==='range'&&Number.isFinite(+el.value))value=+el.value;
 }
 const item=addReportEvent221({kind:e.type,action,control,value,before:context});if(item)queueMicrotask(()=>{item.after=reportRoute221(reportContext221());});
 }catch(_){} }
function reportBuild221(){const d=document.getElementById('report221dialog'),include=d.querySelector('#report221include').checked,kind=d.querySelector('#report221kind').value,description=d.querySelector('#report221desc').value.trim().slice(0,3000),expected=d.querySelector('#report221expected').value.trim().slice(0,1500);const r={format:'ManagerFotbalBugReport',schema:1,version:document.querySelector('meta[name="mf-release"]')?.content||GAME_VERSION,id:reportOpened221.id,createdAt:reportOpened221.time,category:kind,description,expected};if(include){r.context=reportOpened221.context;r.environment=reportOpened221.environment;r.recentEvents=reportOpened221.events;r.previousErrors=reportOpened221.errors;}return r;}
function reportTranslate221(s){return window.MFI18n?.translate(s)||s;}
function reportPreview221(){const d=document.getElementById('report221dialog');if(!reportOpened221||!d.open)return;d.querySelector('#report221preview').value=JSON.stringify(reportBuild221(),null,2);d.querySelector('#report221count').textContent=reportOpened221.events.length+' evenimente recente · '+reportOpened221.events.filter(x=>x.kind==='error').length+' erori în jurnalul de acțiuni';}
// External navigation is a real hyperlink. Never claim that a new tab opened or an issue was published.
const REPORT_ISSUE221='https://github.com/bkm2026-web/manager-football/issues/new';
function resetReportLink221(){const d=document.getElementById('report221dialog');const primary=d.querySelector('[data-report-mode="github"]'),fallback=d.querySelector('[data-report-fallback]');primary.href=REPORT_ISSUE221;fallback.href=REPORT_ISSUE221;fallback.hidden=true;}
function reportDescriptionError221(message=''){const d=document.getElementById('report221dialog'),desc=d.querySelector('#report221desc');d.querySelector('#report221error').textContent=message;desc.setAttribute('aria-invalid',message?'true':'false');if(message){desc.focus();desc.scrollIntoView({block:'center'});}}
function prepareReportIssue221(event){const d=document.getElementById('report221dialog');if(!d.open||!reportOpened221){event.preventDefault();return;}const r=reportBuild221();if(!r.description){event.preventDefault();resetReportLink221();reportDescriptionError221('Descrie ce s-a întâmplat înainte de a deschide raportul public.');return;}reportDescriptionError221();if(!navigator.onLine){event.preventDefault();resetReportLink221();reportStatus221('GitHub necesită internet. Poți descărca sau copia raportul offline.');return;}const url=publicIssue015(r);if(url.href.length>8000){event.preventDefault();resetReportLink221();reportStatus221('Textul este prea lung pentru formularul GitHub. Scurtează descrierea sau descarcă raportul.');return;}d.querySelector('[data-report-mode="github"]').href=url.href;const fallback=d.querySelector('[data-report-fallback]');fallback.href=url.href;fallback.hidden=false;reportStatus221('Confirmă raportul în GitHub după autentificare. Dacă pagina nu se deschide, folosește linkul pentru aceeași fereastră.');}

function openReport221(trigger){if(liveAuto23)pauseAuto23();const d=document.getElementById('report221dialog');if(d.open)return;reportTrigger221=trigger;const time=new Date().toISOString();let random='';try{random=Array.from(crypto.getRandomValues(new Uint8Array(4)),x=>x.toString(16).padStart(2,'0')).join('');}catch(_){random=String(Date.now()%1000000);}
 reportOpened221={id:time.replace(/[^0-9]/g,'')+'-'+random,time,context:reportContext221(),environment:{browser:reportClean221(navigator.userAgent,240),viewport:{width:innerWidth,height:innerHeight},online:navigator.onLine,language:navigator.language,storageSupported:typeof indexedDB!=='undefined',workerSupported:typeof Worker==='function',gzipSupported:typeof CompressionStream==='function',displayMode:window.matchMedia('(display-mode: standalone)').matches?'standalone':'browser'},events:JSON.parse(JSON.stringify(reportEvents221)),errors:getErrors176().slice(0,8).map(x=>({time:reportClean221(x?.time,32),version:reportToken221(x?.version)||reportClean221(x?.version,20),message:reportClean221(x?.text)}))};
 reportStatus221('');reportDescriptionError221();resetReportLink221();
 d.querySelector('[data-report-mode="repair"]').hidden=!canRetryReportSave015();
 d.showModal();reportPreview221();d.querySelector('#report221desc').focus();}
function reportStatus221(s){document.getElementById('report221status').textContent=s;}
const reportCategories015 = {
  bug:'Eroare', balance:'Echilibru', tactics:'Meci și tactică',
  save:'Salvare', ui:'Interfață', suggestion:'Sugestie',
};
function publicIssue015(report) {
  const category = Object.hasOwn(reportCategories015, report.category) ? report.category : 'bug';
  const release = document.querySelector('meta[name="mf-release"]')?.content;
  const build = /^[a-z0-9][a-z0-9.-]{0,62}$/.test(release || '') ? release : 'necunoscut';
  // Insert the user's text as indented code so Markdown and mentions stay literal.
  const literal = value => String(value).replace(/\r\n?/g, '\n').split('\n').map(line => '    ' + line).join('\n');
  const body = [
    `<!-- mf-feedback-v1:${report.id}:${category}:${build} -->`,
    '### '+reportTranslate221('Ce s-a întâmplat'), literal(report.description),
    '### '+reportTranslate221('Rezultat așteptat'), literal(report.expected || reportTranslate221('Nespecificat')),
    '### '+reportTranslate221('Versiune'), build,
  ];
  const url = new URL(REPORT_ISSUE221);
  url.searchParams.set('title', `[Manager Fotbal] ${reportTranslate221(reportCategories015[category])}`);
  url.searchParams.set('body', body.join('\n\n'));
  return url;
}
function canRetryReportSave015() {
  return !!state && saveFailedRefs176.get(slot)?.ref === state
    && !saveDeleting2915.has(slot) && !saveQueues176.has(slot) && !savePending176.has(slot);
}
async function retryReportSave015(button) {
  if (!canRetryReportSave015()) return;
  const career = state, slotNumber = slot, report = reportOpened221;
  button.disabled = true;
  reportStatus221('Se reîncearcă salvarea locală…');
  try {
    retrySave176(slotNumber);
    await window.mfAwaitLocal2915(false);
    if (state !== career || slot !== slotNumber || saveFailures176.has(slotNumber) || !cacheSlots.has(slotNumber))
      throw Error('Salvarea nu este confirmată');
    if (reportOpened221 === report) reportStatus221('Salvarea locală a fost confirmată. Poți continua cariera.');
  } catch (_) {
    if (reportOpened221 === report) reportStatus221('Salvarea încă nu s-a confirmat. Poți raporta problema sau exporta raportul.');
  } finally {
    button.disabled = false;
    button.hidden = !canRetryReportSave015();
  }
}
async function sendReport221(mode){const d=document.getElementById('report221dialog');if(!d.open||!reportOpened221)return;if(mode==='repair'){
  await retryReportSave015(d.querySelector('[data-report-mode="repair"]'));return;
 }if(!['download','copy','share'].includes(mode))return;
 // A private diagnostic export does not require prose. Only the public issue does.
 const r=reportBuild221(),text=JSON.stringify(r,null,2),name='ManagerFotbal_raport_'+r.id+'.json',blob=new Blob([text],{type:'application/json'});reportPreview221();reportDescriptionError221();
 try{if(mode==='download'){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);try{a.click();}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);}reportStatus221('Descărcare solicitată. Dacă fișierul nu apare, folosește Copiază.');}
 else if(mode==='copy'){let ok=false;try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(text);ok=true;}}catch(_){}if(!ok){const p=d.querySelector('#report221preview');d.querySelector('#report221details').open=true;p.focus();p.select();try{p.setSelectionRange(0,p.value.length);ok=document.execCommand('copy');}catch(_){} }reportStatus221(ok?'Raport copiat. Trimite-l dezvoltatorului.':'Copiere automată indisponibilă. Textul este selectat; copiază-l manual.');}
 else if(mode==='share'){if(typeof navigator.share!=='function'){reportStatus221('Partajarea nu este disponibilă aici. Descarcă sau copiază raportul.');return;}const file=new File([blob],name,{type:'application/json'}),title='Manager Football World',filePayload={title,files:[file]},textPayload={title,text};let payload=textPayload;try{if(navigator.canShare?.(filePayload))payload=filePayload;else if(navigator.canShare&&!navigator.canShare(textPayload)){reportStatus221('Browserul nu poate partaja acest raport. Descarcă sau copiază raportul.');return;}}catch(_){}await navigator.share(payload);reportStatus221('Raportul a fost predat aplicației de partajare. Jocul nu confirmă primirea.');}
 }catch(e){reportStatus221(e?.name==='AbortError'?'Partajare anulată. Raportul rămâne disponibil.':'Operațiune nereușită. Încearcă descărcarea sau copierea manuală.');}}
function initReport221(){const d=document.getElementById('report221dialog');if(!d)return;document.addEventListener('click',reportAction221,true);document.addEventListener('change',reportAction221,true);addEventListener('pagehide',flushReport221);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flushReport221();});addReportEvent221({kind:'reload',before:{screen:'start'}});
 document.addEventListener('click',e=>{const el=e.target.closest?.('[data-report-open]');if(el){e.preventDefault();openReport221(el);}});
 d.addEventListener('click',e=>{const b=e.target.closest('[data-report-mode]');if(b){if(b.dataset.reportMode==='github')prepareReportIssue221(e);else sendReport221(b.dataset.reportMode);}if(e.target.closest('[data-report-fallback]'))prepareReportIssue221(e);if(e.target.closest('[data-report-clear]')&&confirm(reportTranslate221('Ștergi istoricul local de diagnostic? Cariera nu se modifică.'))){reportEvents221=[];try{localStorage.removeItem('mf-errors');}catch(_){}flushReport221();if(reportOpened221){reportOpened221.events=[];reportOpened221.errors=[];reportPreview221();reportStatus221('Istoricul de diagnostic a fost golit.');}}if(e.target.closest('[data-report-close]'))d.close();});
 const refresh=()=>{reportPreview221();reportDescriptionError221();resetReportLink221();reportStatus221('');};d.addEventListener('input',refresh);d.addEventListener('change',refresh);d.addEventListener('auxclick',e=>{if(e.target.closest('[data-report-mode="github"],[data-report-fallback]'))prepareReportIssue221(e);});d.addEventListener('close',()=>{reportOpened221=null;resetReportLink221();try{reportTrigger221?.focus({preventScroll:true});}catch(_){} });
 const noShare=typeof navigator.share!=='function';d.querySelector('#report221share').hidden=noShare;d.querySelector('#report221share-note').hidden=!noShare;
}
const manual175=[["Primii pași", "Cariera și dificultatea", "ghid", "reguli", "Alege întâi provocarea, apoi dificultatea, țara, clubul și numele. Confirmă rezumatul.", "Accesibil favorizează progresul și toleranța conducerii; Realist este echilibrat; Expert reduce progresul și cere rezerve financiare mai mari. Cariera liberă permite preluarea sau fondarea unui club în orice divizie jucabilă din țara aleasă. Clubul nou ocupă locul ultimei echipe din divizie; lotul și resursele sunt adaptate nivelului. De la zero începe cu un club fondat în ultima divizie disponibilă din țara aleasă; Salvarea clubului adaugă datorii; Generația de aur favorizează academia; Cariera mondială urmărește succesul internațional.", "Alege Realist pentru prima carieră. Nu confunda dificultatea cu provocarea: sunt alegeri independente."], ["Primii pași", "Prima etapă", "meci", "tactica", "Pregătește echipa înainte să apeși butonul verde de jos.", "Verifică sponsorul, lotul, formația, condiția fizică și adversarul. Mesaje conține deciziile urgente. Butonul verde avansează calendarul, nu doar campionatul: poate urma o cupă sau o nouă repriză.", "Nu cheltui tot bugetul la început. Păstrează bani pentru salarii și contracte."], ["Meci și tactică", "Formații și primul 11", "meci", "tactica", "Ai 15 formații și poziții specializate: fundași centrali/laterali, pistoane, mijlocași defensivi, centrali, ofensivi, extreme și atacanți.", "În pagina Primul 11 selectezi o poziție pe teren și alegi jucătorul, rolul și sarcina. Motorul folosește potrivirea cu postul, piciorul și atributele pentru a alege titularii automat. Un jucător în afara grupei sale pierde eficiență, mai ales dacă joacă portar. Lotul și transferurile păstrează categoriile P/F/M/A; specializările sunt calculate, nu un nou atribut permanent.", "Alege un sistem care îți folosește cei mai potriviți jucători, nu doar ratingurile cele mai mari."], ["Meci și tactică", "Stiluri de joc și planuri salvate", "meci", "tactica", "Nouă stiluri configurează instrucțiuni: Echilibrat, Tiki-taka, Gegenpressing, Catenaccio, Contraatac, Joc direct, Joc pe flancuri, Fotbal total, Bloc jos.", "Aceste preseturi nu aplică bonusuri fixe de stil; efectul lor provine din instrucțiuni și potrivirea lotului. Carierele vechi păstrează stilul anterior până alegi un preset. Poți salva trei planuri cu formație, instrucțiuni, roluri, titulari fixați și executanții fazelor fixe. Schimbarea reală a tacticii reduce familiaritatea; repetarea aceleiași comenzi nu o reduce.", "Pregătește un plan echilibrat, unul pentru a reveni la scor și unul pentru a proteja rezultatul."], ["Meci și tactică", "Instrucțiuni avansate", "meci", "tactica", "Instrucțiunile sunt împărțite pe faze: cu mingea, tranziție, fără minge și faze fixe.", "Fiecare control are o explicație scurtă și modifică forța de atac/apărare, posesia, efortul sau șansele din faze fixe. Efectul depinde de atribute și de adversar. Presingul, contrapresingul și ritmul ridicat acumulează efort în meci și reduc forma fizică după meci.", "Evită instrucțiunile contradictorii: de exemplu capcana ofsaid cu linie joasă ori suprapuneri fără laterali activi."], ["Meci și tactică", "Desfășurare și schimbări", "meci", "raport", "Meciul interactiv avansează minut cu minut, manual sau automat. Poți opri jocul înainte de orice minut viitor. Rolurile, sarcinile și planul modifică numai fazele următoare; scorul trecut rămâne fix.", "În modul interactiv poți modifica tactica la orice minut oprit. Înlocuirile se fac explicit din Schimbări live, maximum cinci; jucătorii scoși nu revin. Terenul este o reprezentare a fazelor simulate, nu un motor fizic.", "Păstrează schimbări pentru jucători obosiți sau accidentați și adaptează tactica la scor."], ["Meci și tactică", "Posesie, zone, șuturi și xG", "meci", "raport", "Posesia arată cine controlează mingea; zonele arată unde se află.", "Hărțile de 3 și 9 zone distribuie timpul mingii pe teren, total 100%. Poți filtra pe perioadă și echipă. Harta jucătorilor arată poziționarea; harta șuturilor arată ocaziile. xG estimează golurile așteptate, nu scorul garantat. Motorul folosește forțele de atac și apărare, avantajul terenului și variația aleatorie.", "O posesie mare în propria apărare nu înseamnă automat ocazii bune. Compară xG, șuturile și scorul."], ["Meci și tactică", "Adversar și simulare rapidă", "meci", "adversar", "Raportul tactic afișează estimările de atac/apărare, posesie și xG pentru următorul adversar și avertismente privind instrucțiunile. Estimările nu sunt scoruri promise. Managerii AI păstrează sistemele și reacțiile existente la scor. Calendarul și Rezultatele păstrează informațiile despre meciuri.", "Raportul secundului recomandă o abordare în funcție de diferența de forță. Calendarul arată următoarele competiții; Rezultate păstrează scorurile. Simularea rapidă sare peste intervențiile manuale; urmărește eventualele opriri și decizii.", "Folosește simularea pentru perioade stabile, nu când ai contracte urgente sau meciuri decisive."], ["Lot și dezvoltare", "Rating, potențial și atribute", "lot", "jucatori", "OVR este nivelul actual; potențialul este plafonul de dezvoltare estimat.", "P = portar, F = fundaș, M = mijlocaș, A = atacant. Atacanți: finalizare, viteză, tehnică, fizic; mijlocași: pase, tehnică, viteză, marcaj, fizic; fundași: marcaj, fizic, viteză, pase; portari: reflexe, poziționare. Ratingul este o medie ponderată după post. Profilul include și atribute tactice, rol și picior preferat.", "Un tânăr cu potențial ridicat nu este neapărat mai bun astăzi decât un veteran."], ["Lot și dezvoltare", "Moral, oboseală și accidentări", "lot", "jucatori", "Ratingul efectiv depinde și de starea jucătorului.", "Titularii obosesc, rezervele se refac; meciurile dese cer rotație. Moralul răspunde la rezultate și minute jucate. Accidentările și suspendările limitează selecția. Personalitatea influențează comportamentul. Centrul medical și preparatorul fizic ajută recuperarea.", "Nu folosi mereu același 11 dacă forma fizică scade. Verifică disponibilitatea înaintea fiecărui meci."], ["Lot și dezvoltare", "Antrenament, roluri și mentorat", "lot", "antrenament", "Dezvoltarea depinde de vârstă, potențial, minute și facilități.", "Focusul de antrenament orientează pregătirea. Tinerii au șanse mai mari de progres; titularii beneficiază de experiență. Rolurile modifică contribuția tactică. Mentoratul leagă un tânăr de un veteran eligibil de minimum 29 de ani. Familiaritatea tactică se construiește în timp.", "Acordă minute tinerilor promițători și păstrează veterani utili pentru mentorat."], ["Lot și dezvoltare", "Academia", "lot", "academie", "Academia produce juniori, iar nivelul ei influențează calitatea.", "Juniorii apar anual și se dezvoltă în academie. Promovarea îi mută în lotul principal, cu salariu și loc ocupat. Obiectivele Generația de aur urmăresc promovările și aparițiile efective, nu doar numărul de juniori.", "Promovează când ai loc și un plan de minute; nu bloca progresul cu prea mulți jucători pe același post."], ["Lot și dezvoltare", "Contracte și salarii", "lot", "contracte", "Contractele expiră la final de sezon; jucătorii pot pleca gratis.", "Cei cu cel mult doi ani rămași pot negocia prelungirea. Poți accepta cererea sau încerca o contraofertă; moralul și negociatorul influențează șansele. Salariul este o obligație recurentă. Jucătorii împrumutați nu sunt proprietatea ta.", "Filtrează contractele urgente înainte de finalul sezonului. Compară salariul cu veniturile recurente."], ["Transferuri", "Ferestre, tipuri de oferte și scouting", "piata", "oferte", "Transferurile normale se fac vara și iarna; liberi de contract și în afara ferestrei.", "Vara este deschisă până după etapa 2; iarna în jurul mijlocului sezonului. Piața include oferte normale, chilipiruri, liberi, talente și împrumuturi. Scoutingul reduce incertitudinea ratingului și potențialului; raportul individual arată valori exacte. Alte cluburi pot supralicita. Lotul are limită de 24 în verificarea achizițiilor, inclusiv împrumuturile contabilizate de joc.", "Nu cumpăra doar după OVR estimat. Verifică salariul, vârsta, potențialul și rezerva financiară."], ["Transferuri", "Vânzări și negocieri", "piata", "primite", "Ofertele primite pot fi acceptate, refuzate sau negociate.", "Le găsești în Piață și Mesaje. Cluburile urmăresc tinerii, titularii buni și jucătorii nemulțumiți. Ofertele expiră; unele achiziții recente și jucătorii împrumutați nu pot fi revânduți imediat. Poți face oferte și pentru jucători ai altor cluburi din fișa echipei.", "Nu vinde un titular fără înlocuitor. Un transfer către rival poate întări direct adversarul."], ["Transferuri", "Împrumuturi și proveniență", "lot", "imprumuturi", "Împrumutul este temporar, nu o vânzare.", "Tinerii eligibili pot pleca până la final de sezon; clubul destinatar suportă jumătate din salariu conform mecanicii de împrumut. Piața include și împrumuturi primite. Abrevierea clubului arată echipa la care evoluează jucătorul; numele complet este disponibil în detalii. Ofertele fără sursă cunoscută nu primesc club inventat.", "Împrumută jucătorii care nu prind minute și verifică revenirea lor la final de sezon."], ["Competiții", "Campionate și promovări", "liga", "1", "România are patru divizii; alte țări au structuri diferite.", "Liga 1 România are 30 de etape regulate, apoi play-off și play-out cu câte opt echipe și punctele păstrate. Este un format fictiv simplificat. Clasamentul și calendarul arată situația diviziei. În Liga 2 România, primele două promovează direct; locurile 3–6 joacă baraj pentru al treilea loc. Promovările și retrogradările se aplică la trecerea în sezonul următor.", "Urmărește poziția și obiectivul conducerii, nu doar numărul de victorii."], ["Competiții", "Cupe naționale și supercupă", "liga", "cup", "Cupele sunt competiții eliminatorii distincte de campionat.", "Tabloul arată adversarii și rundele; meciurile de cupă apar în calendar. Supercupa este simulată separat. Trofeele și calificările pot influența reputația și veniturile.", "Rotește lotul când cupa și campionatul sunt apropiate."], ["Competiții", "Europa și coeficienți", "liga", "eu", "Cupele europene au fază ligă de 36 de cluburi.", "Primele opt merg direct în optimi, locurile 9–24 joacă play-off; urmează eliminatorii și finala. Calificările sunt simulate; coeficienții țării influențează locurile disponibile. Formatele și denumirile sunt ale universului jocului, nu o garanție de reproducere a regulamentelor reale.", "Rezultatele internaționale ajută atât clubul, cât și coeficientul țării."], ["Competiții", "Lumea, selecționate și statistici", "liga", "world", "Universul include ligi străine, cupe continentale și turnee mondiale simulate.", "Poți antrena în țările jucabile, iar restul lumii evoluează în fundal. Selecționatele afișează jucătorii, postul, OVR și clubul. Turneele naționale sunt simulate, nu cariere interactive complete. Clasamentele individuale și istoricul permit urmărirea performanțelor.", "Folosește loturile naționale și golgheterii ca punct de plecare pentru scouting."], ["Finanțe", "Buget, venituri și cheltuieli", "club", "finante", "Soldul disponibil nu este același lucru cu profitul.", "Venituri: TV, sponsori, bilete, premii, comerț și transferuri. Costuri: salarii, întreținere, investiții, transferuri, dobânzi și impozit pe profit. Salariile săptămânale sunt repartizate pe etapele sezonului (52 săptămâni). Prognoza estimează veniturile și costurile viitoare, nu garantează soldul final.", "Nu construi bugetul pe câștigarea unei cupe. Urmărește registrul și prognoza înainte de investiții."], ["Finanțe", "Rezerve, credite și datorii", "club", "finante", "Un buton dezactivat poate însemna că nu îți permiți obligația viitoare.", "Jocul verifică suma rămasă după investiție, salariile, veniturile estimate și deficitul posibil. Rezerva minimă depinde de divizie și dificultate. Creditele au limită și dobândă; rambursarea păstrează o rezervă de salarii. Bugetul poate deveni negativ.", "Redu costurile recurente înainte de a lua alt credit. Verifică soldul și datoria separat."], ["Finanțe", "Sponsori, fani și bilete", "club", "sponsor", "Sponsorul și publicul sunt surse recurente de venit.", "Compară ofertele sponsorilor și condițiile lor. Prețul biletului influențează prezența; capacitatea limitează încasările. Abonamentele se vând înaintea sezonului la 80% din prețul individual; abonații nu plătesc din nou la meciurile de campionat. Fanii cresc prin rezultate, reputație și clasări bune la sfârșitul sezonului. Promovarea aduce un bonus; retrogradarea și înfrângerile îi reduc mai lent decât înainte.", "Un stadion plin la preț rezonabil poate aduce mai mult decât bilete scumpe și tribune goale."], ["Club și infrastructură", "Facilități și construcții", "club", "facilitati", "Investițiile se plătesc la pornire și produc efecte la finalizare.", "Stadion: 8 etape; antrenament: 4; academie: 5; scouting: 3; medical: 4; VIP și magazin: 3. Stadionul poate ajunge la 100.000 locuri. Antrenamentul ajută progresul, academia juniorii, scoutingul precizia, medicalul recuperarea, VIP și magazinul veniturile. Întreținerea crește odată cu nivelul.", "Prioritizează investiția care rezolvă o problemă reală. Nu extinde stadionul dacă cererea este mică."], ["Club și infrastructură", "Staff tehnic și administrativ", "club", "staff", "Stafful oferă beneficii, dar are salarii recurente.", "Secundul ajută atacul și apărarea; preparatorul fizic reduce oboseala și accidentările; antrenorul portarilor ajută apărarea; psihologul moralul. Negociatorul ajută negocierea contractelor; prelungirile automate sunt posibile doar dacă ai delegat explicit responsabilitatea; directorul financiar reduce întreținerea și impozitul și îmbunătățește sponsorii; ofițerul de presă ajută fanii și comerțul. Nivel maxim: 5 în Liga 1, 3 în Liga 2, 2 în ligile inferioare; efectele superioare au randament descrescător.", "Angajează după nevoie și verifică salariul total. Detaliile fiecărui card descriu beneficiile."], ["Carieră și progres", "Conducere, presă și schimbarea clubului", "club", "cariera", "Rezultatele și obiectivele influențează încrederea și reputația.", "Conducerea stabilește obiective în funcție de nivelul lotului. Încrederea poate scădea până la zero. Demiterea se aplică numai la un club pe care nu îl deții. Presa și derby-urile influențează atmosfera. Ofertele de job depind de eligibilitate și reputație; schimbarea clubului se face la final de sezon, păstrând istoricul managerului.", "Nu urmări numai trofeele: stabilitatea financiară și obiectivul realist al conducerii contează."], ["Carieră și progres", "Realizări și palmares", "club", "realizari", "Catalogul are 98 de realizări, cu progres măsurabil.", "Categorii: meciuri, competiții, academie, finanțe, infrastructură, carieră, provocare și dificultate. Procentul include numai obiectivele eligibile pentru cariera aleasă. Medaliile persistă după schimbarea clubului; obiectivele legate de clubul inițial trebuie îndeplinite acolo. Modernizările contează la finalizare, nu la plată. Medaliile nu oferă bani sau bonusuri sportive.", "Verifică progresul și condiția exactă înainte de a urmări o medalie. Salvările vechi pot avea contoare istorice incomplete."], ["Carieră și progres", "Mesaje și decizii", "mesaje", "actiuni", "Mesajele separă deciziile de corespondență.", "De rezolvat include oferte și presă; Corespondență include notificări medicale, contracte, academie, conducere și realizări. Filtrele și paginarea reduc derularea. Unele mesaje au legături directe către jucător sau secțiune.", "Verifică deciziile înainte de avansarea calendarului, mai ales în ferestrele de transfer."], ["Salvări și ajutor", "Salvare, import și export", "joc", "salvari", "Există trei sloturi locale gratuite de carieră; edițiile eligibile activate anterior pot avea șase. Jocul solo funcționează offline.", "Salvarea folosește stocarea browserului, preferând IndexedDB unde este disponibil. Exportul comprimat .json.gz este copia portabilă; fișierele JSON vechi și codurile vechi se pot importa. Alt browser, altă adresă sau ștergerea datelor pot separa ori elimina salvările locale.", "Exportă înainte de actualizare, schimbarea telefonului sau ștergerea datelor. Nu considera salvarea locală un backup permanent."], ["Salvări și ajutor", "Diagnostic și limite", "ghid", "diagnostic", "Diagnosticul simulează trei sezoane pe o copie.", "Verifică integritatea bugetului, loturilor, competițiilor și ofertelor fără a avansa cariera reală. Nu demonstrează singur echilibrul economic sau realismul. Această ediție este solo; multiplayerul E19 este separat.", "Dacă apare o eroare, exportă salvarea și notează sezonul, etapa și acțiunea care a produs-o."]];

manual175.push(['Finanțe','Fair-play financiar și venituri pe țară','club','finante-detaliate','Salariile nu pot depăși 70% din venitul eligibil estimat la un transfer nou.','Venitul eligibil include veniturile interne estimate, limitate pe țară și divizie, plus prima europeană garantată. Nu include credite sau vânzări. Contractele existente rămân valabile; achizițiile sunt blocate dacă raportul proiectat depășește 70%. La finalul sezonului, excedentul peste rezerva de siguranță permite rambursarea unei părți din datorii. Dividendele sunt 0%, 12,5% sau 10% din profitul rămas peste rezerva de șase luni, maximum 8% din venitul anual; nu se plătesc dacă ai ratat obiectivul sau ai retrogradat.','Redu salariile, vinde, folosește academia sau crește veniturile. Verifică raportul și plafonul în Finanțe.']);
manual175.push(['Competiții','Barajul din Liga 2','liga','2','În România, Anglia, Spania și Italia locurile 1–2 promovează direct; locurile 3–6 dispută un baraj pentru al treilea loc.','Semifinale 3–6 și 4–5; finală pe teren neutru. Meciurile sunt simulate automat la final de sezon, separate de clasamentul regulat. Germania și Franța: primele două direct și locul 3 contra antepenultimei din prima ligă. Celelalte ligi cu două divizii: locul 1 direct, locurile 2–5 pentru al doilea loc. Acestea sunt reguli ale universului fictiv. Trei cluburi retrogradează din Liga 1.','Țintește locul 6 dacă promovarea directă nu este posibilă.']);
manual175.push(['Transferuri','Procentul de revânzare','piata','stiri','Juniorii proprii vânduți până la 24 de ani inclusiv păstrează o clauză de 15%.','La următorul transfer plătit, 15% din sumă se deduce din încasarea vânzătorului și revine clubului care a format jucătorul. Clauza se consumă o singură dată. Dacă jucătorul se retrage sau este eliberat, nu se plătește nimic.','Dezvoltă juniorii cu potențial și vinde-i responsabil. Nu conta pe clauze ca venit garantat.']);
manual175.push(['Salvări și ajutor','Salvarea carierei','joc','salvari','Așteaptă confirmarea „Salvat” și păstrează periodic o copie.','Poți exporta și importa cariere între dispozitive. Pentru edițiile PRO eligibile deja activate, simularea sezonului se poate anula înainte de finalizare.','Exportă o copie înainte de actualizare sau de schimbarea telefonului.']);
manual175.push(['Finanțe','Citirea registrului contabil','club','finante-detaliate','Soldul disponibil nu este același lucru cu profitul.','Dividendele, investițiile în facilități, comisioanele agenților și serviciile comerciale apar separat de întreținere. Serviciile și securitatea reprezintă o cotă din încasările de sponsorizare și stadion: 18% în primele ligi vestice, 12% în celelalte prime ligi, 6% în diviziile inferioare. Serviciile de producție TV și competiții au un cost proporțional separat, 2–8% din TV și 4% din premiile continentale. Dividendele se acordă din profitul de numerar, nu din credit; rezerva păstrează o parte din capitalul de lucru. Veniturile interne au plafoane anuale fictive, distincte pe țară și divizie.','Urmărește costurile recurente, nu doar soldul. Folosește prognoza, compară salariile cu veniturile eligibile și păstrează o rezervă înainte de transferuri.']);
manual175.push(['Finanțe','Prețuri, salarii și inflație','piata','oferte','Valoarea orientativă depinde de vârstă, rating și potențial; prețul de transfer poate diferi.','Formula valorii unui jucător nu crește automat cu numărul sezonului. Contractele generate la începutul carierei sunt calibrate proporțional la venitul estimat; salvările vechi nu sunt rescrise. Cererile de salariu depind de venitul recurent estimat, calitatea jucătorului în raport cu lotul, prestigiu, moral și negociator. Vedetele au și un prag de piață internațională: un club modest nu poate păstra automat o întreagă echipă de vedete. Contractele active rămân valabile; schimbările apar la semnare sau renegociere. Cluburile AI bugetează reînnoirile și pot renunța la vedetele prea scumpe. Venitul european garantat intră în estimare, nu eventualele premii viitoare. Piața înregistrează raportul preț plătit / valoare evaluată, inclusiv pentru jucători cu rating 78–82; indicatorul nu este un indice de prețuri reale.','Caută jucători potriviți tactic și compară costul total: transfer, comision și 52 de săptămâni de salariu.']);
manual175.push(['Primii pași','Asistentul și ajutorul contextual','meci','tactica','În centrul de comandă apar maximum trei priorități, în funcție de cariera ta.','Asistentul verifică sponsorul, rezervele, fair-play-ul, titularii, oboseala, contractele și deciziile restante. Sugestiile sunt calculate din datele jocului, nu sunt comenzi automate. Butonul ? din subsecțiuni deschide explicații relevante fără să pierzi poziția pe ecran.','Rezolvă întâi problemele cu risc financiar sau sportiv. Nu schimba tactica doar pentru că ai pierdut un meci.']);
manual175.push(['Finanțe','Proprietar, dividende și aport','club','finante','Alege proprietarul în asistentul de carieră.','Investitorul păstrează profitul în club. Omul de afaceri primește 12,5%, ambițiosul 10% din minimul dintre profit și soldul peste șase luni de costuri; maximum 8% din venit. Numai dacă obiectivul este atins și nu ai retrogradat. Ambițiosul cere obiective mai ridicate la cluburile puternice și poate acoperi lipsa rezervei cu maximum 5% din venit. Aportul nu este venit eligibil.','Alege stilul potrivit carierei. Verifică dividendele în registru.']);
manual175.push(['Finanțe','Retrogradare, credite și sancțiuni','club','finante','Evită ciclul promovare–faliment.','După retrogradare, ajutorul este 50%, 30%, 15% din diferența anuală de TV, timp de cel mult trei sezoane. Se oprește la promovare. Dobânda crește cu datoria relativă la venit. Două sezoane consecutive de dificultate financiară pot aduce depunctare și vânzarea unui jucător dacă există cumpărător. La stadioanele mici, extinderile sunt de 500 sau 1.000 de locuri la un cost de 500–850 €/loc. Stadionul ocupat în medie minimum 90% timp de două sezoane poate primi credit dedicat, cu dobândă 3%, maximum jumătate din cost și 25% din venitul anterior.','Menține rezerve; verifică prognoza înainte de investiții.']);
manual175.push(['Finanțe','Fair-play în trepte','club','finante','Raportul salarii/venit realizat de peste 70% aduce sancțiuni progresive.','Primul sezon: avertisment. Al doilea consecutiv: plafon de 5% din venitul anterior pentru fiecare achiziție. Al treilea: interdicție de achiziții. Un sezon conform resetează sancțiunea. Achizițiile nu pot depăși nici pragul proiectat de 70%.','Eliberează spațiu salarial și folosește academia.']);
manual175.push(['Competiții','Distribuția premiilor','liga','1','Premiul intern total al ligii se repartizează 50% egal, 25% după clasament și 25% după aparițiile în meciurile desemnate pentru TV.','Meciurile TV sunt desemnate determinist din calendar, nu după preferințele managerului. Plafoanele interne se aplică în continuare încasărilor.','Clasările bune rămân valoroase, dar echipele mici primesc o parte din fond.']);
manual175.push(['Meci și tactică','Roluri și sarcini','meci','tactica','Rolul descrie ce face un jucător în poziția lui. Sarcina este apărare, susținere sau atac, numai unde rolul o permite.','Fundașii marcatori, ancorele și recuperatorii cresc soliditatea; creatorii, decarii și vârfurile cresc amenințarea ofensivă. Atributele necesare apar la selectarea rolului. Sarcinile de atac cresc contribuția ofensivă și riscul defensiv; prea multe sarcini de apărare reduc inițiativa.','Un jucător cu OVR 72 și profil potrivit poate fi preferabil unuia de 74 nepotrivit. Verifică eficiența pe poziție și echilibrul întregii echipe.']);
manual175.push(['Meci și tactică','Cu mingea și tranzițiile','meci','tactica','Pase, ritm, lățime, construcție, direcție, suprapuneri, centrări, reacțiile după recuperare și pierdere, distribuția portarului.','Pasele scurte și construcția de jos depind de pase și decizii. Pasele directe, contraatacul și centrările joase favorizează viteza; centrările înalte și distribuția lungă depind de jocul aerian. Suprapunerile depind de laterali cu rol ofensiv. Contrapresingul poate câștiga posesie, dar crește consumul fizic.','Contra blocului jos încearcă lățime, nu doar contraatac. Dacă lotul este obosit, regrupează-te după pierderea mingii.']);
manual175.push(['Meci și tactică','Apărarea și efortul','meci','tactica','Presing, linie defensivă, marcaj și capcana ofsaid.','Linia înaltă riscă mingi în spate, în special contra adversarilor rapizi și contraatacului; marcajul zonal și individual depind de decizii și marcaj. Capcana ofsaid cu linie joasă reduce apărarea. Efortul influențează finalul meciului, recuperarea fizică și accidentările; presingul crește și riscul de cartonașe.','Alege o intensitate suportabilă și schimbă jucătorii obosiți între minutele simulate.']);
manual175.push(['Meci și tactică','Cornere și executanți','meci','tactica','Alegi rutina scurtă, mixtă sau înaltă și un executant din lot.','Motorul selectează automat ținta după finalizare/tehnică sau joc aerian/forță/plasament. Dacă executantul nu mai este pe teren, alege automat altul după pase, tehnică și calm. Cornerele pot genera șuturi, xG, goluri și pase decisive reale în raport. Nu toate cornerele devin ocazii. Pentru loviturile libere directe și penalty-uri există executanți separați.','Folosește cornere înalte dacă ai jucători puternici aerian; scurte dacă echipa este mai tehnică.']);
manual175.push(['Salvări și ajutor','Raportarea unei probleme','joc','despre','Apasă Raportează o problemă în Joc → Despre joc sau în Ghid. Alege tipul și descrie situația.','Poți include informații despre problemă și verifica raportul înainte de trimitere. Nimic nu se trimite automat.','Descrie problema și rezultatul așteptat, apoi trimite raportul dezvoltatorului.']);
manual175.push(['Meci și tactică','Conducerea meciului live','meci','raport','Intră în meci la minutul 0. Avansează 1, 5 sau 15 minute, ori pornește automat. Pauza de la 45′, eliminările și accidentările proprii opresc progresul.','Minutele deja jucate sunt definitive. La pauză poți vorbi o dată cu echipa. Navigarea, deschiderea raportării și ascunderea paginii opresc rularea automată. Simularea restului este explicită și finalizează fără intervenții. Modul rapid anterior rămâne disponibil; nu promite un rezultat identic cu modul live.','Dacă un adversar creează ocazii, oprește jocul și ajustează instrucțiunile înainte de următorul minut.']);
manual175.push(['Meci și tactică','Schimbări, energie și marcaj','meci','schimbari','Alege un jucător de pe teren (sau accidentat) și o rezervă eligibilă. Nu poți înlocui un eliminat sau readuce un jucător scos.','Maximum cinci înlocuiri. Energia live este estimată din condiția inițială, minute, efort și rezistență și influențează ratingul efectiv; condiția de după meci include și refacerea. Marcajul țintit reduce calitatea șuturilor din joc deschis ale adversarului ales, dar lasă spațiu în alte zone.','Schimbă jucătorii obosiți, nu doar pe cei cu rating mic. Folosește marcajul pentru un adversar care amenință efectiv poarta.']);
manual175.push(['Meci și tactică','Lovituri libere și penalty-uri','meci','tactica','În Faze fixe alege executanții preferați pentru cornere, lovituri libere directe și penalty-uri.','Executantul absent este înlocuit automat după atribute. Loviturile libere și penalty-urile din joc generează șuturi și xG reale în simulare. La egalitate decisivă în cupă, se simulează seria de cinci lovituri și, dacă este nevoie, moarte subită. Executantul preferat trage primul dacă este eligibil. Seria nu intră în golurile sau xG ale meciului.','Alege pentru penalty finalizare și calm, pentru lovitură liberă tehnică și șut.']);
manual175.push(['Meci și tactică','Interpretarea analizei tactice','meci','analiza','Analizează diferențele dintre perioadele jucate, xG, sursa șuturilor, minutele și contribuțiile individuale.','Harta indică poziții simulate ale șuturilor. Tabelele de perioade folosesc evenimentele motorului, nu valori inventate după scor. Ratele xG pe 15 minute compară intervale diferite, dar nu dovedesc cauzalitatea schimbării tactice. Datele mai vechi fără jurnal complet sunt marcate ca indisponibile.','Folosește raportul ca indiciu, nu ca verdict după un singur meci. Rețelele de pase, duelurile și hărțile individuale de poziție nu sunt încă măsurate.']);
manual175.push(['Meci și tactică','Inteligența tactică a adversarului','meci','adversar','Managerii AI au stil preferat, competență și patru personalități tactice.','Planul inițial ține cont de forța și profilul propriului lot și de nivelul adversarului. La minutele 16, 31, 46, 61, 76 și 86 antrenorul evaluează scorul, ocaziile din ultimele 15 minute, energia, eliminările și instrucțiunile observate anterior. Unii antrenori sunt mai conservatori, alții riscă mai mult; antrenorii fideli sistemului reacționează mai târziu. AI nu cunoaște minutele viitoare.','Consultă Adversar înainte de meci și urmărește schimbările de plan din raportul live. Estimarea inițială nu garantează formula de start.']);
manual175.push(['Meci și tactică','Schimbările și energia adversarului','meci','schimbari','AI înlocuiește jucători accidentați, obosiți sau avertizați.','Maximum cinci schimbări, fără revenirea celor retrași și fără înlocuirea celor eliminați. Rezervele trebuie să fie disponibile și să acopere postul; selecția folosește valoarea și energia. Formația ține cont de lot, iar jocul în afara postului are cost. Intensitatea consumă energie și influențează cartonașele ambelor echipe.','Când adversarul introduce rezerve proaspete, verifică marcajul special și oboseala propriilor titulari.']);
manual175.push(['Meci și tactică','Recomandări și contracarare','meci','adversar','Antrenorul secund propune o reacție, fără să modifice automat echipa.','Motorul decizional folosește aceleași reguli de evaluare ca adversarul. Linia înaltă poate fi atacată în tranziție, blocul jos poate cere lățime, iar presingul intens poate fi evitat prin joc direct. Nu există o tactică garantată: contează profilul lotului, riscul, oboseala și scorul.','Analizează intervalele cu diferite planuri și adaptează rolurile. Controlează delegarea din Club → Responsabilități.']);
manual175.push(['Club și infrastructură','Control manual, mixt și delegat','club','responsabilitati','Alege un mod în asistent sau modifică fiecare responsabilitate din Club → Responsabilități.','Manual nu execută acțiuni delegate; sponsorul nu mai este semnat implicit, iar negociatorul nu mai prelungește automat contracte. Mixt lasă controlul sportiv managerului și cere aprobări pentru deciziile financiare importante. Delegat aplică regulile automate în mandat. Poți alege manual, cu aprobare sau automat pentru fiecare dintre 19 sarcini. Personalul intern are nivel 1 dacă nu există specialist angajat; competența staffului influențează criteriile.','Începe mixt. Dacă vrei să păstrezi o tactică sau un titular, setează sarcina Manual ori oprește delegarea pentru etapa curentă.']);
manual175.push(['Club și infrastructură','Mandat, limite și aprobări','club','responsabilitati','Limitele sunt pe operațiune, salariu și sezon, cu vârstă preferată și protecția titularilor.','Deciziile automate și aprobările respectă FFP, rezerva financiară, disponibilitatea și ferestrele de transfer. Stafful nu contractează credite noi și nu schimbă clubul sau proprietarul. Propunerile se verifică din nou înainte de execuție și expiră la schimbarea etapei/minutului. Achizițiile pot eșua la licitație; cheltuielile reușite se scad din mandat.','Verifică Mesaje → De rezolvat și jurnalul staffului. Simularea rapidă nu aprobă propuneri în numele tău.']);
manual175.push(['Meci și tactică','Delegarea în timpul meciului','club','responsabilitati','Stafful poate pregăti primul 11, executanții, planul, schimbările, marcajul și discursul la pauză.','Folosește motorul 2.4 pentru recomandări pe baza lotului și minutelor jucate. Reevaluează la minutele 15, 30, 45, 60, 75, 85 și la accidentări/eliminări. În live, aprobările pot opri progresul; în simularea rapidă se execută numai acțiunile automate. Minutele trecute nu se modifică.','Verifică indicațiile și aprobările din Responsabilități. Stafful nu garantează rezultate mai bune; competența și lotul contează.']);
manual175.push(['Carieră și progres','Conducerea și demiterile','club','sponsor','Obiectivele pornesc de la forța relativă a lotului și situația clubului.','La final de sezon, conducerea analizează rezultate, finanțe, ratingul lotului și progresul pe termen lung. Cluburile fondate au două sezoane de reconstrucție; după promovare urmează stabilizare. Eșecurile semnificative repetate sau criza financiară pot declanșa avertisment și ultimatum. Demiterea rămâne posibilă numai când antrenezi un club pe care nu îl deții. Clubul fondat de tine nu te poate demite. Proprietarul ambițios are mai puțină răbdare.','Consultă Club → Sponsori / Conducerea pentru evaluarea detaliată.']);
if(developerUI2913)manual175.push(['Finanțe','Indice de piață pe țară și divizie','club','finante','Prețurile sunt măsurate la transferuri permanente, în funcție de liga cumpărătorului.','Se păstrează anual volumele, prețurile nominale OVR 78–82, prețul ajustat la profilul OVR 80 / 25–28 ani, indicele salarial și proporția cluburilor cu salarii 45–70%. Un indice afișat cere cel puțin trei tranzacții comparabile. Sezoanele incomplete de după migrare sunt excluse. Nu există corecție automată a prețului.','Nu confunda modificarea componenței loturilor cu inflația.']);
manual175.push(['Transferuri','Recrutarea locală pentru cluburi mici','piata','oferte','În diviziile inferioare, la începutul ferestrei apar două împrumuturi locale suplimentare, la cost redus.','Ofertele folosesc nivelul ligii și postul deficitar. Taxa este aproximativ 4,5% din valoare, iar salariul cerut este 45% din cota normală. Nu ocolesc FFP, mandatul staffului sau limita lotului. Juniorii academiei sunt calibrați și după nivelul ligii.','Investește în tineri și compară costul salariilor cu venitul recurent.']);
manual175.push(['Club și infrastructură','Evoluția staffului și contractele','club','staff','Directorul tehnic caută personalul potrivit și îmbunătățește nivelul treptat, inclusiv în delegare totală.','Angajarea și upgrade-ul costă zece salarii săptămânale ale noului nivel. Contractele durează trei sezoane; la expirare trebuie prelungite explicit sau prin mandat. Limita salarială și rezerva rămân valabile.','Vezi nivelul recomandat și motivul pentru care o angajare nu este posibilă.']);
manual175.push(['Club și infrastructură','Mandat dinamic și bugete separate','club','responsabilitati','În Mandat poți activa limite procentuale bazate pe venitul eligibil și lichidități.','Limitele fixe sunt păstrate la migrare. Pentru cariere noi cu delegare integrală, mandatul implicit este dinamic. Stafful și facilitățile au subplafoane separate, în interiorul bugetului total.','Verifică mandatul după promovare; niciun upgrade nu este garantat.']);
manual175.push(['Lot și dezvoltare','Negociere contractuală avansată','lot','contracte','Din fișa jucătorului alegi durata, salariul, prima de semnare și bonusul pe apariție.','Oferta este verificată înaintea negocierii. Bonusurile viitoare sunt incluse în limita salarială estimată, iar bonusul efectiv se plătește o singură dată pe meci jucat. Contractul nou înlocuiește durata rămasă, fără a o scurta.','O ofertă sub cerințe poate fi refuzată; negociază responsabil.']);
manual175.push(['Lot și dezvoltare','Vestiar, lideri și promisiuni','lot','vestiar','Vezi moralul, liderii, grupurile și jucătorii nemulțumiți.','Poți promite timp de joc în minimum 3 din următoarele 5 meciuri sau discuta cu jucătorul. Promisiunile sunt evaluate după meciurile eligibile; accidentarea sau suspendarea nu consumă o ocazie.','Respectă promisiunile. Un mesaj de încurajare are efect limitat și nu poate fi repetat în aceeași perioadă.']);
manual175.push(['Competiții','Cariera de selecționer','liga','world','De la reputația 45 poți alege o selecționată. Configurează formația, stilul și jucătorii preferați din loturile eligibile.','Turneele rămân simulate la finalul sezonului; planul național este separat de cel al clubului, iar preferințele influențează convocările și forța echipei. Rezultatele și reputația sunt salvate.','Verifică selecția înaintea turneelor din sezoanele pare.']);
manual175.push(['Finanțe','Redresare financiară','club','redresare','Un sold negativ, salarii nesustenabile sau un deficit anticipat pot cere restructurare. În Club → Redresare verifici costurile, datoriile și mandatul.','Planul este autorizat explicit. La salarii nesustenabile se pot propune și renegocieri ale contractelor active, o dată pe sezon, cu reducere de cel mult 30% și drept de refuz. Mandatul dinamic permite o reducere de cost fără prelungirea duratei, chiar dacă salariul rămas depășește limita pentru achiziții noi. Soldul negativ devine datorie separată, nu bani primiți gratuit. Dobânda simplă este 1% pe sezon, fără capitalizare; până la 45% din numerarul peste rezerva de șase luni se folosește pentru plăți. Dividendele și investițiile noi se opresc cât planul este activ.'],['Finanțe','Staff și facilități în criză','club','redresare','Personalul este restructurat în funcție de veniturile interne (plafon staff 17%) și limita salarială totală. Facilitățile pot trece temporar la un nivel activ mai mic, păstrând nivelul instalat.','Abonamentele deja vândute sunt protejate; redeschiderea etapizată este disponibilă dacă prognoza și rezerva o permit. Contractele staffului sunt modelate simplificat, fără indemnizații de concediere.'],['Finanțe','Mandat blocat și redresare automată','club','redresare','Mandatul fix zero blochează operațiunile financiare. Activarea mandatului dinamic este o decizie separată.','Redresarea automată cere autorizare și responsabilitățile Angajări staff/Rambursări credit setate pe Automat. Nu se măresc limitele fixe fără consimțământ; se permit prelungiri eligibile fără creșteri salariale și recrutări gratuite sustenabile.'],['Club și infrastructură','Patrimoniu și legende','club','patrimoniu','Patrimoniul păstrează trofee, sezoane, recordurile de goluri și apariții ale cluburilor antrenate. Se conservă la schimbarea clubului.','Datele vechi sunt importate numai dacă există în salvare. Metadatele jucătorilor și rivalitățile se înregistrează din versiunea 2.7.'],['Carieră și progres','Foști jucători și generații','club','patrimoniu','Jucătorii care se retrag după apariții suficiente pot intra în formare și reveni în staff după minimum două sezoane.','Calificarea și posturile disponibile limitează recrutarea. Generațiile de academie se bazează pe apariții reale în sezon; eticheta generație de aur cere minimum patru produse proprii și top 3 sau trofeu.'],['Competiții','Cupa și preliminariile europene','liga','eu','Țările fără locuri directe trimit câștigătoarea cupei în preliminarii dacă nu este deja calificată pe alt traseu.','Accesul în preliminarii nu garantează intrarea în faza ligii. Jocul păstrează rezultatul traseului nou, dar nu recalculează sezoanele istorice.']);
function manualCount175(n,chapters=null){const en=globalThis.MFI18n?.getLanguage()==='en';return chapters===null?(en?n+' lessons found':n+' lecții găsite'):(en?n+' lessons · '+chapters+' chapters':n+' lecții · '+chapters+' capitole');}
function manualText175(value){return globalThis.MFI18n?.translate(value??'')??(value??'');}
function manualHTML175(){const groups=[...new Set(manual175.map(x=>x[0]))];return `<section class="panel guide manual175"><h2 data-mf-static>Manualul managerului</h2><p data-mf-static>Învață pe capitole sau caută o regulă. Fiecare lecție explică mecanica și o decizie practică.</p><label class="ux173filter" data-mf-static>Caută în manual<input type="search" id="manual175search" data-mf-translate-placeholder placeholder="Ex. xG, salarii, promovare"></label><p id="manual175count" aria-live="polite">${manualCount175(manual175.length,groups.length)}</p>${groups.map(g=>`<details class="manual175chapter"><summary>${esc(manualText175(g))} <small>(${manual175.filter(x=>x[0]===g).length})</small></summary>${manual175.filter(x=>x[0]===g).map(x=>`<details class="manual175lesson" data-manual175="${esc(x.join(' ')+' '+x.map(manualText175).join(' '))}"><summary>${esc(manualText175(x[1]))}</summary><p><b>${esc(manualText175(x[4]))}</b></p>${x[5]?`<h4 data-mf-static>Cum funcționează</h4><p>${esc(manualText175(x[5]))}</p>`:''}${x[6]?`<h4 data-mf-static>Decizie practică</h4><p>${esc(manualText175(x[6]))}</p>`:''}${x[2]==='ghid'&&x[3]==='reguli'?'':action173(x[2],x[3],'Deschide '+title173(x[2],x[3]))}</details>`).join('')}</details>`).join('')}<button class="btn ghost small" data-action="tutshow" data-mf-static>Reia tutorialul</button></section>`;}
// Manual integrated directly into viewGuide.
document.addEventListener('input',e=>{if(e.target.id!=='manual175search')return;const fold=x=>x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();const words=fold(e.target.value).trim().split(/\s+/).filter(Boolean);let count=0;for(const c of document.querySelectorAll('.manual175chapter')){let n=0;for(const l of c.querySelectorAll('.manual175lesson')){l.hidden=!words.every(w=>fold(l.dataset.manual175).includes(w));if(!l.hidden)n++;}c.hidden=!n;c.open=!!words.length&&!!n;count+=n;}document.querySelector('#manual175count').textContent=words.length?manualCount175(count):manualCount175(manual175.length,document.querySelectorAll('.manual175chapter').length);});

manual175.push(['Meci și tactică','Transmisia 2D și fazele','meci','raport','Alege Transmisie, 3 zone, 9 zone, Jucători sau Șuturi.','Pozițiile jucătorilor sunt o reprezentare aproximativă a liniilor; traseul mingii și șuturile provin din simulare.']);
manual175.push(['Carieră și progres','Centrul de presă MF Sport','mesaje','presa','În Mesaje → Centrul de presă găsești cronici și conferințe.','Cronica pornește din 2.8 și reține maximum 60 de articole, fără a reconstitui retroactiv istoricul. Răspunsurile presei au efectele existente.']);

manual175.push(['Carieră și progres','Arhiva financiară pe termen lung','club','patrimoniu','Patrimoniul păstrează bilanțurile sumare ale tuturor sezoanelor disponibile.','Tabloul financiar detaliat rămâne limitat la ultimele 100 de sezoane pentru a controla mărimea salvării. Din 2.9.1, bilanțurile sumare din patrimoniu nu mai sunt eliminate când ies din această fereastră. Datele deja pierdute în edițiile anterioare nu se inventează.']);
if(developerUI2913)manual175.push(['Salvare','Laboratorul de testare 2.9','ghid','diagnostic','Testează 1, 3, 5, 10, 25, 50, 100, 200 sau 500 de sezoane pe o copie a carierei.','Testul rulează separat, nu înlocuiește salvarea și poate fi anulat. Raportul separă erorile structurale de avertismentele sportive și financiare.','Ajustează delegarea și bugetul pe baza raportului.']);
/* Visual match events; simulation and stored events are unchanged. */
const STADIUM295_LABEL={goal:'GOOOOL!',fault:'FAULT',corner:'CORNER',penalty:'PENALTY',yellow:'CARTONAȘ GALBEN',red:'CARTONAȘ ROȘU',shot:'OCAZIE!',miss:'ȘUT PE LÂNGĂ',injury:'ACCIDENTARE',kickoff:'FLUIER DE START',restart:'REPRIZA A DOUA',half:'PAUZĂ',final:'FLUIER FINAL'};
let stadium295Queue=[],stadium295Timer=null,stadium295Current=null,stadium295Until=0,stadium295Serial=0;
function stadiumReady295(){return typeof document!=='undefined'&&document.visibilityState!=='hidden'&&!!document.querySelector('#view .board .pitchview');}
function stadiumEvents295(frames,at,parts=[],withClock=true){const ev=[];if(withClock&&at===0)ev.push({kind:'kickoff',min:0});for(const f of frames||[]){if(withClock&&f.min===46)ev.push({kind:'restart',min:46});if(Array.isArray(f.stadium295)){ev.push(...f.stadium295);}else{ // Migration: only recover events supported by older match data.
 for(const s of f.shots||[]){if(s.source==='corner')ev.push({kind:'corner',min:f.min,side:s.side});if(s.source==='penalty')ev.push({kind:'penalty',min:f.min,side:s.side,name:s.name});if(s.source==='freekick')ev.push({kind:'fault',min:f.min,side:s.side,name:s.name});ev.push({kind:s.goal?'goal':s.on?'shot':'miss',min:f.min,side:s.side,name:s.name,score:s.goal?f.score?.join('–'):undefined});}
 const part=parts.find(p=>p.trace?.length===1&&p.trace[0].min===f.min);if(part)for(let side=0;side<2;side++){const recorded=ev.filter(x=>x.min===f.min&&x.kind==='corner'&&x.side===side).length;for(let i=recorded;i<(part.stats?.corners?.[side]||0);i++)ev.push({kind:'corner',min:f.min,side});}for(const p of parts)for(const card of p.cards||[])if(card.min===f.min){if(card.type==='yellow')ev.push({kind:'fault',min:f.min,side:card.us?0:1,name:card.name});ev.push({kind:card.type,min:f.min,side:card.us?0:1,name:card.name});}if(/lovitură liberă/i.test(f.text||'')&&!ev.some(x=>x.min===f.min&&x.kind==='fault'))ev.push({kind:'fault',min:f.min});}
 if(withClock&&(f.min===45||f.min===90))ev.push({kind:f.min===45?'half':'final',min:f.min,score:f.score?.join('–')});}return ev.filter(e=>STADIUM295_LABEL[e.kind]);}
function stadiumDuration295(e){const visual={goal:1800,final:1550,miss:600,shot:900,corner:1100};return visual[e.kind]||950;}
function stadiumRemaining295(){return Math.max(0,stadium295Until-Date.now());}
function stadiumPaint295(){const pitch=document.querySelector('#view .board .pitchview');if(!pitch)return;const old=pitch.querySelector('.stadium295overlay'),e=stadium295Current;if(!e){old?.remove();pitch.classList.remove('stadium295goal');return;}const svg=pitch.querySelector('svg'),py=svg?svg.getBoundingClientRect().top-pitch.getBoundingClientRect().top+svg.getBoundingClientRect().height/2:null;if(old?.dataset.serial===String(e.serial)){if(py!==null)old.style.top=py+'px';return;}old?.remove();const el=document.createElement('div');el.className='stadium295overlay stadium295-'+e.kind;el.dataset.serial=String(e.serial);if(py!==null)el.style.top=py+'px';el.setAttribute('role','status');el.setAttribute('aria-live','polite');const top=document.createElement('small');top.dataset.mfText='';top.textContent=(e.summary?'REZUMAT FAZE':'MF SPORT · LIVE')+' · '+e.min+'′';const title=document.createElement('strong');title.dataset.mfText='';title.textContent=STADIUM295_LABEL[e.kind];const sub=document.createElement('span');sub.textContent=[e.team,e.name,e.score].filter(Boolean).join(' · ');el.append(top,title,sub);pitch.append(el);pitch.classList.toggle('stadium295goal',e.kind==='goal');}
function stadiumClear295(){if(stadium295Timer!==null)clearTimeout(stadium295Timer);stadium295Timer=null;stadium295Queue=[];stadium295Current=null;stadium295Until=0;if(typeof document.querySelector==='function')stadiumPaint295();}
function stadiumNext295(){stadium295Timer=null;if(!stadiumReady295()||!stadium295Queue.length){stadium295Current=null;stadium295Until=0;stadiumPaint295();return;}const e=stadium295Queue.shift();stadium295Current=e;stadiumPaint295();const duration=stadiumDuration295(e);stadium295Until=Date.now()+duration+stadium295Queue.reduce((n,x)=>n+stadiumDuration295(x),0);stadium295Timer=setTimeout(stadiumNext295,duration);}
function stadiumPresent295(events,opts={}){if(!stadiumReady295()||!events.length)return;stadiumClear295();const m=state?.live?nextFixture():state?.last?.mine;stadium295Queue=events.map(e=>{const side=e.side;return {...e,serial:++stadium295Serial,summary:!!opts.summary,team:side===0?teamName(0):side===1&&m?teamName(m.opp??(m.h===0?m.a:m.h)):'',home:side===undefined?undefined:side===(m?.h===0?0:1)};});stadium295Until=Date.now()+stadium295Queue.reduce((n,e)=>n+stadiumDuration295(e),0);stadiumNext295();}
presentMatchEvents28=function(frames,at,opts={}){const parts=state?.live?.parts||state?.last?.mine?.parts||[];const ev=opts.finish?[{kind:'final',min:90,score:state?.last?.mine?`${state.last.mine.gh}–${state.last.mine.ga}`:''}]:stadiumEvents295(frames,at,parts);stadiumPresent295(ev,{summary:opts.summary||frames.length>1});};
const stadiumRender295=render;render=function(){stadiumRender295();if(!stadiumReady295()){stadiumClear295();return;}stadiumPaint295();};
const stadiumHandle295=handleLive23;handleLive23=function(a,t){if(['play','live23start','live23advance','live23finish'].includes(a)||(a==='live23auto'&&liveAuto23))stadiumClear295();return stadiumHandle295(a,t);};
const stadiumPause295=pauseAuto23;pauseAuto23=function(update=true){const was=!!liveAuto23;stadiumPause295(update);if(was)stadiumClear295();};
const stadiumStopReplay295=stopReplay;stopReplay=function(){if(replayTimer!==null)stadiumClear295();stadiumStopReplay295();};
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')stadiumClear295();});window.addEventListener('pagehide',()=>{stadiumClear295();});

manual175.push(['Competiții','Coeficienți și națională 2.9.6','liga','world','În Ligi → Națională alege mandatul separat al selecționatei: manual sau delegat AI, inclusiv convocări, formație și stil.','În cupele europene, calculul coeficientului include preliminariile din următoarea tragere la sorți și păstrează până la 5 ani. Istoricul vechi nu se inventează.']);

// 2.9.7 - presentation only: facilities and staff use existing financial rules/actions.
let staffDept297='all',staffStatus297='all',facilityDept297='all',staffPage298=0;
const ROLE297={general:'DG',fizio:'FT',secund:'AS',fizic:'PF',portari:'AP',psiholog:'PS',contracte:'NC',finante:'DF',media:'PR',ofensiv:'AT',defensiv:'AD',fixe:'FF',medic:'MD',analist:'AN',sportiv:'DS',tehnic:'DT',scouting:'SS',scout:'SC',academie:'DA',imprumut:'MI',stadion:'ST',comercial:'DC'};
function progress297(n,max,label){const pc=Math.round(clamp(n/Math.max(1,max),0,1)*100);return `<div class="club297bar" role="progressbar" aria-label="${esc(label)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pc}"><i style="width:${pc}%"></i></div>`;}
function level297(n,max=5){return `<div class="club297level" aria-label="Nivel ${n} din ${max}">${Array.from({length:max},(_,i)=>`<i class="${i<n?'active':''}"></i>`).join('')}</div>`;}
function metric297(label,value){return `<div><small>${esc(label)}</small><b>${esc(String(value))}</b></div>`;}
function select297(id,label,opts,value){return `<label>${esc(label)}<select id="${esc(id)}">${opts.map(([k,t])=>`<option value="${esc(k)}" ${k===value?'selected':''}>${esc(t)}</option>`).join('')}</select></label>`;}
function modeLabel297(k){const d=delegation241();return MODES241[d.modes[k]]||d.modes[k]||'Manual';}
function staffCard297(k,x,c,mx){const l=c.staff[k]||0,p=staffRecord26(k),renew=p&&p.until26<=state.season,retiring=p&&p.age>=65,cap=l>=mx,top=l===5,check=cap?null:staffHireCheck26(k,l+1,false,false),canRenew=renew&&staffHireCheck26(k,l,true,false).ok;const status=!l?'Post vacant':renew?'Contract la termen':retiring?'Succesiune necesară':top?'Nivel maxim':cap?'Plafonul diviziei':'În dezvoltare';const tone=!l||renew||retiring?'attention':top?'good':'neutral';const initials=p?p.name.split(/\s+/).slice(0,2).map(v=>v[0]).join('').toUpperCase():ROLE297[k]||'ST';return `<article class="club297card staff297card" data-role297="${esc(k)}"><div class="club297cardhead"><div class="staff297avatar ${p?'':'vacant'}" aria-hidden="true"><svg viewBox="0 0 42 46" aria-hidden="true"><circle cx="21" cy="14" r="9" fill="currentColor" opacity=".55"/><path d="M5 43V35c0-9 7-14 16-14s16 5 16 14v8Z" fill="currentColor" opacity=".26"/></svg><span>${esc(initials)}</span></div><div class="club297identity"><b>${esc(x.name)}</b><small ${p?'':'data-mf-text'}>${p?esc(p.name):'Niciun specialist angajat'}</small></div><span class="club297number">${l}<small>/5</small></span></div><div class="club297statusrow"><span class="club297status ${tone}">${status}</span>${level297(l)}</div><div class="club297metrics staff297metrics">${metric297('Salariu / săpt.',money(staffWage(l,k)))}${metric297('Contract',p?'S'+p.until26:'—')}${metric297('Vârstă',p?p.age+' ani':'—')}${metric297('Experiență',p?p.experience+' ani':'—')}</div><div class="club297next"><b data-mf-static>Beneficii active</b><p>${esc(staffEffectsRC5(k,l))}</p>${l<mx?`<small>Nivel următor: ${esc(staffEffectsRC5(k,l+1))} · +${money(staffWage(l+1,k)-staffWage(l,k))}/săpt.</small>`:''}</div>${cap?`<div class="club297next">${top?'Competență maximă.':`Maxim disponibil în divizie: ${mx}/5.`}</div>`:`<div class="club297action"><div><small>${l?'Modernizare la nivel '+(l+1):'Angajare · nivel 1'}</small><b>${money(staffWage(l+1,k)*10)}</b><small>Salariu nou ${money(staffWage(l+1,k))}/săpt.</small></div><button class="btn" data-action="staff" data-v="${esc(k)}" ${check.ok?'':'disabled'}>${l?'Promovează':'Angajează'}</button></div>${check.ok?'':`<p class="club297reason">${esc(check.reason||'Indisponibil momentan')}</p>`}`}${renew?`<div class="club297renew"><button class="btn ghost small" data-action="staff26renew" data-v="${esc(k)}" ${canRenew?'':'disabled'} data-mf-static>Prelungește 3 sezoane</button>${canRenew?'':'<small data-mf-static>Reînnoirea este momentan indisponibilă.</small>'}</div>`:''}<details class="e17details"><summary data-mf-static>Rol, efect și contract</summary><p>${esc(x.desc)}.</p>${p?`<p>${p.age} ani · ${p.experience} ani experiență. Contract până la finalul sezonului ${p.until26}.</p>${retiring?'<p data-mf-static>Pensionarea se face de la 68 de ani. Planifică înlocuirea.</p>':''}<button class="btn ghost small" data-action="fire" data-v="${esc(k)}" ${state.live?'disabled':''} data-mf-static>Concediază</button>`:'<p data-mf-static>Personalul intern acoperă sarcinile delegate dacă postul este vacant.</p>'}</details></article>`;}
function staffPage297(){const c=state.club,mx=STAFF_MAX(),entries=Object.entries(STAFF),employed=entries.filter(([k])=>c.staff[k]>0),maxed=entries.filter(([k])=>(c.staff[k]||0)===5).length,renew=employed.filter(([k])=>staffRecord26(k)?.until26<=state.season).length;const visible=entries.filter(([k,x])=>{if(staffDept297!=='all'&&(staffDept297==='admin')!==!!x.adm)return false;const l=c.staff[k]||0,p=l?staffRecord26(k):null;return staffStatus297==='all'||(staffStatus297==='vacant'&&!l)||(staffStatus297==='grow'&&l<mx)||(staffStatus297==='renew'&&p&&p.until26<=state.season)||(staffStatus297==='max'&&l===5);}).sort((a,b)=>{const urgency=k=>{const p=staffRecord26(k),l=c.staff[k]||0;return !l?0:p?.until26<=state.season?1:l<mx?2:3;};return urgency(a[0])-urgency(b[0])||governHireScore7(b[0],c.staff[b[0]]||0,1)-governHireScore7(a[0],c.staff[a[0]]||0,1);});const per=6,pages=Math.max(1,Math.ceil(visible.length/per));staffPage298=clamp(staffPage298,0,pages-1);const items=visible.slice(staffPage298*per,staffPage298*per+per);return `<div class="club298compact"><section class="panel club298summary"><div class="eyebrow" data-mf-static>RESURSE UMANE</div><h2 data-mf-static>Stafful clubului</h2><div class="cardmetrics">${metric297('Ocupate',employed.length+'/'+entries.length)}${metric297('Nivel 5',maxed+'/'+entries.length)}${metric297('Salarii/săpt.',money(staffWages()))}${metric297('La termen',renew)}</div><p class="note">${esc(modeLabel297('hire'))} · plafon ${mx}/5</p><div class="club298links">${staffLink241()}${label173('club','facilitati','Facilități','btn ghost small')}</div><details><summary data-mf-static>Mandat automat</summary>${staffProgressHTML26()}</details></section><section class="panel club298list"><div class="club297filters">${select297('dept297staff','Departament',[['all','Toate'],['tech','Tehnic'],['admin','Administrativ']],staffDept297)}${select297('status297staff','Stare',[['all','Toate posturile'],['vacant','Vacante'],['grow','Dezvoltare'],['renew','Contracte la termen'],['max','Nivel maxim']],staffStatus297)}</div><p class="club297count">${visible.length} din ${entries.length} posturi · urgentele primele</p>${items.map(([k,x])=>{const l=c.staff[k]||0,p=staffRecord26(k),alert=!l?'Vacant':p?.until26<=state.season?'Contract la termen':p?.age>=65?'Succesiune':p?.name||'—';return `<details class="club298row" name="staff298" data-staff298="${esc(k)}"><summary><span class="club298ident"><b>${esc(x.name)}</b><small>${esc(alert)} · ${x.adm?'Administrativ':'Tehnic'}</small></span><span class="club298level">${l}/5</span><span class="club298money">${money(staffWage(l,k))}<small data-mf-static>/săpt.</small></span><span class="club298chev" aria-hidden="true">⌄</span></summary>${staffCard297(k,x,c,mx)}</details>`;}).join('')||'<p class="note" data-mf-static>Niciun rezultat.</p>'}<div class="ux173pager"><button class="btn ghost small" data-action="staff298page" data-v="${esc(staffPage298-1)}" ${staffPage298===0?'disabled':''} data-mf-translate-aria-label aria-label="Pagina anterioară">‹</button><div><b>${staffPage298+1} / ${pages}</b><small>${items.length} posturi pe pagină</small></div><button class="btn ghost small" data-action="staff298page" data-v="${esc(staffPage298+1)}" ${staffPage298>=pages-1?'disabled':''} data-mf-translate-aria-label aria-label="Pagina următoare">›</button></div></section></div>`;}
function facilityBlockSt(spec) {
 if (state.live) return 'Încheie meciul pentru a începe o lucrare.';
 if (state.seasonOver) return 'Începe sezonul următor.';
 if (spec.limit || spec.level >= spec.max) return 'Nivel maxim atins.';
 if (recovery27()?.facilities?.[spec.key === 'stadium' ? 'capacity' : spec.field] || recoveryActive27()) return 'Planul de redresare blochează investiția.';
 if (spec.strategic298 && !strategicClub294()) return 'Verifică pragurile din planul strategic.';
 if (spec.strategic298 && state.club.budget - spec.cost < 1.5 * eligibleRevenue176().rec) return 'După investiție trebuie să păstrezi o rezervă de 1,5 ani de venit eligibil.';
 return canProject178(spec) ? '' : 'Bugetul sau rezerva disponibilă nu acoperă investiția.';
}
function stadiumPlanSt(capacity, expansion) {
 return `<svg class="st-stadium-plan" viewBox="0 0 360 180" role="img" aria-label="Plan stadion, ${capacity} de locuri${expansion?' și zona extinderii':''}">
  <rect x="10" y="12" width="340" height="156" rx="33" fill="#082a1f" stroke="#698a7a"/>
  <rect x="24" y="23" width="312" height="134" rx="25" fill="#16523b" stroke="#698a7a"/>
  <rect x="56" y="36" width="248" height="108" rx="5" fill="#26664b" stroke="#a8c2b4"/>
  <path d="M180 36v108M56 62h35v56H56m248-56h-35v56h35M56 75h14v30H56m248-30h-14v30h14" fill="none" stroke="#c1d5ca"/>
  <circle cx="180" cy="90" r="22" fill="none" stroke="#c1d5ca"/>
  ${expansion?'<path d="M42 25h276" stroke="#f4c53d" stroke-width="4" stroke-dasharray="6 5"/>':''}
 </svg>`;
}
function facilitiesSt() {
 const S=state, c=S.club, specs=facilitySpecs(c);
 const mandate=effectiveMandate26(), delegation=delegation241();
 const active=spec=>S.projects.find(project=>project.key===spec.key);
 const card=(spec, stadium=false)=>{
  const job=active(spec), blocked=facilityBlockSt(spec), hasNext=!(spec.limit || spec.level>=spec.max);
  const title=stadium ? 'Extinde stadionul' : 'Modernizează';
  const credit=!canCommit(spec.cost,spec.delta)&&stadiumCredit178(spec)>0;
  const automatic=delegation.modes.projects!=='manual' && !job && hasNext ? projectCheck294(spec,mandate) : null;
  const levels=stadium?'':`<div class="st-levels" aria-label="Nivel ${spec.level} din ${spec.max}">${Array.from({length:5},(_,i)=>`<i class="${i<spec.level?'filled':''}"></i>`).join('')}</div>`;
  return `<article class="panel st-facility${stadium?' st-stadium':''}"><div class="st-facility-head"><div><h2>${esc(spec.name)}</h2><strong>${stadium?esc(spec.value):'Nivel '+spec.level+' / '+spec.max}</strong></div>
  ${stadium?`<span>${Math.round(100*expectedAttendance(c)/Math.max(1,c.capacity))}% ocupare estimată</span>`:levels}</div>
  ${stadium?stadiumPlanSt(c.capacity,hasNext):''}
  ${job?`<p>În lucru · ${job.remaining} etape rămase</p><progress max="${job.duration}" value="${job.duration-job.remaining}" data-mf-translate-aria-label aria-label="Progresul lucrării"></progress>`:hasNext?`<p>${esc(spec.benefit)} · ${spec.duration} etape · +${money(spec.delta)} / etapă</p>
  <div class="st-facility-actions"><strong>${money(spec.cost)}</strong><button type="button" class="btn ${stadium?'st-primary':'ghost'}" data-action="project" data-v="${esc(spec.key)}" ${blocked?'disabled':''}>${credit?title+' cu credit':title}</button></div>${blocked?`<small class="note">${esc(blocked)}</small>`:''}`:`<p class="note">${esc(blocked)}</p>`}
  ${automatic?`<p class="note">AI · ${automatic.ok?'eligibilă pentru investiție':esc(automatic.reason||'în așteptare')}</p>`:''}
  <details><summary data-mf-static>Efecte și detalii</summary><p>${esc(spec.desc)}</p></details>
  </article>`;
 };
 const sports=['training','academy','scoutnet','medical'];
 const stadium=specs.find(spec=>spec.key==='stadium');
 const ordinary=specs.filter(spec=>!spec.strategic298 && spec.key!=='stadium');
 const strategic=specs.filter(spec=>spec.strategic298);
 const ticket=`<article class="panel st-facility"><h2 data-mf-static>Abonamente</h2><p>${c.stN||0} abonamente · ${c.seasonTix?'Active':'Oprite'}</p><button type="button" class="btn ghost" data-action="tix">${c.seasonTix?'Oprește':'Activează'}</button></article>`;
 const selected=key=>facilityDept297==='all'||facilityDept297===key;
 const filter=select297('dept297facility','Secțiune',[['all','Toate facilitățile'],['sport','Pregătire'],['stadium','Stadion și comerț'],['strategic','Proiecte strategice']],facilityDept297);
 const stadiumPanel=selected('stadium')?card(stadium,true):'';
 return `<div class="st-facility-tools"><div class="club297filters single">${filter}</div>
  ${label173('club','responsabilitati','Mandat AI','btn ghost small')}${label173('club','staff','Staff','btn ghost small')}</div>
  <div class="st-facility-grid">${stadiumPanel?`<div>${stadiumPanel}</div>`:''}<div>
  ${selected('sport')?`<h2 data-mf-static>Pregătire și dezvoltare</h2><div class="st-facility-cards">${ordinary.filter(spec=>sports.includes(spec.key)).map(spec=>card(spec)).join('')}</div>`:''}
  ${selected('stadium')?`<h2 data-mf-static>Stadion și comerț</h2><div class="st-facility-cards">${ordinary.filter(spec=>!sports.includes(spec.key)).map(spec=>card(spec)).join('')}${ticket}</div>`:''}
  ${selected('strategic')?`<section class="st-strategic"><h2 data-mf-static>Proiecte strategice</h2>${strategic.length?`<div class="st-facility-cards">${strategic.map(spec=>card(spec)).join('')}</div>`:'<p class="note" data-mf-static>Disponibile de la 20.000 de locuri și nivelul 4 la antrenament și academie.</p>'}</section>`:''}
  <details class="panel"><summary data-mf-static>Planul de investiții și condițiile strategice</summary>${investmentStatus294()}${strategicPlan294()}</details>
 </div></div>`;
}
const viewClub297=viewClub;viewClub=function(){const v=current173('club');if(v==='staff')return page173('club',v,staffPage297());if(v==='facilitati')return page173('club',v,facilitiesSt());return viewClub297();};
const oldHandle298=handleE12;handleE12=function(a,t){if(a==='staff298page'){staffPage298=Math.max(0,+t.dataset.v||0);render();return true;}return oldHandle298(a,t);};
const oldChange297=handleE12Change;handleE12Change=function(el){if(state&&el){if(el.id==='country298'&&marketDivisions161(el.value).length){marketCountry298=el.value;marketDiv298=marketDivisions161(el.value)[0];render();return true;}if(el.id==='div298'&&marketDivisions161(marketCountry298||activeCode()).includes(+el.value)){marketDiv298=+el.value;render();return true;}if(el.id==='dept297staff'&&['all','tech','admin'].includes(el.value)){staffDept297=el.value;staffPage298=0;render();return true;}if(el.id==='status297staff'&&['all','vacant','grow','renew','max'].includes(el.value)){staffStatus297=el.value;staffPage298=0;render();return true;}if(el.id==='dept297facility'&&['all','sport','stadium','strategic'].includes(el.value)){facilityDept297=el.value;render();return true;}}return oldChange297(el);};
const oldReset297=resetNavigation172;resetNavigation172=function(){oldReset297();staffDept297=staffStatus297=facilityDept297='all';staffPage298=0;marketCountry298='';marketDiv298=0;};
manual175.push(['Club și infrastructură','Tablou de bord staff și facilități 2.9.7','club','staff','Filtrează posturile după departament și stare; salariul, contractul, costul modernizării și blocajele apar în card.','În Facilități vezi toate proiectele, durata, capacitatea și progresul. Deciziile financiare folosesc în continuare regulile din 2.9.6.']);


// 2.9.9 Information architecture: view-local paging, focus groups and progressive disclosure.
// This layer is UI only, outside the simulation worker. It never mutates career data.
let ux299Groups={},ux299Pages={};
function compact299(){return pref28('density299','compact')!=='expanded';}
function el299(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;}
function fold299(nodes,label,open=false){const items=nodes.filter(Boolean);if(!items.length||!items[0].parentElement)return;const d=el299('details','ux299fold'),s=el299('summary','',label);d.open=open;items[0].before(d);d.append(s,...items);return d;}
function group299(root,key,groups){
 groups=groups.filter(g=>g.nodes.length);if(groups.length<2)return;
 const all=groups.flatMap(g=>g.nodes),first=all.slice().sort((a,b)=>a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1)[0];
 const nav=el299('nav','ux299groups');nav.setAttribute('aria-label','Informații pe categorii');
 const label=el299('span','ux299groupcaption','Afișează');const buttons=el299('div','ux299groupbuttons');nav.append(label,buttons);first.before(nav);
 const panels=groups.map((g,i)=>{const box=el299('div','ux299group');box.id='ux299-group-'+key.replace(/[^a-z0-9]/gi,'-')+'-'+i;g.nodes[0].before(box);box.append(...g.nodes);return box;});
 let selected=Math.min(groups.length-1,Math.max(0,ux299Groups[key]||0));
 const btns=groups.map((g,i)=>{const b=el299('button','',g.label);b.type='button';b.setAttribute('aria-controls',panels[i].id);buttons.append(b);return b;});
 function show(i){selected=i;ux299Groups[key]=i;panels.forEach((p,j)=>p.hidden=j!==i);btns.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));}
 btns.forEach((b,i)=>b.addEventListener('click',()=>show(i)));show(selected);
}
function pageNodes299(nodes,key,size,anchor){
 if(nodes.length<=size)return;let p=Math.min(Math.max(0,ux299Pages[key]||0),Math.ceil(nodes.length/size)-1),total=Math.ceil(nodes.length/size);
 const nav=el299('nav','ux299pager');nav.setAttribute('aria-label','Paginare listă');const prev=el299('button','btn ghost small','‹'),next=el299('button','btn ghost small','›'),txt=el299('span','');prev.type=next.type='button';prev.setAttribute('aria-label','Pagina anterioară');next.setAttribute('aria-label','Pagina următoare');txt.setAttribute('aria-live','polite');nav.append(prev,txt,next);anchor.after(nav);
 const show=()=>{ux299Pages[key]=p;nodes.forEach((x,i)=>x.hidden=i<p*size||i>=(p+1)*size);prev.disabled=p===0;next.disabled=p===total-1;txt.textContent=`${p*size+1}–${Math.min(nodes.length,(p+1)*size)} din ${nodes.length} · ${p+1}/${total}`;};
 const go=d=>{p=Math.max(0,Math.min(total-1,p+d));show();const top=nodes[p*size]?.getBoundingClientRect().top||0;if(top<parseInt(getComputedStyle(document.documentElement).getPropertyValue('--uiTop172'))+20)nodes[p*size]?.scrollIntoView({block:'start'});};prev.addEventListener('click',()=>go(-1));next.addEventListener('click',()=>go(1));show();
}
function headings299(panel,selector='h3'){return [...panel.querySelectorAll(':scope > '+selector)];}
function foldHeading299(panel,heading,label){const nodes=[heading];for(let n=heading.nextElementSibling;n&&n.tagName!=='H3'&&n.tagName!=='H2'&&!n.classList.contains('ux299fold');n=n.nextElementSibling)nodes.push(n);return fold299(nodes,label||heading.textContent.trim());}
function enhance299(){
 if(!state)return;const r=$('#view'),v=nav173[tab]?current173(tab):'',key=tab+'-'+v,compact=compact299();r.classList.toggle('ux299compact',compact);r.dataset.ux299route=key;document.documentElement.dataset.ux299=compact?'compact':'expanded';
 if(!compact)return;
 const mobile=!desktop176(),panels=[...r.children].filter(e=>e.matches('section.panel,details.panel')),find=(q)=>panels.find(x=>x.matches(q)),named=(s)=>panels.find(x=>x.querySelector(':scope > h2')?.textContent.includes(s));
 if(key==='mesaje-presa'){const hero=r.querySelector('.im28presshero');if(hero){hero.classList.add('ux299presshero');const intro=hero.querySelector('p');if(intro)fold299([intro],'Despre MF Sport');}const question=find('.im28pressquestion');if(question){question.classList.add('ux299question');}}
 if(key==='liga-national296'){
  const intro=panels[0],mandate=find('.nat296'),roster=named('Lot convocat');
  if(intro){const notes=[...intro.querySelectorAll(':scope > p.note,:scope > .ux173explain')];if(notes.length)fold299(notes,'Calendar și reguli');const s=intro.querySelector('#e17national')?.closest('label');if(s&&state.nationalCoach)fold299([s],'Selecționată · '+state.nationalCoach);}
  if(mandate){const m=mandate.querySelector('.nat296modes'),manual=mandate.querySelector('.nat296manual');if(m)fold299([m,manual].filter(Boolean),'Mandat detaliat · 3 responsabilități');const ds=[...mandate.querySelectorAll(':scope > details.e17details')],pitch=ds.find(x=>x.querySelector('.nat296pitch'));if(pitch)pitch.open=!mobile;const picks=ds.filter(x=>x.querySelector('[data-action=n26pick]')),reset=mandate.querySelector(':scope > [data-action=n26reset]');if(picks.length)fold299([...picks,reset].filter(Boolean),'Preferințe de convocare · control manual');} 
  if(roster){const rows=[...roster.querySelectorAll('.national174row')];if(rows.length)pageNodes299(rows,key+'-roster',mobile?7:12,rows.at(-1));}
  group299(r,key,[{label:'Mandat',nodes:[mandate].filter(Boolean)},{label:'Convocări',nodes:[roster].filter(Boolean)}]);
 }
 if(key==='liga-world')group299(r,key,[{label:'Competiții',nodes:panels.filter(x=>!x.matches('.archive292,.wealth292'))},{label:'Palmares',nodes:panels.filter(x=>x.matches('.archive292'))},{label:'Economie AI',nodes:panels.filter(x=>x.matches('.wealth292'))}]);
 if(key==='liga-eu'){const panel=panels[0];if(panel){for(const d of panel.querySelectorAll('details.ux173profile')){const sum=d.querySelector(':scope > summary');if(sum?.textContent.includes('Faza ligă')){d.open=false;for(const table of d.querySelectorAll('table')){const rows=[...table.querySelectorAll('tbody > tr')];pageNodes299(rows,key+'-euro-'+(euView||'')+'-'+(userComp()||'all'),mobile?10:14,table.closest('.tbl-wrap')||table);}}}}group299(r,key,[{label:'Competiția',nodes:panels.slice(0,1)},{label:'Calificări',nodes:panels.slice(1)}]);}
 if(key==='club-responsabilitati'){
  const top=panels[0];if(top){const progress=top.querySelector(':scope > .coach24strip,:scope > .check,:scope > .panel,:scope > .e17details');if(progress&&!progress.matches('details'))fold299([progress],'Progresul staffului');const note=top.querySelector(':scope > p.note:not([role])');if(note)fold299([note],'Cum funcționează delegarea');}
  const list=panels.at(-1);if(list&&list!==top){const rows=[...list.querySelectorAll(':scope > .deleg241row')];if(rows.length&&staffTab241!=='log'){rows.forEach(x=>{const selects=x.querySelector('.deleg241selects'),h=x.querySelector(':scope > b'),sub=x.querySelector(':scope > small'),task=selects?.querySelector('[data-d241task]');if(!selects||!h||!task)return;const d=el299('details','ux299task');const s=el299('summary',''),name=el299('b','',h.textContent),status=el299('span','',MODES241[task.value]||task.value);s.append(name,status);x.prepend(d);d.append(s);if(sub)d.append(sub);d.append(selects);h.remove();});}}
 }
 if(key==='club-redresare')group299(r,key,[{label:'Redresare',nodes:panels.slice(0,1)},{label:'Facilități',nodes:panels.slice(1)}]);
 if(key==='lot-vestiar')group299(r,key,[{label:'Rezumat',nodes:panels.slice(0,1)},{label:'Discuții',nodes:panels.slice(1)}]);
 if(key==='meci-adversar')group299(r,key,[{label:'Raport tactic',nodes:panels.slice(0,2)},{label:'Lot și formă',nodes:panels.slice(2)}]);
 if(key==='meci-calendar')group299(r,key,[{label:'Campionat',nodes:panels.slice(0,1)},{label:'Următoarele',nodes:panels.slice(1)}]);
 if(key==='club-patrimoniu'&&panels.length>1){const rec=panels.at(-1);const hs=headings299(rec);if(hs.length>=2)for(const h of hs.reverse())foldHeading299(rec,h);}
 if(key==='club-istoric'){const panel=panels[0];if(panel){for(const row of panel.querySelectorAll(':scope > .hrow')){const meta=row.querySelector(':scope > .pmeta'),more=row.querySelector(':scope > .more');if(meta){if(more)more.remove();meta.classList.remove('clamp');fold299([meta],'Sezoane');}}for(const d of panel.querySelectorAll(':scope > details.ux173profile'))d.open=false;}}
 if(key==='club-finante-detaliate'){const market=find('.market298');if(market)fold299([market],'Piața jucătorilor · valori și inflație');}
 if(key==='meci-tactica'&&mobile){const estimate=find('.t22summary');if(estimate)fold299([estimate],'Estimare și recomandări tactice');}
 if(key==='ghid-diagnostic'){const perf=panels.find(x=>x.querySelector('h2')?.textContent.includes('Performanță'));if(perf)fold299([perf],'Performanță grafică');}
 if(key==='meci-home'&&mobile){const on=find('.onboarding');if(on){on.classList.add('ux299onboarding');const p=on.querySelector('p');if(p&&p.textContent.length>80&&!p.querySelector('button'))fold299([p],'Despre acest pas');}}
 if(key==='piata-oferte'){
  const panel=panels.find(x=>x.querySelector(':scope > .stats')),ffp=[...r.children].find(x=>x.matches('.check')&&x.textContent.includes('Fair-play'));
  if(panel){const head=panel.querySelector(':scope > h2'),stats=panel.querySelector(':scope > .stats'),windowNotice=panel.querySelector(':scope > .check'),rules=panel.querySelector(':scope > .ux173explain'),filters=panel.querySelector(':scope > .ux173filters');
   if(head&&stats){const top=el299('div','ux299markethead');head.before(top);top.append(head,stats);}
   if(ffp||windowNotice){const flags=el299('div','ux299marketflags');(filters||panel.children[0]).before(flags);const ffpNote=ffp?.querySelector(':scope > .ux173explain');if(ffpNote)ffpNote.remove();flags.append(...[ffp,windowNotice].filter(Boolean));if(rules||ffpNote){const anchor=rules||flags;const d=el299('details','ux299fold ux299marketrules'),s=el299('summary','','Reguli FFP și transferuri');d.append(s);anchor.after(d);for(const n of [ffpNote,rules].filter(Boolean)){const body=[...n.children].filter(x=>x.tagName!=='SUMMARY');d.append(...body);n.remove();}}}
  }
 }
 // Contract and market rows expose the decision context first; operations stay in the same row.
 if(mobile||compact){
  const rows=[...r.querySelectorAll('ul.plist > li')];for(const li of rows){const info=li.children[1],rating=li.children[0];if(!info?.querySelector('.pname')||!rating||li.querySelector('.ux299rowdetail'))continue;const actions=[...li.children].slice(2),meta=[...info.children].filter(x=>x.matches('.pmeta'));for(const m of meta){if(m.nextElementSibling?.matches('.more'))m.nextElementSibling.remove();m.classList.remove('clamp');}
   const important=key==='lot-contracte'?meta.find(x=>/contract|\/săpt\.|salari/i.test(x.textContent)):key==='piata-oferte'?meta.find(x=>/\/săpt\./.test(x.textContent)):meta[0];const toFold=meta.filter(x=>x!==important);if(!toFold.length&&(!actions.length||actions.every(x=>x.matches('.ux173profilebtn'))))continue;
   const d=el299('details','ux299rowdetail'),s=el299('summary','',window.MFI18n?.getLanguage()==='en'?'Details & actions':'Detalii și acțiuni');d.append(s);if(actions.some(x=>x.querySelector('.danger,[data-action=renew]')||x.matches('.danger,[data-action=renew]'))||(pending&&actions.some(x=>[...x.querySelectorAll('[data-id]')].some(b=>pending.split(':').includes(b.dataset.id)))))d.open=true;
   const body=el299('div','ux299rowbody');body.append(...toFold,...actions);d.append(body);info.append(d);li.classList.add('ux299playerrow');
  }
  for(const [i,ul] of [...r.querySelectorAll('ul.plist')].entries()){if(ul.nextElementSibling?.matches('.ux173pager,.ux299pager'))continue;const items=[...ul.children].filter(x=>x.matches('li')&&!x.classList.contains('muted'));if(items.length>7)pageNodes299(items,key+'-players-'+i,7,ul);}
 }
 if(!mobile&&['lot-contracte','piata-oferte'].includes(key)){
  for(const row of r.querySelectorAll('table.wide176 tbody > tr')){const cell=row.lastElementChild,acts=cell?.querySelector('.acts');if(!acts)continue;const buttons=acts.querySelectorAll('button');if(buttons.length<2)continue;const d=fold299([acts],'Acțiuni',!!acts.querySelector('.danger,[data-action=renew]'));if(d)d.classList.add('ux299tableactions');}
  for(const cell of r.querySelectorAll('td.parity292player,td.parity292market')){const meta=[...cell.querySelectorAll(':scope > .pmeta')];for(const m of meta){if(m.nextElementSibling?.matches('.more'))m.nextElementSibling.remove();m.classList.remove('clamp');}if(meta.length>1){const d=fold299(meta.slice(1),'Detalii');if(d)d.classList.add('ux299tableinfo');}}
 }
 if(mobile&&key==='lot-jucatori'){const pitch=r.querySelector('.st-team-layout');if(pitch&&!pitch.closest('details'))fold299([pitch],window.MFI18n?.getLanguage()==='en'?'Line-up and substitutes':'Titulari și rezerve');}
 // Desktop tables retain the full sorted dataset, but show at most 12 rows per page.
 if(!mobile&&['lot-jucatori','lot-contracte','piata-oferte'].includes(key))for(const table of r.querySelectorAll('table.wide176')){const wrap=table.closest('.tbl-wrap')||table;if(wrap.nextElementSibling?.matches('[data-pager173]'))continue;const rows=[...table.querySelectorAll('tbody > tr')];pageNodes299(rows,key+'-table',8,wrap);}
}
const enhanceBefore299=enhance;enhance=function(){enhanceBefore299();enhance299();};
const renderBefore299=render;render=function(){if(!state){const r=$('#view');r.classList.remove('ux299compact');delete r.dataset.ux299route;}renderBefore299();};
const resetBefore299=resetNavigation172;resetNavigation172=function(){resetBefore299();ux299Groups={};ux299Pages={};};
// Accessible help entry; no match, finance or AI rules changed.
manual175.push(['Interfață','Afișare compactă / extinsă','joc','afisare','Alege modul de afișare din Joc → Afișare. Preferința este locală, independentă de carieră.','În afișarea compactă, secțiunile ample au categorii, pagini și detalii la cerere. Toate comenzile rămân accesibile. Meciul live nu este restrâns.']);


// 2.9.12 presentation only: no new simulation rules.
const icons2910={meci:'<circle cx="12" cy="12" r="9"/><path d="m12 7 4 3-2 5h-4l-2-5 4-3m0 0V3m4 7 4-1m-6 6 3 4m-7-4-3 4m1-9-4-1"/>',lot:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-3a6 6 0 0 1 12 0v3M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5"/>',piata:'<path d="M4 7h15m-4-4 4 4-4 4M20 17H5m4-4-4 4 4 4"/>',liga:'<path d="M7 3h10v5a5 5 0 0 1-10 0V3M7 5H3v2a4 4 0 0 0 4 4m10-6h4v2a4 4 0 0 1-4 4m-5 2v5m-5 3h10"/>',club:'<rect x="3" y="7" width="18" height="13" rx="3"/><path d="M7 7V4h10v3M3 12h18m-14 3v2m5-2v2m5-2v2"/>',mesaje:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>',ghid:'<path d="M12 5c-3-3-7-2-9-1v15c3-2 6-1 9 1 3-2 6-3 9-1V4c-2-1-6-2-9 1Zm0 0v15"/>'};
// 2.9.11: o iconiță proprie pentru fiecare cartonaș din hub (înainte, toate cartonașele unui tab aveau iconița tabului).
const I2911={
 doc:'<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5m-5 4h5"/>',
 board:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8" cy="9" r="1.5"/><circle cx="16" cy="15" r="1.5"/><path d="m9.5 10.5 5 3M12 4v16"/>',
 target:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".6"/>',
 cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4m8-4v4M3 10h18M8 14h2m4 0h2m-8 4h2"/>',
 list:'<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
 ff:'<path d="m4 6 7 6-7 6zm9 0 7 6-7 6z"/>',
 star:'<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
 pen:'<path d="M7 3h7l4 4v7"/><path d="M14 3v4h4M7 3v18h6"/><path d="m15 21 6-6-2-2-6 6v2z"/>',
 news:'<rect x="3" y="5" width="15" height="15" rx="2"/><path d="M18 8h3v10a2 2 0 0 1-2 2M7 9h7M7 13h7M7 17h4"/>',
 chart:'<path d="M4 20V10m6 10V4m6 16v-7m4 7H3"/>',
 swap:'<path d="M4 8h14m-4-4 4 4-4 4M20 16H6m4-4-4 4 4 4"/>',
 people:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5"/>',
 heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/>',
 up:'<path d="M4 18 10 12l4 4 6-8M15 8h5v5"/>',
 sprout:'<path d="M12 21v-9M12 12c0-4-3-6-7-6 0 4 3 6 7 6Zm0-2c0-3 2-5 6-5 0 3-2 5-6 5Z"/>',
 tag:'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.3"/>',
 inbox:'<path d="M3 13h5l1 3h6l1-3h5M5 5h14l2 8v6H3v-6z"/>',
 trophy:'<path d="M7 3h10v5a5 5 0 0 1-10 0V3M7 5H3v2a4 4 0 0 0 4 4m10-6h4v2a4 4 0 0 1-4 4m-5 2v5m-5 3h10"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
 flag:'<path d="M5 21V4m0 0h11l-2 4 2 4H5"/>',
 stars:'<circle cx="12" cy="12" r="9"/><path d="M12 7v.01M16.3 9.5v.01M16.3 14.5v.01M12 17v.01M7.7 14.5v.01M7.7 9.5v.01"/>',
 coins:'<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',
 buoy:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="m5.6 5.6 3.6 3.6m5.6 5.6 3.6 3.6m0-12.8-3.6 3.6m-5.6 5.6-3.6 3.6"/>',
 ticket:'<path d="M3 8a2 2 0 0 0 0 4v4h18v-4a2 2 0 0 1 0-4V4H3zM14 4v16"/>',
 build:'<path d="M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6"/>',
 check:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="m8 9 1.5 1.5L12 8m-4 7 1.5 1.5L12 14m3-5h2m-2 6h2"/>',
 badge:'<rect x="4" y="4" width="16" height="16" rx="2"/><circle cx="12" cy="10" r="2.5"/><path d="M8 17a4 4 0 0 1 8 0"/>',
 brief:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V4h8v3M3 13h18"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 landmark:'<path d="M3 10 12 4l9 6M5 10v8m4-8v8m6-8v8m4-8v8M3 21h18"/>',
 medal:'<circle cx="12" cy="15" r="5"/><path d="M8 3h8l-2 7h-4z"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M4.9 4.9 7 7m10 10 2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
 bolt:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
 book:'<path d="M12 5c-3-3-7-2-9-1v15c3-2 6-1 9 1 3-2 6-3 9-1V4c-2-1-6-2-9 1Zm0 0v15"/>',
 pulse:'<path d="M3 12h4l3-7 4 14 3-7h4"/>',
 mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
 subs:'<path d="M7 4v13m0 0-3-3m3 3 3-3M17 20V7m0 0-3 3m3-3 3 3"/>'
};
const SUB2911={raport:'doc',tactica:'board',adversar:'target',calendar:'cal',rezultate:'list',simulare:'ff',sponsor:'star',contracte:'pen',presa:'mic',analiza:'chart',schimbari:'subs',
 jucatori:'people',vestiar:'heart',antrenament:'up',academie:'sprout',imprumuturi:'swap',
 oferte:'tag',primite:'inbox',stiri:'news',
 '1':'trophy','2':'trophy','3':'trophy','4':'trophy',cup:'medal',eu:'stars',ext:'globe',world:'globe',national296:'flag',statistici:'chart',
 finante:'coins','finante-detaliate':'coins',redresare:'buoy',bilete:'ticket',facilitati:'build',responsabilitati:'check',staff:'badge',cariera:'brief',istoric:'clock',patrimoniu:'landmark',realizari:'medal',setari:'gear',
 actiuni:'bolt',cautare:'search',reguli:'book',diagnostic:'pulse'};
I2911.pin='<path d="m8 7 9 9m-3 1-7-7 3-1 2-4 7 7-4 2zM9 15l-4 4"/>';
function svg2911(k){return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(I2911[k]||'')+'</svg>';}
// 2.9.11: pe desktop (≥1100 px), intrarea în Lot sau Piață din meniu deschide direct prima listă,
// fiindcă meniul lateral arată deja toate secțiunile; butonul „‹ Înapoi” duce în continuare la hub.
function icon2910(k){return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(icons2910[k]||'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h8m-8 5h8"/>')+'</svg>';}
function stadiumLiveSt(stage,board,control,pitch,buttons,links) {
 const live=state.live, m=nextFixture(), minute=liveMinute23(live);
 const teams=board.querySelector('.teams');
 const finish=control.querySelector('.live23finish');
 const progress=control.querySelector('.live23progress');
 const stats=control.querySelector(':scope > .stats');
 const notice=control.querySelector('.live23status');
 const extra=document.createElement('details');
 extra.className='st-live-more';
 extra.innerHTML='<summary data-mf-static>Viteză, vizualizări și raport complet</summary>';
 extra.append(...board.childNodes);
 if (teams) teams.remove();
 const duplicate=control.querySelector(':scope > .row:first-child');
 duplicate?.remove();
 const comp=m.type==='dom' ? DIVS[myDiv()].name : m.type==='cup' ? 'Cupa Națională' : EU[m.comp].name;
 board.classList.add('st-live-board');
 board.innerHTML=`<nav class="st-live-nav" data-mf-translate-aria-label aria-label="Navigare meci">${label173('meci',HOME173,'‹ Centru','linkbtn')}<span data-mf-text>${esc(comp)} · ${esc(liveLabel23(live))}</span></nav>
  <div class="st-live-score"><b>${esc(teamName(m.h))}</b><strong>${live.score.join('–')}</strong><b>${esc(teamName(m.a))}</b></div>
  <div class="st-live-time"><b>${minute}′</b></div>`;
 const auto=buttons.querySelector('[data-action="live23auto"]');
 if(auto){auto.classList.add('st-primary');auto.textContent=liveAuto23?'Pauză':'Automat';}
 const events=live.comm.filter(line=>/^\d+′/.test(line)).slice(-3).reverse();
 const list=document.createElement('ol');
 list.className='st-live-events';
 list.setAttribute('aria-label','Ultimele faze');
 for(const line of events){
  const row=document.createElement('li');
  row.textContent=line;
  list.append(row);
 }
 const changes=links?.querySelector('[data-v="schimbari"]');
 if(changes) changes.textContent='Schimbări ('+Math.max(0,5-live.used23)+')';
 if (progress) board.querySelector('.st-live-time').append(progress);
 if (stats) stats.querySelector('span')?.replaceChildren('Goluri așteptate');
 board.append(pitch,buttons);
 if(stats) board.append(stats);
 if(notice) board.append(notice);
 board.append(list);
 if(links) board.append(links);
 if(finish) board.append(finish);
 extra.append(control);
 stage.prepend(board);
 board.append(extra);
}
function polishMatch2910(r){const stage=r.querySelector('.match294stage'),board=stage?.querySelector(':scope > .board'),control=stage?.querySelector(':scope > .live23controls');const active=!!state?.live&&state.live.mode23&&!!control&&!!board&&window.innerWidth<1100;r.classList.toggle('polish2910live',active);document.body.classList.toggle('polish2910match',active);if(!active){if(board&&state?.live){const e17=board.querySelector('.e17match'),pitch=e17?.querySelector('.pitchview');if(pitch)e17.prepend(pitch);r.classList.toggle('polish2910desktop',!!pitch&&window.innerWidth>=1100);}else r.classList.remove('polish2910desktop');return;}r.classList.remove('polish2910desktop');
 const pitch=board.querySelector('.pitchview'),buttons=control.querySelector('.live23buttons'),links=control.querySelector('.live23links');if(!pitch||!buttons)return;
 stadiumLiveSt(stage,board,control,pitch,buttons,links);
}
const enhance2910Base=enhance;enhance=function(){enhance2910Base();const r=$('#view');polishMatch2910(r);for(const b of document.querySelectorAll('.tabs [data-tab],.st-head-link')){const i=b.querySelector('.ic');if(i&&!i.querySelector('svg'))i.innerHTML=icon2910(b.dataset.tab||b.dataset.target);}for(const i of r.querySelectorAll('.ux173ico')){const v=i.closest('[data-v]')?.dataset.v;i.innerHTML=v&&SUB2911[v]?svg2911(SUB2911[v]):icon2910(i.closest('[data-target]')?.dataset.target||tab);}for(const el of r.querySelectorAll('button:disabled')){if(!el.title){const context=el.closest('.e17card,.ux299rowdetail,.facility297card,.staff297card,details');const reason=context?.querySelector('.check,.note,.pmeta');if(reason&&reason.textContent.trim().length<220)el.title=reason.textContent.trim();}}};
const render2910Base=render;render=function(){if(!state){document.body.classList.remove('polish2910match');$('#view').classList.remove('polish2910live');}render2910Base();};
// Refresh responsive composition only when the layout threshold actually changes.
window.addEventListener('beforeunload',e=>{if(!noSave&&(savePending176.size||saveQueues176.size||saveFailedRefs176.size)){e.preventDefault();e.returnValue='';}});

applyPerformance29();
document.title='MFW – Manager Football World';
{
 const core=document.getElementById('mf-engine');
 const source=core.src?'importScripts('+JSON.stringify(core.src)+');':core.textContent;
 workerSource176=buildWorker176(source);
}
window.addEventListener('pagehide',()=>{pauseAuto23(false);flushCareer176();});document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')pauseAuto23(false);});document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flushCareer176();});
window.addEventListener('error',e=>{if(resizeDeliveryWarning2916r3(e.message)){if(resizeDeliveryLogged2916r3)return;resizeDeliveryLogged2916r3=true;}reportError176(e.error||e.message);});window.addEventListener('unhandledrejection',e=>reportError176(e.reason));
initReport221();
document.addEventListener('keydown',e=>{if(window.mfCanPlay2915&&!window.mfCanPlay2915())return;if(e.defaultPrevented||document.querySelector('dialog[open]')||!state||seasonWorker176||e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.target?.closest?.('input,textarea,select,button,summary,a,[contenteditable]:not([contenteditable=false])'))return;if(e.code==='Space'){e.preventDefault();document.querySelector('#playbar button:not(:disabled)')?.click();}else if(/^[1-7]$/.test(e.key)){e.preventDefault();document.querySelectorAll('.tabs button')[+e.key-1]?.click();}});
if(typeof window.matchMedia==='function'){const mq292=window.matchMedia('(min-width:1100px)');const resize292=()=>{if(!state)return;stopReplay();render();};if(mq292.addEventListener)mq292.addEventListener('change',resize292);else if(mq292.addListener)mq292.addListener(resize292);}
manual175.push(['Competiții','Arhiva câștigătorilor','liga','world','În Ligi → Fotbal mondial, alege competiția pentru câștigătorii istorici.','Arhiva salvează sumarul fiecărei ediții; rezultatele vechi deja șterse nu sunt inventate.']);
manual175.push(['Club și infrastructură','Investiții strategice 2.9.4','club','facilitati','Mandatul dinamic al unui club matur poate investi capitalul acumulat separat de bugetul transferurilor.','Se păstrează o rezervă de numerar și se verifică întreținerea recurentă. Stafful progresează în limita veniturilor și FFP. Stadionul se extinde după cerere, nu automat până la capacitate maximă.']);
manual175.push(['Lot și dezvoltare','Tabel sau carduri pe desktop','lot','jucatori','Pe desktop poți alege Tabel sau Carduri (ca pe mobil).','Acțiunile de lot și piață sunt aceleași; tabelul păstrează sortarea și filtrele alese.']);
manual175.push(['Meci și tactică','Centru de meci 2.9.4','meci','raport','Pe desktop poți alege Două coloane sau Ca pe mobil.','Vizualizările terenului și perioada sunt deasupra terenului. Tactica, schimbările, analiza și adversarul au navigare directă și revenire la meci. Motorul este comun.']);
manual175.push(['Club și infrastructură','Reconstrucție și plan strategic 2.9.4','club','facilitati','Capitalul propriu poate finanța temporar reconstrucția în diviziile inferioare.','Mandat dinamic și finanțe automate, fără datorii; rezerva este plafonată și separată de venit. Demiterile existente rămân valabile.']);
// 2.9.12: a single, device-independent transfer workflow. Files are prepared first;
// the download or native sharing is initiated by a new, explicit user gesture.
const transferFormats2912='.json, .json.gz (inclusiv salvări vechi)';
let transferDialog2912=null;
function transferSummary2912(s){
 const m=s.live,minute=m?liveMinute23(m):null;
 return `<div class="transfer2912summary"><strong>${esc(s.teams[0].name)}</strong><small>${esc(s.country||'România')} · Liga ${esc(s.teams[0].div)} · Sezon ${esc(s.season)} · ${s.seasonOver?'Sezon încheiat':'Etape încheiate: '+esc(s.week??0)}</small><small>Buget ${esc(money(s.club.budget))} · ${s.squad.length} jucători · ${esc(s.release||'versiune veche')}</small>${m?`<b>Meci în curs · ${esc(minute)}′ · ${esc(m.score?.join('–')||'')}</b>`:s.fired?'<b data-mf-static>Manager demis · starea carierei se păstrează</b>':''}</div>`;
}
function transferSlotOptions2912(mode){return (mode==='export'?visibleSlotsMON03():destinationSlotsMON03()).map(n=>{const s=slotInfo(n),bad=saveFailures176.has(n),name=s?`${s.name} · S${s.season}`:bad?'Indisponibil – verifică înainte de înlocuire':'Liber';return `<option value="${esc(n)}" ${mode==='export'&&!s?'disabled':''}>Slot ${n} · ${esc(name)}</option>`;}).join('');}
function transferDefault2912(mode){if(mode==='export')return state?slot:(CAREER_SLOTS_MON03.find(n=>slotInfo(n))||1);const list=destinationSlotsMON03();return list.find(n=>!slotInfo(n)&&!saveFailures176.has(n))||(list.includes(slot)?slot:1);}
function transferStatus2912(d,msg,error=false){const e=d.querySelector('#mfTransferStatus2912');e.textContent=msg;e.classList.toggle('neg-v',error);}
function transferBusy2912(d,busy){d.dataset.busy=busy?'1':'0';for(const el of d.querySelectorAll('[data-transfer-lock], #mfTransferClose2912'))el.disabled=busy;}
function transferFilename2912(s,ext){const club=String((typeof mfSlotName2913==='function'?mfSlotName2913(s,s.teams[0].name):s.teams[0].name)||'Club').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9]+/g,'_').replace(/^_+|_+$/g,'').slice(0,35)||'Club';const minute=s.live?'_M'+liveMinute23(s.live):'';return `MF_${club}_S${s.season}_E${s.week??0}${minute}_${new Date().toISOString().replace(/[:.]/g,'-')}.${ext}`;}
function transferVersionCheck2912(s){const parts=v=>String(v||'').match(/^\d+(?:\.\d+){1,3}/)?.[0].split('.').map(Number);const a=parts(s.release),b=parts(EXPANSION_SAVE_VERSION);if(a&&b){for(let i=0;i<Math.max(a.length,b.length);i++){if((a[i]||0)>(b[i]||0))throw Error('Salvarea provine dintr-o versiune mai nouă. Actualizează jocul de pe acest dispozitiv.');if((a[i]||0)<(b[i]||0))break;}}if(!Number.isInteger(s.season)||s.season<1||typeof s.teams?.[0]?.name!=='string')throw Error('Datele carierei sunt incomplete');validateSave(s);return s;}
async function readTransferFile2912(file){if(!file||!file.size)throw Error('Fișierul este gol.');if(file.size>MAX_RAW176)throw Error('Fișierul depășește limita de 96 MiB.');const magic=new Uint8Array(await file.slice(0,2).arrayBuffer());if(magic[0]===31&&magic[1]===139&&typeof DecompressionStream!=='function')throw Error('Browserul nu poate decomprima gzip. Exportă pe dispozitivul sursă varianta JSON compatibilă.');let raw=await rawCareer177(file);raw=raw.replace(/^\uFEFF/,'').trim();return transferVersionCheck2912(parseCareer177(raw));}
async function readTransferCode2912(raw){raw=String(raw||'');if(raw.length>MAX_RAW176*1.4)throw Error('Cod sau text prea mare.');raw=raw.trim();if(!raw)throw Error('Lipește întâi codul sau textul JSON.');if(raw[0]==='{')return transferVersionCheck2912(parseCareer177(raw));return transferVersionCheck2912(await decodeCode177(raw));}
function openTransfer2912(mode){
 if(seasonWorker176){alert('Oprește simularea înainte de transfer.');return null;}
 if(transferDialog2912?.open)return transferDialog2912;
 pauseAuto23();stopReplay();
 const d=document.createElement('dialog');d.id='mfTransfer2912';d.className='help177dialog transfer2912dialog';d.setAttribute('aria-labelledby','mfTransferTitle2912');
 const isExport=mode==='export';d.innerHTML=`<div class="help177head"><div><div class="eyebrow" data-mf-static>TRANSFER CARIERĂ</div><h2 id="mfTransferTitle2912">${isExport?'Exportă pe alt dispozitiv':'Importă de pe alt dispozitiv'}</h2></div><button id="mfTransferClose2912" class="btn ghost help177" data-mf-translate-aria-label aria-label="Închide">×</button></div><div class="help177body transfer2912body"><p class="note">${isExport?'Pregătește o copie, apoi descarcă sau partajează fișierul. Transferul nu mută și nu șterge salvarea locală.':'Selectează fișierul transferat de pe celălalt dispozitiv. Extensia nu este obligatorie; conținutul este verificat înainte de import.'}</p><label for="mfTransferSlot2912">${isExport?'Slot sursă':'Slot destinație'}</label><select data-transfer-lock id="mfTransferSlot2912">${transferSlotOptions2912(mode)}</select>${isExport?`<button class="btn big" data-transfer-lock id="mfTransferPrepare2912" data-mf-static>Pregătește fișierul</button><div id="mfTransferPreview2912"></div><div id="mfTransferDownload2912" hidden><label for="mfTransferFormat2912">Format</label><select id="mfTransferFormat2912" data-transfer-lock></select><div class="transfer2912actions"><a class="btn" id="mfTransferLink2912" download data-mf-static>Descarcă fișierul</a><button class="btn ghost" id="mfTransferShare2912" hidden data-mf-static>Partajează fișierul</button></div><p class="note" data-mf-static>Trimite fișierul prin cablu, e-mail, Bluetooth, Drive sau altă aplicație. Pe celălalt dispozitiv, alege Importă cariera.</p><details><summary data-mf-static>Alternativă: cod de rezervă</summary><button class="btn ghost" id="mfTransferMakeCode2912" data-mf-static>Generează codul</button><textarea id="mfTransferCodeOut2912" rows="3" readonly hidden data-mf-translate-aria-label aria-label="Cod de rezervă"></textarea><button class="btn ghost" id="mfTransferCopy2912" hidden data-mf-static>Copiază codul</button></details></div>`:`<label for="mfTransferFile2912" data-mf-static>Fișier de salvare</label><input id="mfTransferFile2912" data-transfer-lock type="file"><small class="note">${transferFormats2912}</small><details><summary data-mf-static>Alternativă: cod de rezervă sau JSON</summary><textarea id="mfTransferCodeIn2912" data-transfer-lock rows="3" data-mf-translate-aria-label aria-label="Cod sau JSON"></textarea><button id="mfTransferReadCode2912" data-transfer-lock class="btn ghost" data-mf-static>Verifică textul</button></details><div id="mfTransferPreview2912"></div><div id="mfTransferConfirm2912" hidden><p id="mfTransferDest2912" class="note"></p><label id="mfTransferReplaceLabel2912" hidden><input type="checkbox" id="mfTransferReplace2912" data-transfer-lock> Confirm înlocuirea carierei din slotul ales.</label><button id="mfTransferCommit2912" class="btn big" data-transfer-lock disabled data-mf-static>Importă și continuă</button></div>`}<p class="note" id="mfTransferStatus2912" role="status" aria-live="polite"></p></div><div class="help177foot"><span class="note" data-mf-static>Transfer manual · nu sincronizează automat două copii ale aceleiași cariere.</span></div>`;
 document.body.append(d);transferDialog2912=d;let prepared=null,candidate=null,url=null,previewStamp=null;const q=id=>d.querySelector('#'+id),select=q('mfTransferSlot2912');select.value=String(transferDefault2912(mode));
 const revoke=()=>{if(url){const old=url;url=null;setTimeout(()=>URL.revokeObjectURL(old),60000);}};
 const close=()=>{if(d.dataset.busy!=='1')d.close();};q('mfTransferClose2912').onclick=close;d.addEventListener('cancel',e=>{if(d.dataset.busy==='1')e.preventDefault();});d.addEventListener('close',()=>{revoke();prepared=null;candidate=null;d.remove();if(transferDialog2912===d)transferDialog2912=null;},{once:true});
 if(isExport){
  const box=q('mfTransferDownload2912'),format=q('mfTransferFormat2912'),link=q('mfTransferLink2912'),share=q('mfTransferShare2912');
  const activeFile=()=>prepared?.[format.value];
  function updateFile(){const f=activeFile();if(!f)return;revoke();url=URL.createObjectURL(f);link.href=url;link.download=f.name;let can=false;try{can=typeof navigator.share==='function'&&typeof navigator.canShare==='function'&&navigator.canShare({files:[f]});}catch(_){}share.hidden=!can;transferStatus2912(d,`Pregătit: ${f.name} · ${Math.max(1,Math.round(f.size/1024))} KiB.`);}
  function clearExport(){prepared=null;box.hidden=true;revoke();q('mfTransferPreview2912').replaceChildren();q('mfTransferCodeOut2912').value='';q('mfTransferCodeOut2912').hidden=true;q('mfTransferCopy2912').hidden=true;}
  select.onchange=()=>{clearExport();transferStatus2912(d,'Apasă Pregătește fișierul.');};format.onchange=()=>{q('mfTransferCodeOut2912').hidden=true;q('mfTransferCopy2912').hidden=true;updateFile();};
  q('mfTransferPrepare2912').onclick=async()=>{clearExport();transferBusy2912(d,true);transferStatus2912(d,'Se pregătește copia…');try{const n=+select.value,s=state&&slot===n?state:parseCareer177(readSlot(n));validateSave(s);const nameJSON=transferFilename2912(s,'json'),nameGzip=nameJSON+'.gz';q('mfTransferPreview2912').innerHTML=transferSummary2912(s);const snap=await snapshot177(s);prepared={json:new File([snap.compact],nameJSON,{type:'application/json'})};if(typeof snap.packed!=='string')prepared.gzip=new File([snap.packed],nameGzip,{type:'application/gzip'});format.innerHTML=(prepared.gzip?'<option value="gzip" data-mf-static>Comprimat (.json.gz) – recomandat</option>':'')+'<option value="json" data-mf-static>JSON compatibil (necomprimat)</option>';box.hidden=false;updateFile();}catch(e){reportError176(e);transferStatus2912(d,'Exportul nu a reușit: '+String(e.message||e),true);}finally{transferBusy2912(d,false);}};
  link.onclick=()=>transferStatus2912(d,'Descărcarea a fost solicitată. Verifică folderul Descărcări; dacă nu apare, încearcă Partajează sau un browser obișnuit.');
  share.onclick=()=>{const f=activeFile();if(!f)return;try{navigator.share({files:[f],title:'Salvare Manager Fotbal'}).then(()=>transferStatus2912(d,'Partajarea s-a încheiat. Verifică destinația fișierului.'),e=>{if(e.name!=='AbortError')transferStatus2912(d,'Partajarea nu a reușit. Folosește Descarcă fișierul.',true);});}catch(e){transferStatus2912(d,'Partajarea nu este disponibilă. Folosește Descarcă.',true);}};
  q('mfTransferMakeCode2912').onclick=async()=>{const f=activeFile();if(!f)return;try{const code=(format.value==='gzip'?'MFZ1:':'')+bytesB64176(new Uint8Array(await f.arrayBuffer()));const out=q('mfTransferCodeOut2912');out.value=code;out.hidden=false;q('mfTransferCopy2912').hidden=false;transferStatus2912(d,'Codul este foarte lung. Transferul prin fișier este recomandat.');}catch(e){transferStatus2912(d,'Codul nu a putut fi pregătit.',true);}};
  q('mfTransferCopy2912').onclick=()=>{const out=q('mfTransferCodeOut2912');out.focus();out.select();try{if(navigator.clipboard?.writeText)navigator.clipboard.writeText(out.value).then(()=>transferStatus2912(d,'Cod copiat.'),()=>transferStatus2912(d,'Copiază manual textul selectat.'));else if(document.execCommand('copy'))transferStatus2912(d,'Cod copiat.');else transferStatus2912(d,'Copiază manual textul selectat.');}catch(_){transferStatus2912(d,'Copiază manual textul selectat.');}};
 }else{
  const box=q('mfTransferConfirm2912'),replace=q('mfTransferReplace2912'),commit=q('mfTransferCommit2912');
  function updateDest(reset=true){const n=+select.value,info=slotInfo(n),occupied=!!info||saveFailures176.has(n);if(reset)replace.checked=false;previewStamp=transferSlotStamp2912(n);q('mfTransferReplaceLabel2912').hidden=!occupied;q('mfTransferDest2912').textContent=occupied?`Destinație: slot ${n} · ${info?info.name+' · S'+info.season:'indisponibil'}. Exportă cariera existentă înainte de înlocuire.`:`Destinație: slot ${n} liber. Celelalte sloturi rămân intacte.`;commit.disabled=!candidate||(occupied&&!replace.checked);}
  select.onchange=()=>updateDest();replace.onchange=()=>{commit.disabled=!candidate||(!replace.checked&&!q('mfTransferReplaceLabel2912').hidden);};
  async function inspect(get){candidate=null;box.hidden=true;q('mfTransferPreview2912').replaceChildren();transferBusy2912(d,true);transferStatus2912(d,'Se verifică salvarea…');try{candidate=await get();q('mfTransferPreview2912').innerHTML=transferSummary2912(candidate);box.hidden=false;transferStatus2912(d,'Salvare verificată. Confirmă cariera și slotul ales.');}catch(e){reportError176(e);transferStatus2912(d,'Importul nu a început: '+String(e.message||e),true);}finally{transferBusy2912(d,false);updateDest();}}
  q('mfTransferFile2912').onchange=e=>{const file=e.target.files?.[0];if(file)inspect(()=>readTransferFile2912(file));};q('mfTransferReadCode2912').onclick=()=>inspect(()=>readTransferCode2912(q('mfTransferCodeIn2912').value));
  commit.onclick=async()=>{if(!candidate||commit.disabled)return;const n=+select.value;if(previewStamp!==transferSlotStamp2912(n)){updateDest();transferStatus2912(d,'Slotul s-a schimbat. Verifică din nou destinația.',true);return;}transferBusy2912(d,true);transferStatus2912(d,'Se salvează cariera în slotul ales…');try{const res=await importCareer177(()=>Promise.resolve(typeof structuredClone==='function'?structuredClone(candidate):JSON.parse(JSON.stringify(candidate))),n,previewStamp);box.hidden=true;q('mfTransferPreview2912').innerHTML=transferSummary2912(state);q('mfTransferFile2912').value='';candidate=null;transferStatus2912(d,`Import reușit. Cariera a fost salvată în slotul ${res.slot} și este deschisă. Închide acest dialog pentru a continua.`);}catch(e){reportError176(e);transferStatus2912(d,'Import nereușit: '+String(e.message||e)+'. Nu închide jocul dacă ai progres nesalvat; fișierul sursă rămâne intact.',true);}finally{transferBusy2912(d,false);updateDest();}};
 }
 d.showModal();return d;
}
window.addEventListener('beforeunload',e=>{if(transferDialog2912?.dataset.busy==='1'){e.preventDefault();e.returnValue='';}});
// Capture the legacy entry points as well, so they cannot bypass the safe preview.
document.addEventListener('click',e=>{const t=e.target.closest?.('[data-transfer2912],[data-action="export"],[data-action="fileexport"],[data-action="exportcode177"],[data-action="importshow"]');if(!t||t.disabled)return;const mode=t.dataset.transfer2912||(t.dataset.action==='importshow'?'import':'export');e.preventDefault();e.stopImmediatePropagation();openTransfer2912(mode);},true);

// Section and career links reuse the game’s existing screens.
const infoPrefix = '#mf/';
let pendingInfoHash = location.hash.startsWith(infoPrefix) ? location.hash : '';
let openingInfoRoute = false;
function infoHref(route) {
 return infoPrefix + route.tab + '/' + encodeURIComponent(route.section);
}
function readInfoHash(hash) {
 const parts = hash.slice(infoPrefix.length).split('/');
 if (!hash.startsWith(infoPrefix) || parts.length !== 2) return null;
 const [target, section] = parts;
 try {
  const value = decodeURIComponent(section);
  if (target === 'jucator') return infoEntityRoute('player', value);
  if (target === 'adv') return infoEntityRoute('club', value);
  return infoRoute(target, value);
 } catch {
  return null;
 }
}
function currentInfoRoute() {
 if (tab === 'jucator') return infoEntityRoute('player', playerId);
 if (tab === 'adv') return infoEntityRoute('club', advId);
 return infoRoute(tab, current173(tab));
}
function buttonInfoRoute(button) {
 const { tab: target, sub, action, id, i, v } = button.dataset;
 if (action === 'ux173go') return infoRoute(button.dataset.target, v);
 if (action === 'pcard') return infoEntityRoute('player', id);
 if (action === 'analyze') return infoEntityRoute('club', id);
 if (action === 'msgopen') return messageInfoRoute(state?.inbox[i]);
 if (target && button.closest('.tabs')) return infoRoute(target);
 if (target === 'club') {
  if (sub === 'general' && /sponsor/i.test(button.textContent)) return infoRoute('club', 'sponsor');
  return infoRoute('club', sub || current173('club'));
 }
 if (target === 'lot') return infoRoute('lot', 'jucatori');
 if (target === 'mesaje') return infoRoute('mesaje', 'actiuni');
 if (target === 'piata') return infoRoute('piata', 'oferte');
 if (target === 'liga') return infoRoute('liga', String(myDiv()));
 return target ? infoRoute(target, current173(target)) : null;
}
function linkInfoButtons(root) {
 for (const button of root.querySelectorAll('button[data-tab],button[data-action="ux173go"],button[data-action="pcard"],button[data-action="analyze"],button[data-action="msgopen"]')) {
  if (button.disabled || button.matches('.gameMenuTrigger,#gameMenuHome button')) continue;
  const route = buttonInfoRoute(button);
  if (!route) continue;
  const link = document.createElement('a');
  for (const attribute of button.attributes) {
   if (attribute.name !== 'type') link.setAttribute(attribute.name, attribute.value);
  }
  link.setAttribute('href', infoHref(route));
  link.dataset.infoRoute = '';
  const focused = document.activeElement === button;
  link.append(...button.childNodes);
  button.replaceWith(link);
  if (focused) link.focus({ preventScroll:true });
 }
}
function selectInfoRoute(route) {
 if (liveAuto23) pauseAuto23();
 stopReplay();
 pending = null;
 if (route.tab === 'jucator' || route.tab === 'adv') {
  if (currentInfoRoute()?.section !== route.section || tab !== route.tab) pushNav172();
  if (tab !== 'jucator' && tab !== 'adv') prevTab = tab;
  if (route.tab === 'jucator') playerId = route.section;
  else {
   advId = +route.section;
   if (advId >= 100) ensureSq(T(advId));
   if (state.tut) state.tut.adv = true;
  }
  tab = route.tab;
 } else {
  navStack172 = [];
  route173(route.tab, route.section);
 }
}
const renderBeforeInfoLinks = render;
render = function () {
 if (pendingInfoHash && !setup171 && !openingInfoRoute) {
  const route = readInfoHash(pendingInfoHash);
  if (route || state) {
   pendingInfoHash = '';
   if (route) selectInfoRoute(route);
   else history.replaceState(history.state, '', location.pathname + location.search);
  }
 }
 linkInfoButtons($('#dock').querySelector('.tabs'));
 if (state) linkInfoButtons($('#top'));
 renderBeforeInfoLinks();
 linkInfoButtons($('#view'));
 const sidebar = $('#im28subnav');
 if (sidebar) linkInfoButtons(sidebar);
 if (pendingInfoHash && !state && !setup171) {
  const message = document.createElement('p');
  message.className = 'note infoLinkNotice';
  message.textContent = 'Alege cariera pentru a deschide linkul.';
  $('#view').prepend(message);
 } else if (location.hash.startsWith(infoPrefix) && !openingInfoRoute) {
  const route = currentInfoRoute();
  if (!route) history.replaceState(history.state, '', location.pathname + location.search);
  else if (location.hash !== infoHref(route)) history.replaceState(history.state, '', infoHref(route));
 }
};
function followInfoLink(event, link) {
 if (link.getAttribute('aria-disabled') === 'true') {
  event.preventDefault();
  return;
 }
 if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
 event.preventDefault();
 const hash = link.getAttribute('href');
 const route = readInfoHash(hash);
 if (!route || seasonWorker176 || (window.mfCanPlay2915 && !window.mfCanPlay2915())) return;
 const current = currentInfoRoute();
 const previous = current && infoHref(current);
 if (previous && previous !== hash && location.hash !== previous) history.replaceState(history.state, '', previous);
 if (location.hash !== hash) history.pushState(history.state, '', hash);
 pendingInfoHash = '';
 openingInfoRoute = true;
 try {
  selectInfoRoute(route);
  render();
  window.scrollTo(0, 0);
  (route.tab === 'joc' ? $('#gameMenuTitle') : $('#view'))?.focus({ preventScroll:true });
 } finally {
  openingInfoRoute = false;
 }
}
window.addEventListener('hashchange', () => {
 if (!location.hash.startsWith(infoPrefix)) return;
 pendingInfoHash = location.hash;
 render();
});

// Bootstrap deferred until World Editor is installed.

// BEGIN LW32 DECISION SUPPORT (presentation only; no simulation or signing rules changed).
function lw32TransferEstimate(p){
 const fee=Math.max(0,Number(p.price??p.value)||0),weekly=Math.max(0,Number(p.wage)||0);
 const upfront=fee+Math.round(fee*.04);
 return {fee,weekly,upfront,year:upfront+52*weekly,known:!!p.scouted||!p.est};
}
function lw32FinanceRows(){
 const f=projectedFinance(),r=payrollRule176(),risk=c1UserRisk(f),pct=x=>Number.isFinite(x)?Math.round(x*100)+'%':'indisponibil';
 const headroom=Math.max(0,Math.floor((mf015UserCapacity()-r.annual)/52));
 return [{title:r.blocked?'Achiziții restricționate: verifică salariile și rezerva':'Verifică spațiul salarial înaintea achizițiilor',detail:`Salarii anualizate ${money(r.annual)}; ${pct(r.actualRatio)} din venitul eligibil estimat (reper FFP 70%). Capacitate suplimentară teoretică ${money(headroom)}/săpt., înaintea costului transferului. ${r.capital>0?'Sprijinul din capital este '+money(r.capital)+', nu venit recurent.':''}`,link:['lot','contracte','Contracte']},
 {title:risk.stress<0?'Atenție la scăderea veniturilor':'Rezervă pentru un sezon mai slab',detail:`Numerar ${money(state.club.budget)}; rezervă orientativă ${money(risk.reserve)}; rezultat anual estimat ${money(risk.base)}, cu venituri cu 20% mai mici: ${money(risk.stress)}.`,link:['club','redresare','Redresare']}];
}
function lw32DepthRows(){
 const d=depth296(),entries=Object.entries(d),gaps=entries.filter(([,x])=>x.gap>0).sort((a,b)=>b[1].gap-a[1].gap),short=entries.filter(([,x])=>x.expiring>0);
 const label=k=>POS_PL[k]||k;
 return [{title:gaps.length?'Prioritizează posturile cu acoperire redusă':'Acoperirea orientativă a lotului este completă',detail:entries.map(([k,x])=>`${label(k)}: ${x.count}/${x.target}`).join(' · ')+(gaps.length?`. Prioritate: ${gaps.map(([k,x])=>`${label(k)} (+${x.gap})`).join(', ')}.`:''),link:['piata','oferte','Piață']},
 {title:short.length?'Planifică expirările înaintea transferurilor':'Nu există contracte la ultimul an pe posturile analizate',detail:short.length?short.map(([k,x])=>`${label(k)}: ${x.expiring}`).join(' · '):'Păstrează rotația și reevaluează la următoarea fereastră.',link:['lot','contracte','Contracte']}];
}
function lw32CoachRows(){
 const m=nextFixture();if(!m)return [];
 const role=staffFor241('tactic'),mode=delegation241().modes.tactic,a=coachAdvice24(m,state.live?.parts||[],role.skill),d=a.decision;
 const own=teamAttDef(0),op=teamAttDef(m.opp),current=tc22().profile||STYLE24[state.club.tactic]||'balanced',same=d.profile===current&&d.formation===state.club.formation&&JSON.stringify(d.control)===JSON.stringify(tacticalControl22());
 return [{title:`${role.label}${role.internal?'':' · nivel '+role.skill} · ${MODES241[mode]||mode}`,detail:`${same?'Păstrează planul actual':'Plan sugerat: '+d.formation+' · '+(PRESETS22[d.profile]?.[0]||d.profile)}. ${String(d.reason||'').replace(/^D3:\s*/,'')}. Energie medie ${Math.round(a.energy)}%. ${a.notes.join(' ')}`,link:['meci','tactica','Tactică']},
 {title:'Puterea estimată pentru acest meci',detail:`Atac: ${own.att.toFixed(1)} vs. ${op.att.toFixed(1)} · apărare: ${own.def.toFixed(1)} vs. ${op.def.toFixed(1)}. Ratingul nominal nu este suficient: contează titularii, posturile, atributele, energia și stafful.`,link:['meci','adversar','Adversar']},
 {title:'Tu stabilești autoritatea staffului',detail:mode==='manual'?'Recomandare informativă: stafful nu execută tactica în locul tău.':mode==='approval'?'Propunerile se execută numai după aprobare, dacă rămân eligibile.':'Stafful poate executa decizii în limitele mandatului și disponibilității lotului.',link:['club','responsabilitati','Mandat']}];
}
function lw32StaffRows(key='secund'){
 const role=STAFF[key],current=state.club.staff?.[key]||0,next=current+1;
 const wage=staffWage(next,key),extra=wage-staffWage(current,key);
 const check=staffHireCheck26(key,next);
 const rows=[{title:role.name,detail:`${check.ok?'Disponibil acum':check.reason||'Indisponibil'} · cost unic ${money(wage*10)} · salariu suplimentar ${money(extra)}/săpt.`}];
 if(key==='secund')rows.push({title:'Ce primești la nivelul următor',detail:'Nivelul 3 adaptează planul după reguli. Nivelul 5 poate compara mai multe planuri, în funcție de energie și adversar.'});
 return rows;
}
function lw32BoardRows(){
 const b=state.board,owned=ownedClubLW31(),r=b.review25||{};
 return [{title:owned?'Clubul fondat rămâne al tău':'Mandat de manager la club preluat',detail:`Încredere ${b.conf}/100 · reputație ${state.managerCareer?.rep??0}/100 · ${r.status||'stabil'}. ${owned?'Nu poți fi demis din acest club; retrogradarea, datoriile, obiectivele și sancțiunile rămân active.':'Demiterea rămâne posibilă.'}`},{title:'Obiectivul sezonului',detail:`${b.obj?.label||'În curs de stabilire'}. Eșecuri semnificative consecutive: ${r.misses||0}; sezoane cu dificultăți financiare: ${r.distress||0}. Consultă evaluarea înainte de a crește cheltuielile.`,link:['club','conducere','Evaluare']}];
}
function lw32AcademyRows(){
 const y=state.youth||[],ready=y.filter(p=>p.age>=17),rare=y.filter(p=>p.pot>=95);
 return [{title:'Dezvoltă prin pregătire și participare',detail:`Academie nivel ${state.club.academyLvl}/5 · antrenamente ${state.club.trainingLvl}/5 · ${ready.length} juniori de cel puțin 17 ani. Potențialul este plafon posibil, nu rating garantat. Planifică minute, rotație și împrumuturi potrivite.`,link:['lot','antrenament','Antrenamente']},{title:rare.length?'Talente rare în academie':'Urmărește generațiile viitoare',detail:rare.length?`${rare.length} juniori cu potențial de cel puțin 95. Compară nevoia pe post și șansele reale de joc înainte de promovare.`:'Talentele 95–99 sunt rare; nu apar garantat în fiecare generație.',link:['lot','academie','Academie']}];
}
function lw32ProjectRows(key){
 const spec=facilitySpecs(state.club).find(candidate=>candidate.key===key);
 return [
  {title:spec.name,detail:`${spec.benefit} · ${money(spec.cost)} · ${spec.duration} etape · +${money(spec.delta)} pe etapă.`},
  {title:'Verifică rezerva înainte de investiție',detail:`Buget orientativ după rezervă ${money(projectedFinance().transferBudget)}.`,link:['club','finante-detaliate','Vezi finanțele detaliate']},
 ];
}
function lw32OfferRows(p){
 const estimate=lw32TransferEstimate(p);
 const source=p.kind==='liber'&&p.m6Free?'Agent liber':p.sourceId!==undefined&&T(p.sourceId)?.sq?.some(x=>x.id===p.id)?'Jucător identificat în lotul clubului':'Ofertă de piață';
 return [
  {title:estimate.known?'Rating cunoscut':'Rating estimat',detail:`${source}.${estimate.known?'':' Trimite un scout înainte să decizi.'}`},
  {title:'Cost estimat',detail:`${money(estimate.upfront)} la semnare. ${money(estimate.year)} pe 52 săpt., cu salariu și comision, fără bonusuri.`},
 ];
}
function lw32Advice(kind,id){
 switch(kind){
  case 'match': return [...lw32CoachRows().slice(0,1),...lw32DepthRows().slice(0,1)];
  case 'tactic': return lw32CoachRows().slice(0,2);
  case 'finance': return lw32FinanceRows();
  case 'board': return lw32BoardRows();
  case 'staff': return lw32StaffRows(id);
  case 'mandate': return lw32CoachRows().slice(-1);
  case 'project': return lw32ProjectRows(id);
  case 'offer': return lw32OfferRows(state.market.find(player=>String(player.id)===id));
  case 'academy': {
   const junior=state.youth.find(player=>String(player.id)===id);
   if(!junior)return lw32AcademyRows();
   return [{title:junior.name,detail:`${junior.age} ani · ${POS_PL[junior.pos]} · rating ${junior.ovr} · potențial ${junior.pot}. Promovează-l dacă îi poți oferi minute la seniori și clubul poate acoperi salariul de ${money(junior.wage)}/săpt.`}];
  }
  case 'training': return lw32AcademyRows();
 }
}
function openDecisionHelpLW32(title,rows,trigger){
 const dialog=document.createElement('dialog');
 dialog.className='help177dialog lw32dialog';
 dialog.setAttribute('aria-labelledby','lw32title');
 dialog.innerHTML=`<div class="help177head"><h2 id="lw32title">${esc(title)}</h2><form method="dialog"><button class="btn ghost small" autofocus data-mf-static>Închide</button></form></div>
  <div class="lw32advice">${rows.map(row=>`<section><h3>${esc(row.title)}</h3><p>${esc(row.detail)}</p>${row.link?action173(...row.link):''}</section>`).join('')}</div>`;
 dialog.addEventListener('click',event=>{if(event.target.closest('[data-action="ux173go"]'))dialog.close();});
 dialog.addEventListener('close',()=>{dialog.remove();if(trigger.isConnected)trigger.focus();},{once:true});
 document.body.append(dialog);
 dialog.showModal();
}
const lw32Anchors=[
 ['match','Înainte să joci','.st-command-actions [data-action="simone"]'],
 ['tactic','Alegerea tacticii','label[for="t22formation"]'],
 ['finance','Decizia de finanțare','[data-action="credit"],[data-action="ux173go"][data-target="club"][data-v="redresare"]'],
 ['board','Obiectivele clubului','.st-club-grid [data-v="conducere"]'],
 ['staff','Angajare sau promovare','[data-action="staff"]', 'v'],
 ['mandate','Controlul tacticii','label:has(select[data-d241task="tactic"])'],
 ['project','Costul și beneficiul lucrării','.st-facility-actions [data-action="project"]','v'],
 ['offer','Evaluarea ofertei','[data-action="buy"]','id'],
 ['academy','Promovarea juniorului','[data-action="promote"]','id'],
 ['training','Prioritatea la antrenament','[data-action="focus"]:first-child'],
];
const enhanceBeforeLW32=enhance;
enhance=function(){
 enhanceBeforeLW32();
 if(!state)return;
 const view=document.getElementById('view');
 for(const [kind,title,selector,field] of lw32Anchors){
  const anchors=field?view.querySelectorAll(selector):[view.querySelector(selector)];
  for(const anchor of anchors){
   if(!anchor||anchor.nextElementSibling?.classList.contains('lw32help'))continue;
   const control=document.createElement('button');
   control.type='button';
   control.className='lw32help';
   control.setAttribute('aria-label','Ajutor · '+title);
   control.setAttribute('aria-haspopup','dialog');
   control.innerHTML='<span aria-hidden="true">?</span>';
   control.addEventListener('click',()=>openDecisionHelpLW32(title,lw32Advice(kind,anchor.dataset[field]),control));
   anchor.after(control);
  }
 }
};
if(typeof manual175!=='undefined')manual175.push(['Meci și tactică','Sprijin pentru decizie LW32','meci','tactica','Apasă „?” lângă acțiune pentru o recomandare bazată pe cariera ta.','Poți verifica energia titularilor, costul ofertei sau rezerva pentru investiție înainte să decizi.','Închide explicația ca să revii la acțiune.']);
// END LW32 DECISION SUPPORT
