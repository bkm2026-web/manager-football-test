function inbox(text, kind, link){
  const S = state; if (!S.inbox) return;
  S.inbox.unshift({season:S.season, week:S.week, text, kind, unread:true, link: link || autoLink(text, kind)});
  S.inbox = S.inbox.slice(0, 60);
}
const unreadCount = () => (state.inbox || []).filter(m => m.unread).length;
// Recordurile: cea mai mare victorie, cel mai mare număr de spectatori.
function recordMatch(m){
  globalThis.MFChallenges?.match(state,m);
  legacyMatch27(m);
  const R = state.rec, diff = m.myGoals - m.oppGoals, opp = teamName(m.h===0 ? m.a : m.h);
  if (diff > 0 && (!R.bigWin || diff > R.bigWin.diff || (diff === R.bigWin.diff && m.myGoals > R.bigWin.my)))
    R.bigWin = {diff, my:m.myGoals, op:m.oppGoals, opp, season:state.season, label:m.label};
  if (m.attendance && (!R.maxAtt || m.attendance > R.maxAtt.n))
    R.maxAtt = {n:m.attendance, opp, season:state.season, label:m.label};
}
function applyRow(T, h, a, gh, ga){
  const H = T[h], A = T[a];
  H.p++; A.p++; H.gf+=gh; H.ga+=ga; A.gf+=ga; A.ga+=gh;
  if (gh>ga){ H.w++; A.l++; H.pts+=3; }
  else if (gh<ga){ A.w++; H.l++; A.pts+=3; }
  else { H.d++; A.d++; H.pts++; A.pts++; }
}
const sortRows = (ids, tbl) => ids.map(id => ({id, name:teamName(id), ...tbl[id]}))
  .sort((x,y) => y.pts-x.pts || (y.gf-y.ga)-(x.gf-x.ga) || y.gf-x.gf);
function domesticSplit006(div){return div===1?state.split:div===2?state.split2:null;}
const sortedTable=div=>{
  const split=domesticSplit006(div);
  return split?splitTable(split,state.table):sortRows(divIds(div),state.table);
};
const tablePos = id => sortedTable(T(id).div).findIndex(x => x.id===id) + 1;

// 2.2: positional tactics. Broad P/F/M/A remain the canonical player market positions.
const POS22={P:['P','Portar'],FC:['F','Fundaș central'],FS:['F','Fundaș stânga'],FD:['F','Fundaș dreapta'],PS:['F','Piston stânga'],PD:['F','Piston dreapta'],MD:['M','Mijlocaș defensiv'],MC:['M','Mijlocaș central'],MO:['M','Mijlocaș ofensiv'],MS:['M','Mijlocaș stânga'],MR:['M','Mijlocaș dreapta'],AS:['A','Extremă stânga'],AD:['A','Extremă dreapta'],AT:['A','Atacant central'],SS:['A','Al doilea atacant']};
// Rows are listed from our goal towards the opponent. Repeated positions have unique slot ids.
const SHAPES22={
 '4-4-2':[['P'],['FS','FC','FC','FD'],['MS','MC','MC','MR'],['AT','AT']],
 '4-3-3':[['P'],['FS','FC','FC','FD'],['MC','MD','MC'],['AS','AT','AD']],
 '4-5-1':[['P'],['FS','FC','FC','FD'],['MS','MC','MD','MC','MR'],['AT']],
 '5-3-2':[['P'],['PS','FC','FC','FC','PD'],['MC','MD','MC'],['AT','AT']],
 '3-5-2':[['P'],['FC','FC','FC'],['MS','MC','MD','MC','MR'],['AT','AT']],
 '4-2-3-1':[['P'],['FS','FC','FC','FD'],['MD','MC'],['MS','MO','MR'],['AT']],
 '4-1-4-1':[['P'],['FS','FC','FC','FD'],['MD'],['MS','MC','MC','MR'],['AT']],
 '4-1-2-1-2':[['P'],['FS','FC','FC','FD'],['MD'],['MC','MC'],['MO'],['AT','SS']],
 '4-2-2-2':[['P'],['FS','FC','FC','FD'],['MD','MC'],['MO','MO'],['AT','AT']],
 '4-3-2-1':[['P'],['FS','FC','FC','FD'],['MC','MD','MC'],['MO','MO'],['AT']],
 '4-2-4':[['P'],['FS','FC','FC','FD'],['MC','MC'],['AS','AT','AT','AD']],
 '3-4-3':[['P'],['FC','FC','FC'],['MS','MC','MC','MR'],['AS','AT','AD']],
 '3-4-2-1':[['P'],['FC','FC','FC'],['MS','MC','MC','MR'],['MO','MO'],['AT']],
 '5-4-1':[['P'],['PS','FC','FC','FC','PD'],['MS','MC','MC','MR'],['AT']],
 '3-4-1-2':[['P'],['FC','FC','FC'],['MS','MC','MC','MR'],['MO'],['AT','SS']]
};
for(const [f,rows] of Object.entries(SHAPES22)){
 const need={P:0,F:0,M:0,A:0};for(const pos of rows.flat())need[POS22[pos][0]]++;
 if(!FORMATIONS[f])FORMATIONS[f]={need,att:clamp((need.A-2)*.7+(4-need.F)*.4,-2,2),def:clamp((need.F-4)*.7+(need.M-4)*.35-(need.A-2)*.45,-2,2)};
 else FORMATIONS[f].need=need;
}
const DUTIES22={D:'Apărare',S:'Susținere',A:'Atac'};
// label, key attributes, attacking contribution, defensive contribution, allowed duties
const ROLE22={
 portar:['Portar clasic',['REF','POZ','CAL'],0,.35,'D'],libero:['Portar libero',['REF','DEC','PAS','VIT'],.25,.05,'DS'],
 marcaj:['Fundaș marcator',['MAR','FIZ','JOC','DEC'],0,.40,'D'],constructie:['Fundaș constructor',['MAR','PAS','DEC','CAL'],.35,.15,'DS'],liberof:['Libero',['PAS','DEC','VIT','MAR'],.45,.05,'DS'],
 lateral:['Fundaș lateral',['MAR','VIT','REZ','PAS'],.10,.28,'DS'],piston:['Piston ofensiv',['VIT','REZ','PAS','DRI'],.45,-.08,'SA'],inversat:['Lateral inversat',['PAS','DEC','CTR','MAR'],.25,.15,'DS'],
 recuperator:['Recuperator',['MAR','FIZ','REZ','AGR'],.02,.48,'DS'],ancora:['Ancoră',['MAR','DEC','PLS','FIZ'],0,.50,'D'],regizor:['Regizor retras',['PAS','VIZ','DEC','CAL'],.37,.15,'DS'],
 box:['Box-to-box',['REZ','FIZ','PAS','DEC'],.33,.23,'SA'],creator:['Creator de joc',['PAS','TEH','VIZ','CTR'],.47,.03,'SA'],organizator:['Organizator',['PAS','DEC','VIZ','CAL'],.34,.15,'DS'],
 decar:['Decar',['TEH','VIZ','PAS','CAL'],.48,-.10,'SA'],creatorav:['Creator avansat',['PAS','VIZ','DRI','DEC'],.51,-.08,'SA'],umbră:['Atacant din umbră',['FIN','VIT','PLS','SUT'],.56,-.18,'A'],
 extrema:['Extremă clasică',['VIT','DRI','PAS','REZ'],.42,.02,'SA'],extinv:['Extremă inversată',['TEH','DRI','VIT','PAS'],.43,-.03,'SA'],interior:['Atacant interior',['FIN','DRI','TEH','VIT'],.55,-.13,'SA'],
 varf:['Vârf de careu',['FIN','PLS','CAL','SUT'],.45,-.02,'A'],pivot:['Pivot',['FIZ','FOR','JOC','CTR'],.32,.08,'SA'],fals9:['Fals 9',['PAS','TEH','VIZ','DEC'],.39,.06,'S'],mobil:['Atacant mobil',['VIT','REZ','FIN','DRI'],.45,.04,'SA'],secund:['Al doilea atacant',['FIN','PAS','VIZ','PLS'],.45,.02,'SA']
};
const SLOTROLES22={P:['portar','libero'],FC:['marcaj','constructie','liberof'],FS:['lateral','piston','inversat'],FD:['lateral','piston','inversat'],PS:['piston','lateral','inversat'],PD:['piston','lateral','inversat'],MD:['recuperator','ancora','regizor'],MC:['creator','box','organizator','recuperator','regizor'],MO:['decar','creatorav','umbră'],MS:['extrema','extinv','interior'],MR:['extrema','extinv','interior'],AS:['extrema','extinv','interior'],AD:['extrema','extinv','interior'],AT:['varf','pivot','fals9','mobil'],SS:['secund','mobil','fals9','varf']};
const WIDE22=new Set(['FS','FD','PS','PD','MS','MR','AS','AD']);
const LEFT22=new Set(['FS','PS','MS','AS']),RIGHT22=new Set(['FD','PD','MR','AD']);
const PHASE22={
 possession:[['pass','Lungimea paselor',[[-1,'Scurte'],[0,'Mixte'],[1,'Directe']],'Pasele scurte cer tehnică și pase bune; cele directe favorizează viteza și pivotul.'],['tempo','Ritm',[[-1,'Lent'],[0,'Normal'],[1,'Rapid']],'Ritmul mare produce ocazii, dar și pierderi și oboseală.'],['width','Lățime',[[-1,'Îngust'],[0,'Normal'],[1,'Larg']],'Lățimea mare cere jucători pe flancuri și lasă spațiu în centru.'],['build','Construcție',[[-1,'Directă'],[0,'Mixtă'],[1,'De jos']],'Construcția de jos depinde de pasele și deciziile apărătorilor.'],['focus','Direcție atac',[[-1,'Stânga'],[0,'Mixt'],[1,'Dreapta'],[2,'Centru']],'Concentrează atacul pe zona unde ai profiluri potrivite.'],['overlap','Suprapuneri',[[0,'Nu'],[1,'Da']],'Fundașii laterali ofensivi creează spațiu, dar pot expune flancurile.'],['cross','Centrări',[[-1,'Joase'],[0,'Mixte'],[1,'Înalte']],'Alege după viteză și jocul aerian al atacanților.']],
 transition:[['transition','După recuperare',[[-1,'Păstrează'],[0,'Mixt'],[1,'Contraatac']],'Contraatacul favorizează viteza și spațiul; posesia cere pase sigure.'],['counterpress','După pierdere',[[-1,'Regrupare'],[0,'Standard'],[1,'Contrapresing']],'Contrapresingul poate câștiga mingea repede, cu efort fizic suplimentar.'],['distribution','Distribuție portar',[[-1,'Scurtă'],[0,'Mixtă'],[1,'Lungă']],'Distribuția scurtă cere fundași buni la construcție, cea lungă ținte de joc aerian.']],
 defence:[['press','Presing',[[-1,'Redus'],[0,'Mediu'],[1,'Intens']],'Presingul intens costă energie și mărește riscul de cartonașe.'],['line','Linie defensivă',[[-1,'Joasă'],[0,'Medie'],[1,'Înaltă']],'Linia înaltă riscă mingi în spatele fundașilor, mai ales contra atacanților rapizi.'],['mark','Marcaj',[[-1,'Zonal'],[0,'Mixt'],[1,'Om la om']],'Marcajul individual cere fundași puternici și buni la marcaj; mobilitatea adversă îl poate învinge.'],['trap','Capcană ofsaid',[[0,'Nu'],[1,'Da']],'Funcționează cu linie înaltă și fundași coordonați; altfel este riscantă.']],
 setpieces:[['setpiece','Cornere',[[-1,'Scurte'],[0,'Mixte'],[1,'Înalte']],'Modifică probabilitatea și calitatea șuturilor din cornere; executantul contează.']]
};
const OPTIONS22=Object.fromEntries(Object.values(PHASE22).flat().map(x=>[x[0],x]));
const PRESETS22={
 balanced:['Echilibrat','echilibrat',{},'Punct de plecare sigur; adaptează după adversar.'],
 tiki:['Tiki-taka','posesie',{pass:-1,tempo:0,width:0,build:1,transition:-1,counterpress:1,distribution:-1,press:0,line:0},'Pase și control; vulnerabil dacă lotul greșește sub presiune.'],
 gegen:['Gegenpressing','ofensiv',{tempo:1,press:1,line:1,counterpress:1,transition:1},'Recuperare rapidă, mult efort și spațiu în spate.'],
 catenaccio:['Catenaccio','defensiv',{width:-1,line:-1,tempo:-1,press:-1,counterpress:-1,mark:1,transition:1,pass:1},'Bloc compact, mai puține ocazii proprii.'],
 counter:['Contraatac','contraatac',{pass:1,line:-1,tempo:1,transition:1,counterpress:-1},'Atacă spațiul cu viteză; greu contra unui bloc jos.'],
 direct:['Joc direct','contraatac',{pass:1,build:-1,distribution:1,tempo:1,cross:1,transition:1},'Folosește pivotul și vârful, dar cedează posesie.'],
 wings:['Joc pe flancuri','ofensiv',{width:1,overlap:1,cross:1,tempo:0},'Flancuri active și centrări; necesită acoperire defensivă.'],
 total:['Fotbal total','posesie',{width:1,build:1,press:1,tempo:1,overlap:1,counterpress:1,line:1},'Cere jucători tehnici și rezistenți; cost fizic mare.'],
 low:['Bloc jos','defensiv',{line:-1,press:-1,tempo:-1,width:-1,mark:-1,counterpress:-1,transition:1},'Protejează spațiile centrale și renunță la inițiativă.']
};
const tc22=()=>state.club.tac22||{};
function ensureTactics22(){const c=state.club;if(!c.tac22||typeof c.tac22!=='object'||Array.isArray(c.tac22))c.tac22={};c.tac22.lines??={};c.tac22.plans??=[null,null,null];return c.tac22;}
function slots22(f=state.club.formation){return (SHAPES22[f]||SHAPES22['4-4-2']).flatMap((row,r)=>row.map((pos,i)=>({id:`${r}-${i}`,pos,group:POS22[pos][0],r,i})));}
function slotConfig22(s,f=state.club.formation){return tc22().lines?.[f]?.[s.id]||{};}
function skill22(p,keys){return keys.reduce((a,k)=>a+(Object.hasOwn(EX_NAMES,k)?exAttr(p,k):attr(p,k)),0)/Math.max(1,keys.length);}
function posFit22(p,s){const same=p.pos===s.group,adjacent=p.pos!=='P'&&s.group!=='P'&&((p.pos==='M'&&['F','A'].includes(s.group))||s.group==='M');if(!same)return adjacent?-(WIDE22.has(s.pos)?7:11):-24;
 let v=0;if(LEFT22.has(s.pos)||RIGHT22.has(s.pos)){const left=(p.foot||((hashHue(p.id)%5===0)?'Stâng':'Drept'))==='Stâng';v+=(LEFT22.has(s.pos)===left)?1.5:-1.5;}
 const role=ROLE22[SLOTROLES22[s.pos][0]],edge=skill22(p,role[1])-p.ovr;return clamp(v+edge*.35,-4,4);
}
function roleOf22(p,s,conf=slotConfig22(s)){const available=SLOTROLES22[s.pos];const role=available.includes(conf.role)?conf.role:available.includes(p?.role)?p.role:available[0],r=ROLE22[role];const duty=r[4].includes(conf.duty||'!')?conf.duty:r[4].includes('S')?'S':r[4][0];return {role,duty};}
function arrange22(squad, manual = true, selection = manual && state.club.manual ? state.club.lineup : []) {
 const shape = slots22(), pool = squad.filter(p => !p.inj && !p.ban);
 const pinned = new Map(), used = new Set(), xi = { P:[], F:[], M:[], A:[] };
 // Pins take precedence over a list of player IDs, including a delegated list.
 for (const slot of shape) {
  const id = slotConfig22(slot).player;
  const player = pool.find(p => p.id === id && !used.has(p.id));
  if (!player) continue;
  pinned.set(slot.id, player);
  used.add(player.id);
 }

 const availableSlots = shape.filter(slot => !pinned.has(slot.id));
 const remainingSlots = availableSlots.slice();
 const selected = (Array.isArray(selection) ? selection : [])
  .map(id => pool.find(p => p.id === id))
  .filter(p => p && !used.has(p.id));
 const starters = [];
 for (const player of selected) {
  if (used.has(player.id) || starters.length === availableSlots.length) continue;
  starters.push(player);
  used.add(player.id);
 }

 const memory = state.club.slotMem29?.[state.club.formation] || {};
 // This provisional placement tells us which remaining places need cover.
 const manualPlaces = place29(starters, remainingSlots, memory);
 for (const [index, slot] of remainingSlots.entries()) {
  if (manualPlaces.has(slot.id)) remainingSlots[index] = null;
 }
 for (const natural of [true, false]) {
  for (const [index, slot] of remainingSlots.entries()) {
   if (!slot) continue;
   const options = pool.filter(p => !used.has(p.id) && (!natural || p.pos === slot.group));
   if (!options.length) continue;
   const player = bestScore29(options, p => effOvr(p) + positionScore29(p, slot));
   starters.push(player);
   used.add(player.id);
   remainingSlots[index] = null;
  }
 }

 const placed = place29(starters, availableSlots, memory);
 for (const slot of shape) {
  const player = pinned.get(slot.id) || placed.get(slot.id);
  if (!player) continue;
  const { role, duty } = roleOf22(player, slot), fit = posFit22(player, slot);
  xi[slot.group].push({
   p:player, eff:effOvr(player) + Math.min(0, fit) * .65, off:player.pos !== slot.group,
   slot:slot.id, position:slot.pos, role, duty, fit,
  });
 }
 return xi;
}
function positionScore29(player, slot) {
 const { role } = roleOf22(player, slot);
 return posFit22(player, slot) + (skill22(player, ROLE22[role][1]) - player.ovr) * .18;
}

function place29(players, slots, memory) {
 const placed = new Map(), remaining = new Set(players);
 for (const slot of slots) {
  const kept = players.find(p => remaining.has(p) && p.pos === slot.group && memory[p.id] === slot.id);
  if (!kept) continue;
  placed.set(slot.id, kept);
  remaining.delete(kept);
 }
 // Assign natural positions first. Ties follow formation and roster order.
 const pairs = slots.filter(slot => !placed.has(slot.id)).flatMap(slot => [...remaining].map(player => ({
  slot, player, natural: player.pos === slot.group, score:positionScore29(player, slot),
 })));
 pairs.sort((a, b) => Number(b.natural) - Number(a.natural) || b.score - a.score);
 for (const { slot, player } of pairs) {
  if (placed.has(slot.id) || !remaining.has(player)) continue;
  placed.set(slot.id, player);
  remaining.delete(player);
 }
 return placed;
}

function rememberKickoff29(xi) {
 const club = state.club;
 if (!club.slotMem29 || typeof club.slotMem29 !== 'object' || Array.isArray(club.slotMem29)) club.slotMem29 = {};
 club.slotMem29[club.formation] = Object.fromEntries(flatten24(xi).filter(x => !x.off).map(x => [x.p.id, x.slot]));
}

function lineupNote29(xi) {
 const mode = delegation241().modes.lineup;
 const off = xi.filter(x => x.off);
 const staff = mode === 'manual' ? '' : `<div class="check">Primul 11 este ${mode === 'auto' ? 'ales de staff' : 'propus de staff, cu aprobarea ta'}. Pozițiile fixate în Tactică sunt păstrate. ${label173('club','responsabilitati','Vezi responsabilitățile','linkbtn')}</div>`;
 const warning = off.length ? `<p class="note">În afara postului: ${off.map(x => `${esc(x.p.name)} pe ${esc(x.position)}`).join(', ')}.</p>` : '';
 return staff + warning;
}
function tacticalControl22(){const c=state.club,raw=c.instructions||{},out={};for(const [k,def] of Object.entries(OPTIONS22))out[k]=def[2].some(x=>x[0]===raw[k])?raw[k]:0;return out;}
function tacticalEffects22(xi,c=tacticalControl22(),familiarityValue=state.club.familiarity??50){const all=Object.values(xi).flat(),ps=all.map(x=>x.p),edge=(arr,k)=>arr.length?arr.reduce((s,p)=>s+skill22(p,[k])-p.ovr,0)/arr.length:0,m=xi.M.map(x=>x.p),a=xi.A.map(x=>x.p),f=xi.F.map(x=>x.p),wide=all.filter(x=>WIDE22.has(x.position)),left=all.filter(x=>LEFT22.has(x.position)),right=all.filter(x=>RIGHT22.has(x.position));
 const fatigue=ps.length?ps.reduce((s,p)=>s+(p.fit??100),0)/ps.length:55, stamina=edge(ps,'REZ'),speed=edge([...m,...a],'VIT'),passing=edge([...f,...m],'PAS'),decisions=edge(f,'DEC'),air=edge(a,'JOC'),mark=edge(f,'MAR');
 let A=0,D=0,P=0,load=0;const warnings=[];let attackDuty=0,defDuty=0;
 for(const x of all){const r=ROLE22[x.role]||ROLE22[defaultRole(x.p.pos)],q=clamp(1+(skill22(x.p,r[1])-x.p.ovr)*.035,.65,1.35);A+=r[2]*q;D+=r[3]*q;if(x.duty==='A'){A+=.18;D-=.15;attackDuty++;}if(x.duty==='D'){D+=.17;A-=.12;defDuty++;}if(x.off){A-=.12;D-=.18;}}
 A-=1.8;D-=2.0; // center role contributions around a balanced XI.
 A+=c.tempo*.9+c.width*.25+c.line*.2;D-=c.tempo*.48+c.line*.55+Math.max(0,c.width)*.35;P+=-c.pass*4-c.tempo*1.1+c.line*.8;
 if(c.pass<0){A+=.25+passing*.13;P+=1.2;}else if(c.pass>0){A+=.25+speed*.10+air*.08;D-=.15;}
 if(c.build===1){A+=passing*.13+decisions*.09;P+=2;D+=Math.min(0,passing)*.12;}else if(c.build===-1){P-=2;A+=speed*.10+air*.08;}
 if(c.focus){const target=c.focus===2?all.filter(x=>!WIDE22.has(x.position)&&x.p.pos!=='P'):c.focus===-1?left:right;const e=edge(target.map(x=>x.p),c.focus===2?'PAS':'DRI');A+=target.length>=2?.35+e*.12:-.9;if(target.length<2)warnings.push('Direcția de atac nu are suficienți jucători în zonă.');}
 if(c.overlap){const runners=wide.filter(x=>['F'].includes(x.p.pos)&&x.duty!=='D').length;A+=runners?.4+runners*.22:-.6;D-=.55+runners*.13;load+=.35;if(!runners)warnings.push('Suprapunerile cer fundași laterali cu sarcină de susținere sau atac.');}
 if(c.cross)A+=c.cross>0?.25+air*.13:.25+speed*.10;
 if(c.transition===1){A+=.55+speed*.16;P-=2.5;D-=.2;}else if(c.transition===-1){A-=.3;D+=.25;P+=2.6+passing*.15;}
 if(c.counterpress===1){A+=.4+stamina*.08;D+=.45+stamina*.08;P+=1.8;load+=.8;}else if(c.counterpress===-1){A-=.3;D+=.5;P-=1;load-=.3;}
 if(c.distribution===-1){P+=1.6;A+=passing*.08;}else if(c.distribution===1){P-=1.5;A+=air*.09;}
 if(c.press===1){A+=.42+stamina*.07;D+=.8+stamina*.11;P+=2.5;load+=1.05;}else if(c.press===-1){A-=.4;D+=.05;P-=2;load-=.5;}
 if(c.mark===1){D+=.25+mark*.12;load+=.3;}else if(c.mark===-1){D+=.15+decisions*.09;}
 if(c.trap){if(c.line===1){D+=.25+decisions*.14+edge(f,'VIT')*.08;}else{D-=1.1;warnings.push('Capcana de ofsaid are nevoie de linie defensivă înaltă.');}}
 if(c.width===1&&wide.length<2){A-=1;warnings.push('Jocul larg nu are suficiente poziții laterale.');}
 if(attackDuty>=6){D-=(attackDuty-5)*.4;warnings.push('Prea multe sarcini de atac: riști să rămâi descoperit.');}if(defDuty>=7){A-=(defDuty-6)*.4;warnings.push('Prea multe sarcini defensive: puține opțiuni în față.');}
 load+=Math.max(0,c.tempo)*.7+Math.max(0,c.line)*.2;load=clamp(load-stamina*.045,-.8,3.8);if(load>1.3){const penalty=Math.max(0,85-fatigue)*.055*load;A-=penalty;D-=penalty;if(fatigue<85)warnings.push('Intensitatea ridicată nu este potrivită nivelului de energie actual.');}
 const familiarity=familiarityValue-50;A+=familiarity*.014;D+=familiarity*.014;
 return {att:clamp(A,-6,6),def:clamp(D,-6,6),poss:clamp(P,-12,12),load,warnings,control:c,attackDuty,defDuty};
}
// Interaction with the opponent's existing style and player characteristics; no deterministic rock-paper-scissors wins.
function matchup22(xi,op,control=tacticalControl22(),styleOverride=null,opponentXI=null){const style=styleOverride||managerFor(op).style,opp=opponentXI||(op.sq?.length?aiStartingXI(op):[]),mean=(arr,k)=>arr.length?arr.reduce((s,p)=>s+skill22(p,[k]),0)/arr.length:60,ownF=xi.F.map(x=>x.p),ownA=xi.A.map(x=>x.p),ownM=xi.M.map(x=>x.p),oppA=opp.filter(p=>p.pos==='A'),oppF=opp.filter(p=>p.pos==='F');let a=0,d=0;const notes=[];
 if(control.line===1){const risk=clamp(.65+(mean(oppA,'VIT')-mean(ownF,'VIT'))*.045+(style==='contraatac'?.75:0),.15,2.1);d-=risk;notes.push('Linia înaltă lasă spații în spatele apărării.');}
 if(control.line===-1&&style==='contraatac'){d+=.65;a-=.25;notes.push('Blocul jos reduce spațiul de contraatac.');}
 if(control.transition===1){if(style==='ofensiv'||style==='posesie'){a+=.85+clamp((mean(ownA,'VIT')-mean(oppF,'VIT'))*.035,-.5,.7);notes.push('Adversarul lasă spațiu pentru tranziții rapide.');}else if(style==='defensiv'){a-=1.55;notes.push('Adversarul retras limitează contraatacul.');}else if(style==='contraatac'){a-=.45;}}
 if(control.pass===-1&&style==='ofensiv'){a+=clamp((mean(ownM,'PAS')-op.str)*.04,-.85,.65);}
 if(control.press===1&&style==='posesie'){a+=.35;d+=.35;}
 if(control.mark===1&&style==='posesie'){d-=.45;}
 if(control.width===1&&style==='defensiv'&&Object.values(xi).flat().filter(x=>WIDE22.has(x.position)).length>=2){a+=.65;notes.push('Lățimea poate desface blocul compact.');}
 return {att:clamp(a,-2.5,2.5),def:clamp(d,-2.5,2.5),notes};}
function tacticLabel22(){return PRESETS22[tc22().profile]?.[0]||TACTICS[state.club.tactic]?.label||'Echilibrat';}
function setTacticPreset22(key){const p=PRESETS22[key];if(!p)return false;const c=state.club,t=ensureTactics22(),next={...Object.fromEntries(Object.keys(OPTIONS22).map(k=>[k,0])),...p[2]};if(t.profile===key&&JSON.stringify(tacticalControl22())===JSON.stringify(next))return false;t.profile=key;c.tactic=p[1];c.instructions=next;changeFamiliarity22(4);return true;}
function changeFamiliarity22(cost=2){state.club.familiarity=Math.max(0,(state.club.familiarity??50)-cost);}
function setFormation22(f){if(!Object.hasOwn(SHAPES22,f)||state.club.formation===f)return false;state.club.formation=f;changeFamiliarity22(4);return true;}
function setInstruction22(k,v){if(!Object.hasOwn(OPTIONS22,k)||!OPTIONS22[k][2].some(x=>x[0]===v)||tacticalControl22()[k]===v)return false;const c=state.club;c.instructions={...c.instructions,[k]:v};changeFamiliarity22();return true;}
function setSlot22(id,kind,value){const s=slots22().find(x=>x.id===id);if(!s)return false;const t=ensureTactics22(),f=state.club.formation,lines=(t.lines[f]??={}),conf=(lines[id]??={});if(kind==='player'){if(value&&state?.live?.mode23&&state.live.minute23>0&&!liveActive23().includes(value))return false;if(value&&!state.squad.some(p=>p.id===value&&!p.inj&&!p.ban))return false;if((conf.player||'')===value)return false;for(const [k,o] of Object.entries(lines))if(k!==id&&o.player===value)delete o.player;if(value)conf.player=value;else delete conf.player;return true;}if(kind==='role'){if(!SLOTROLES22[s.pos].includes(value)||conf.role===value)return false;conf.role=value;if(!ROLE22[value][4].includes(conf.duty||'!'))delete conf.duty;changeFamiliarity22(1);return true;}if(kind==='duty'){const current=Object.values(state?.live?.mode23?liveXI23():bestXI(state.squad)).flat().find(x=>x.slot===id),r=roleOf22(current?.p,s,conf).role;if(!ROLE22[r][4].includes(value)||conf.duty===value)return false;conf.duty=value;changeFamiliarity22(1);return true;}return false;}
function savePlan22(n){if(![0,1,2].includes(n))return false;const c=state.club,t=ensureTactics22();t.plans[n]=JSON.parse(JSON.stringify({formation:c.formation,tactic:c.tactic,profile:t.profile||null,instructions:tacticalControl22(),slots:t.lines[c.formation]||{},corner:t.corner||'',freekick23:t.freekick23||'',penalty23:t.penalty23||'',manual:!!c.manual,lineup:c.lineup||[]}));return true;}
function loadPlan22(n){if(![0,1,2].includes(n))return false;const c=state.club,t=ensureTactics22(),plan=t.plans[n];if(!plan||!SHAPES22[plan.formation])return false;const before=JSON.stringify({formation:c.formation,tactic:c.tactic,profile:t.profile||null,instructions:tacticalControl22(),slots:t.lines[c.formation]||{},corner:t.corner||'',freekick23:t.freekick23||'',penalty23:t.penalty23||'',manual:!!c.manual,lineup:c.lineup||[]});if(before===JSON.stringify(plan))return false;c.formation=plan.formation;c.tactic=TACTICS[plan.tactic]?plan.tactic:'echilibrat';t.profile=PRESETS22[plan.profile]?plan.profile:null;c.instructions={...plan.instructions};t.lines[c.formation]=JSON.parse(JSON.stringify(plan.slots||{}));t.corner=plan.corner||'';t.freekick23=plan.freekick23||'';t.penalty23=plan.penalty23||'';c.manual=!!plan.manual;c.lineup=(Array.isArray(plan.lineup)?plan.lineup:[]).filter(id=>state.squad.some(p=>p.id===id)).slice(0,11);changeFamiliarity22(4);return true;}
function effort22(parts,id){return (parts||[]).reduce((sum,p)=>sum+Math.max(-.5,p.load22||0)*(p.playerMinutes?.[id]||0)/90,0);}
function scorer22(list,xi){const byId=new Map(Object.values(xi).flat().map(x=>[x.p.id,x]));const w={P:.02,F:.4,M:1.5,A:4};return pickW(list.map(p=>{const x=byId.get(p.id),role=x?.role||p.role;return [p,(w[x?POS22[x.position][0]:p.pos]||1)*Math.max(.5,attr(p,'FIN')/75)*(role==='varf'?1.18:role==='interior'||role==='umbră'?1.28:role==='fals9'?.78:1)*(x?.duty==='A'?1.35:x?.duty==='D'?.65:1)];}),null);}
function cornerChance22(list,mode=0,selectedId=''){const out=list.filter(p=>p.pos!=='P'),keys=mode<0?['FIN','TEH','CAL']:mode>0?['JOC','FOR','PLS']:['FIN','TEH','JOC','PLS'];const taker=out.find(p=>p.id===selectedId)||out.slice().sort((a,b)=>skill22(b,['PAS','TEH','CAL'])-skill22(a,['PAS','TEH','CAL']))[0];const target=out.filter(p=>p!==taker).sort((a,b)=>skill22(b,keys)-skill22(a,keys))[0];if(!taker||!target)return null;const t=skill22(taker,['PAS','TEH','CAL']),s=skill22(target,keys);return {taker,target,prob:clamp(.17+(t-65)*.003+(s-65)*.003,.07,.35),quality:clamp(.065+(s-65)*.0015+(t-65)*.0008,.03,.15)};}
// 2.4 - deterministic coach policy. The policy accepts only a snapshot, so it can also advise the human staff.
const COACH24={prudent:['Prudent',70],adaptiv:['Adaptiv',55],agresiv:['Ambițios',45],fidel:['Fidel sistemului',65]};
const STYLE24={echilibrat:'balanced',ofensiv:'wings',defensiv:'catenaccio',contraatac:'counter',posesie:'tiki'};
function coachIdentity24(manager){const key=Object.keys(COACH24)[hashHue(manager.name||'Manager')%4];return {key,label:COACH24[key][0],skill:clamp(Number(manager.skill)||3,1,5),style:manager.style||'echilibrat',formation:FORMATIONS[manager.formation]?manager.formation:'4-4-2'};}
function planControl24(profile){return {...Object.fromEntries(Object.keys(OPTIONS22).map(k=>[k,0])),...(PRESETS22[profile]||PRESETS22.balanced)[2]};}
// All input is observable pre-match or at the decision minute. No random draws, no future score or state mutation.
function coachDecision24(s){const c=s.coach,op=s.opControl||{},own=s.own||{},recent=s.recent||{},minute=s.minute||0,diff=s.diff||0,men=s.men??11,energy=s.energy??100;let profile=s.profile||STYLE24[c.style]||'balanced',formation=s.formation||c.formation,reason='Păstrează sistemul';const set=(p,f,r)=>{profile=p;formation=f;reason=r;};
 if(minute<=1){if(own.str+5<(s.opStrength||own.str))set('counter','4-5-1','Adversar mai puternic: bloc și tranziții');else if(c.style==='ofensiv'&&own.stamina>=own.str+2&&c.key==='agresiv')set('gegen','4-3-3','Presing susținut de rezistența lotului');else if(c.style==='posesie'&&own.passing>=own.str)set('tiki','4-2-3-1','Construcție prin mijloc');else reason='Sistem preferat al antrenorului';}
 // Protect a depleted team first, then manage score, then exploit observed weaknesses.
 if(men<11||energy<70){set(diff<0&&minute>=76&&men>=10?'direct':'low',men<10?'5-4-1':'4-5-1',men<11?'Inferioritate numerică: acoperă spațiile':'Energie redusă: scade intensitatea');}
 else if(minute>=60&&diff>0&&minute>=COACH24[c.key][1]-5&&c.key!=='agresiv'){set('low','5-4-1','Avantaj pe tabelă: protejează rezultatul');}
 else if(minute>=60&&diff<0){set(energy>=82&&c.key==='agresiv'?'gegen':'wings',minute>=76?'4-2-4':'4-3-3','Condus pe tabelă: caută golul');}
 else if(minute>=1&&c.skill>=2&&(c.key!=='fidel'||minute>=46)){
  if(op.line===1&&own.speed>=own.str-3)set('counter','4-3-3','Linia înaltă a adversarului: atacă spațiul');
  else if(op.press===1&&op.counterpress===1&&own.passing<own.str+2)set('direct','4-4-2','Presing advers: evită construcția riscantă');
  else if(op.line===-1&&op.width<=0&&own.wide>=2)set('wings','4-3-3','Bloc advers jos și îngust: deschide flancurile');
  else if(minute>=16&&(recent.against||0)>(recent.for||0)+.38&&c.skill>=3)set('counter','4-5-1','Ocazii adverse recente: întărește mijlocul');
  else if(minute>=31&&(recent.for||0)<.13&&diff<=0&&c.skill>=3)set(own.passing>=own.str?'tiki':'direct','4-2-3-1','Puține ocazii recente: schimbă construcția');
 }
 // D3: only the high-level coach uses additional evidence. Never changes ratings or xG directly.
 if(c.skill>=4&&men===11&&energy>=70){
  const elite=c.skill===5,rf=recent.for||0,ra=recent.against||0,pressure=ra-rf;
  if(minute>=16&&diff<=0&&op.line===-1&&op.width<=0&&own.wide>=2&&profile==='counter')set('wings','4-3-3','D3: contraatacul nu desface blocul compact');
  else if(minute>= (elite?11:16)&&minute<60&&diff<=0&&pressure>=(elite?.26:.34)&&op.line===1&&own.speed>=own.str-3)set('counter','4-3-3','D3: atacă spațiul când presiunea adversă este confirmată');
  else if(minute>=(elite?21:31)&&minute<60&&diff<=0&&rf<.13&&op.line===-1&&own.wide>=2)set('wings','4-3-3','D3: schimbă direcția atacului contra blocului jos');
  else if(minute>=(elite?51:61)&&minute<76&&diff>0&&pressure>.35&&energy>=78&&op.line===1&&own.speed>=own.str-3)set('counter','4-5-1','D3: protejează avantajul cu ieșiri pe tranziție');
 }
 return {profile,formation,control:planControl24(profile),reason};
}
// D3 compares feasible plans with the existing tactical/position model, not future events.
function coachOptimizeLW31({decision,coach,players,energy={},currentProfile,currentFormation,opStrength,opStyle,opPlayers=[],minute,diff,men=11,familiarity=50,home=null}){
 if(coach.skill!==5||men!==11||players.length<11||minute<1||minute>=86)return decision;
 const avgEnergy=players.reduce((sum,p)=>sum+(energy[p.id]??p.fit??100),0)/players.length;if(avgEnergy<70)return decision;
 const current={profile:currentProfile,formation:currentFormation};
 const formations=[...new Set([currentFormation,decision.formation])].filter(f=>shapeFits24(players,f));if(!formations.length)return decision;
 const profiles=[...new Set([currentProfile,decision.profile,'balanced','wings','tiki','counter','low','gegen','direct'])].filter(p=>PRESETS22[p]);
 const weight=diff>0&&minute>=45?[.65,1.35]:diff<0&&minute>=45?[1.35,.70]:[1,1];
 const quality=(profile,formation)=>{const xi=coachXI24(players,formation,energy),ctrl=planControl24(profile),changed=profile!==currentProfile||formation!==currentFormation,tune=tacticalEffects22(xi,ctrl,Math.max(0,familiarity-(changed?4:0))),f=FORMATIONS[formation],vs=matchup22(xi,{str:opStrength},ctrl,opStyle||'echilibrat',opPlayers);const att=.6*avgEff(xi.A)+.4*avgEff(xi.M)+clamp(attrEdge(xi.A,'FIN')*.3,-2,2)+f.att+tune.att+vs.att,def=.55*avgEff(xi.F)+.3*avgEff(xi.P)+.15*avgEff(xi.M)+clamp(attrEdge(xi.F,'MAR')*.3,-2,2)+f.def+tune.def+vs.def;const load=Math.max(0,tune.load),risk=load*(90-minute)/90*(avgEnergy<85?.045:.018);return weight[0]*e23ExpectedGoals(att,opStrength,home,GOAL_SCALE)-weight[1]*e23ExpectedGoals(opStrength,def,awayOf(home),GOAL_SCALE)-risk-(changed?.025:0);};
 let best=null;for(const f of formations)for(const p of profiles){const value=quality(p,f);if(!best||value>best.value)best={profile:p,formation:f,value};}const reference=formations.includes(current.formation)?quality(current.profile,current.formation):-Infinity;
 if(!best||best.value-reference<.045)return {...current,control:planControl24(current.profile),reason:'D3: păstrează planul; câștigul estimat nu justifică schimbarea'};
 return {profile:best.profile,formation:best.formation,control:planControl24(best.profile),reason:'D3: plan fezabil ales prin comparația ocaziilor estimate și a riscului'};
}
function coachSquad24(players){const mean=(a,k)=>a.length?a.reduce((n,p)=>n+skill22(p,[k]),0)/a.length:55,avg=players.length?players.reduce((n,p)=>n+p.ovr,0)/players.length:50,attack=players.filter(p=>p.pos==='A'),mid=players.filter(p=>p.pos==='M');return {str:avg,speed:mean(attack,'VIT'),passing:mean(mid,'PAS'),stamina:mean(players,'REZ'),wide:players.filter(p=>p.pos==='F'||p.pos==='A').length};}
// Positional assignment without accessing state.club or the human selection. Natural positions first.
function coachXI24(players,formation,energy={}){const slots=slots22(formation),xi={P:[],F:[],M:[],A:[]},used=new Set(),chosen=new Map(),value=p=>p.ovr+moraleMod(p)+fatigueMod({fit:energy[p.id]??p.fit??100});for(const natural of [true,false])for(const s of slots){if(chosen.has(s.id))continue;const options=players.filter(p=>!used.has(p.id)&&!p.inj&&!p.ban&&(!natural||p.pos===s.group));if(!options.length)continue;const score=p=>value(p)+posFit22(p,s);const p=bestScore29(options,score);chosen.set(s.id,p);used.add(p.id);}for(const s of slots){const p=chosen.get(s.id);if(!p)continue;const fit=posFit22(p,s),{role,duty}=roleOf22(p,s,{});xi[s.group].push({p:{...p,fit:energy[p.id]??p.fit??100},eff:value(p)+Math.min(0,fit)*.65,off:p.pos!==s.group,slot:s.id,position:s.pos,role,duty,fit});}return xi;}
const flatten24=xi=>Object.values(xi).flat();
function shapeFits24(players,f){const needs=FORMATIONS[f]?.need;if(!needs)return false;return Object.keys(needs).every(k=>players.filter(p=>p.pos===k).length>=needs[k]);}
function shapeFallback24(players,desired,current){if(shapeFits24(players,desired))return desired;if(shapeFits24(players,current))return current;return Object.keys(FORMATIONS).sort((a,b)=>{const miss=f=>Object.entries(FORMATIONS[f].need).reduce((n,[k,v])=>n+Math.max(0,v-players.filter(p=>p.pos===k).length),0);return miss(a)-miss(b);})[0];}
function opponentPlan24(t,ownControl,ownStrength){const manager=t.manager||{name:t.name,style:'echilibrat',formation:'4-4-2',skill:3},coach=coachIdentity24(manager),pool=(t.sq||[]).filter(p=>!p.inj&&!p.ban),base=flatten24(coachXI24(pool,coach.formation)).map(x=>x.p),decision=coachDecision24({coach,minute:0,own:coachSquad24(base),opStrength:ownStrength,opControl:{}});decision.formation=shapeFallback24(pool,decision.formation,coach.formation);return {...decision,coach,roster:flatten24(coachXI24(pool,decision.formation)).map(x=>x.p.id)};}
function aiStart24(t,control,strength,from,previous){const old=state?.live?.parts?.at(-1)?.ai24;if(old){const a=JSON.parse(JSON.stringify(old));a.actions=[];return a;}const plan=opponentPlan24(t,control,strength),legacy=from>1,roster=legacy?aiStartingXI(t).map(p=>p.id):plan.roster,formation=legacy?plan.coach.formation:plan.formation,profile=legacy?STYLE24[plan.coach.style]||'balanced':plan.profile,energy={};for(const p of t.sq||[])energy[p.id]=clamp(p.fit??100,15,100);if(legacy)for(const id of roster)energy[id]=Math.max(15,energy[id]-(from-1)*.20);return {roster,out:[],used:0,formation,profile,energy,coach:plan.coach,reason:legacy?'Meci continuat din versiunea anterioară':plan.reason,actions:[{min:from,type:'plan',formation,profile,text:legacy?'Continuare cu motorul tactic 2.4':plan.reason}],recent:[],observed:{},redCount:previous.filter(c=>!c.us&&c.type==='red').length,familiarity:clamp(50+Math.max(0,state.season-(t.manager?.since||state.season))*8,50,82),lastReview:from===1?1:from};}
function aiActive24(t,a,unavailable){const ids=new Set(a.roster);return (t.sq||[]).filter(p=>ids.has(p.id)&&!unavailable.has(p.id)&&!p.inj&&!p.ban);}
// Reusable substitution selector. Replacements never revive a dismissed or withdrawn player.
function coachReplacement24({players,roster,out,unavailable,reds,injured,yellow,energy,minute,used,skill,force=false}){if(used>=5||minute>=90||minute<=1)return null;const byId=new Map(players.map(p=>[p.id,p])),bench=players.filter(p=>!roster.includes(p.id)&&!out.includes(p.id)&&!unavailable.has(p.id)&&!p.inj&&!p.ban);if(!bench.length)return null;const current=roster.map(id=>byId.get(id)).filter(p=>p&&!reds.has(p.id));let best=null;for(const p of current){const hurt=injured.has(p.id),e=energy[p.id]??p.fit??100,booked=yellow.has(p.id),eligible=hurt||force||minute>=46&&(e<82||(booked&&minute>=55));if(!eligible)continue;const options=bench.filter(q=>q.pos===p.pos);if(!options.length)continue;options.sort((x,y)=>effOvr({...y,fit:energy[y.id]??y.fit??100})-effOvr({...x,fit:energy[x.id]??x.fit??100}));const q=options[0],fresh=energy[q.id]??q.fit??100,advantage=q.ovr-p.ovr+(fresh-e)*.48+(booked?3:0),priority=hurt?100+advantage:advantage+(e<70?3:0);if(!hurt&&advantage<Math.max(1,5-skill))continue;if(!best||priority>best.priority)best={out:p.id,in:q.id,priority,reason:hurt?'Accidentare':booked?'Protejează jucătorul avertizat':'Energie și eficiență'};}return best;}
function aiReview24(t,a,min,score,home,control,ownStrength,unavailable,reds,injured,yellow,observedPlayers=[]){const pool=t.sq||[],active=aiActive24(t,a,unavailable);const scheduled=[16,31,46,61,76,86].includes(min)&&min!==a.lastReview,extra=a.coach.skill===5&&[11,21,36,51,66,81].includes(min)&&min!==a.lastReview,injury=injured.size&&a.roster.some(id=>injured.has(id)),newRed=reds.size>a.redCount;let changed=false;
 if(scheduled||extra||injury||newRed){const rec=a.recent.reduce((n,r)=>({for:n.for+r[1],against:n.against+r[0]}),{for:0,against:0}),energy=active.length?active.reduce((n,p)=>n+(a.energy[p.id]??100),0)/active.length:50;if(scheduled||extra||newRed){let d=coachDecision24({coach:a.coach,minute:min,own:coachSquad24(active),opStrength:ownStrength,opControl:a.observed||{},recent:rec,energy,men:active.length,diff:score[home?1:0]-score[home?0:1],profile:a.profile,formation:a.formation});if(a.coach.skill===5&&min>=11)d=coachOptimizeLW31({decision:d,coach:a.coach,players:active,energy:a.energy,currentProfile:a.profile,currentFormation:a.formation,opStrength:ownStrength,opStyle:state.club.tactic,opPlayers:observedPlayers,minute:min,diff:score[home?1:0]-score[home?0:1],men:active.length,familiarity:a.familiarity,home:awayOf(home)});let f=a.formation;const naturalMissing=Object.entries(FORMATIONS[d.formation].need).reduce((n,[k,v])=>n+Math.max(0,v-active.filter(p=>p.pos===k).length),0);
   // One adjacent-position assignment is allowed; the shared positional fit calculation charges its cost.
   if(shapeFits24(active,d.formation)||active.length===11&&naturalMissing===1&&active.some(p=>p.pos==='M'))f=d.formation;if((!extra||d.reason.startsWith('D3:'))&&(d.profile!==a.profile||f!==a.formation)){a.profile=d.profile;a.formation=f;a.familiarity=Math.max(0,(a.familiarity??50)-4);a.reason=d.reason;a.actions.push({min,type:'plan',formation:f,profile:a.profile,text:d.reason});changed=true;}a.lastReview=min;}
  // At most two tactical substitutions per review, or urgent same-position injury replacements between reviews.
  for(let i=0;i<2;i++){const sub=coachReplacement24({players:pool,roster:a.roster,out:a.out,unavailable,reds,injured,yellow,energy:a.energy,minute:min,used:a.used,skill:a.coach.skill});if(!sub||!scheduled&&!injured.has(sub.out))break;const p=pool.find(x=>x.id===sub.out),q=pool.find(x=>x.id===sub.in);a.roster[a.roster.indexOf(sub.out)]=sub.in;a.out.push(sub.out);a.used++;a.actions.push({min,type:'sub',out:sub.out,in:sub.in,text:`${p.name} → ${q.name}: ${sub.reason}`});changed=true;}
 }
 a.redCount=reds.size;return changed;
}
function e23AIStaff(t){const skill=managerFor(t).skill,training=Math.max(0,(t.training||1)-3)*.35;return {att:.25*se(skill)+training,def:.50*se(skill)+training};}
function aiPower24(t,a,active,base,ownXI,ownControl,ownStrength,nominalLevel){
 const xi=coachXI24(active,a.formation,a.energy),control=planControl24(a.profile),tune=tacticalEffects22(xi,control,a.familiarity??50),f=FORMATIONS[a.formation],old=aiModifiers(t),staff=e23AIStaff(t),vs=matchup22(xi,{str:ownStrength},control,TACTICS[state.club.tactic]?state.club.tactic:'echilibrat',flatten24(ownXI).map(x=>x.p)),missing=Math.max(0,11-active.length);
 const att=.6*avgEff(xi.A)+.4*avgEff(xi.M)+clamp(attrEdge(xi.A,'FIN')*.3,-2,2),def=.55*avgEff(xi.F)+.3*avgEff(xi.P)+.15*avgEff(xi.M)+clamp(attrEdge(xi.F,'MAR')*.3,-2,2);
 return {att:att+base.att-(t.att??t.str)-old.att+f.att+tune.att+vs.att+staff.att-missing*3.4,def:def+base.def-(t.def??t.str)-old.def+f.def+tune.def+vs.def+staff.def-missing*3.4,poss:tune.poss,load:tune.load,control,xi};}

function aiAfterMinute24(a,active,tune,shots,min,control){a.observed={line:control.line,width:control.width,press:control.press,counterpress:control.counterpress};for(const p of active){const spent=(18+Math.max(-.5,tune.load)*5)/90*clamp(1+(75-skill22(p,['REZ']))*.007+(p.age>=31?.1:0),.7,1.35);a.energy[p.id]=Math.max(15,(a.energy[p.id]??100)-spent);}const x=[0,0];for(const s of shots)if(s.min===min)x[s.side]+=s.xg;a.recent.push(x);if(a.recent.length>15)a.recent.shift();}
function opponents24(t){const a=state?.live?.parts?.at(-1)?.ai24;if(a)return aiActive24(t,a,new Set(priorCards().filter(c=>!c.us&&c.type!=='yellow').map(c=>c.pid)));if(state?.live?.parts?.length)return aiStartingXI(t).filter(p=>!priorCards().some(c=>!c.us&&c.pid===p.id&&c.type!=='yellow'));const plan=opponentPlan24(t,tacticalControl22(),squadLevel());return (t.sq||[]).filter(p=>plan.roster.includes(p.id));}
function validateAI24(part){const a=part.ai24;if(!a)return;const ids=x=>Array.isArray(x)&&x.every(v=>typeof v==='string')&&new Set(x).size===x.length;const actions=a.actions;if(!ids(a.roster)||a.roster.length>11||!ids(a.out)||a.out.length>5||a.out.some(id=>a.roster.includes(id))||!Number.isInteger(a.used)||a.used!==a.out.length||!PRESETS22[a.profile]||!FORMATIONS[a.formation]||!a.coach||!COACH24[a.coach.key]||!a.energy||Object.values(a.energy).some(v=>!Number.isFinite(v)||v<15||v>100)||!Array.isArray(a.recent)||a.recent.length>15||!Array.isArray(actions)||actions.length>100)throw Error('Stare tactică adversar invalidă');}
// ---------- Economie ----------
// Cererea de bilete: scade liniar cu prețul până la 40% din fani, apoi se stinge treptat,
// așa că un preț foarte mare golește stadionul și aduce mai puțini bani (înainte rămâneau 25% din fani la orice preț).
function priceFactor(price){
  const ref = DIVS[myDiv()].ref, lin = 1.45 - price/(1.5*ref);
  if (lin >= 0.4) return Math.min(1.4, lin);
  return 0.4 * Math.exp(-(price - 1.575*ref) / (0.5*ref));
}
function expectedAttendance(c){ return Math.min(c.capacity, Math.round(c.fans * priceFactor(c.ticketPrice))); }
// prețul care aduce cei mai mulți bani pe meci, ținând cont și de capacitatea stadionului
const bestPrice = () => { const c = state.club, ref = DIVS[myDiv()].ref; let best = 1, bv = -1;
  // peste 1,25 × prețul de referință fanii pleacă încet, așa că recomandarea nu trece de acolo
  for (let p = 1; p <= Math.floor(1.25*ref); p++){ const v = p * Math.min(c.capacity, c.fans * priceFactor(p)); if (v > bv + 1e-9){ bv = v; best = p; } }
  return best; };
const playerWages = () => state.squad.reduce((s,p)=>s+p.wage, 0);
const STAFF = {
  secund:  {name:'Antrenor secund',     desc:'+0,25 la atac și la apărare pe nivel'},
  fizic:   {name:'Preparator fizic',    desc:'Titularii obosesc mai puțin, rezervele se refac mai repede, cu 20% mai puține accidentări pe nivel'},
  portari: {name:'Antrenor de portari', desc:'+0,25 la apărare pe nivel'},
  psiholog:{name:'Psiholog',            desc:'Rezervele își pierd moralul de două ori mai încet; +1 moral pentru toți după fiecare meci, pe nivel'},
  contracte:{name:'Negociator de contracte', adm:true, desc:'Jucătorii cer cu 5% mai puțin la prelungire pe nivel (la nivelurile 4–5 efectul crește tot mai puțin), contraofertele trec cu 10% mai des pe nivel. Poate propune sau efectua prelungiri numai dacă i-ai delegat responsabilitatea și salariul este în mandat'},
  finante: {name:'Director financiar',  adm:true, desc:'Întreținerea scade cu 5% pe nivel, impozitul pe profit scade de la 16% la 13% / 10% / 7% / 5,5% / 4%, iar ofertele noi de sponsorizare sunt mai mari cu 5% pe nivel'},
  media:   {name:'Ofițer de presă',     adm:true, desc:'Fanii cresc mai repede după victorii și scad mai încet după înfrângeri, magazinul vinde cu 10% mai mult pe nivel, iar răspunsurile la presă au efect pozitiv mai mare cu 1 pe nivel'}
};
const stLvl = k => se((state.club.staff || {})[k]);   // efectul, nu nivelul brut
const taxRate = () => 0.16 - 0.03*stLvl('finante');
// Staff: local, național, cu experiență, european, de top mondial. Nivelurile 4–5 vin doar în Liga 1.
const STAFF_WAGE = [0, 500, 1100, 1900, 2800, 3500];
// RC5: preserve the existing salary scale to avoid unexpected payroll inflation.
const staffCurveRC5 = [0, 2, 5, 9, 14, 20];
function staffBonusRC5(k,level=state.club.staff?.[k]||0){return staffCurveRC5[clamp(Math.trunc(level)||0,0,5)];}
function staffModernRC5(){return economyMF31()!=="original";}
function squadGuardRC5(p,skill){if(!p)return false;if(!staffModernRC5())return true;const S=state,need=FORMATIONS[S.club.formation].need[p.pos]||1;const peers=S.squad.filter(x=>x.pos===p.pos).sort((a,b)=>b.ovr-a.ovr||b.pot-a.pot||String(a.id).localeCompare(String(b.id)));const extra=skill>=4?1:0;return peers.length>need+1&&!peers.slice(0,need+extra).some(x=>x.id===p.id);}
function successionScoreRC5(p,skill){if(!staffModernRC5())return 0;const share={conservative:.4,balanced:.65,ambitious:.85,aggressive:1}[economyMF31()]||0;return share*(skill-1)*(.3*Math.max(0,28-p.age)+.15*Math.max(0,(p.pot||p.ovr)-p.ovr));}
function staffEffectsRC5(k,l){const e=se(l),b=staffBonusRC5(k,l),f=n=>Number(n.toFixed(2));const direct={secund:`Atac / apărare +${f(.25*e)}; dezvoltare +${b}%`,fizic:`Recuperare între meciuri +${b}%`,portari:`Apărare +${f(.25*e)}`,psiholog:`Coeficient moral ${e}`,contracte:`Cerere salarială -${f(5*e)}%; contraofertă +${f(10*e)} pp (plafon 95%)`,finante:`Întreținere -${f(5*e)}%; impozit ${f(16-3*e)}%; sponsori +${f(5*e)}%`,media:`Magazin +${f(10*e)}%`,ofensiv:`Atac +${f(b/20)}`,defensiv:`Apărare +${f(b/20)}`,academie:`Șansă talent de generație +${f(b/10)} pp`,medic:`Recuperare suplimentară până la ${b}% (plafon comun 30%)`,fizio:`Recuperare suplimentară +${f(b/2)} pp (plafon comun 30%)`,general:`Coordonare: bonus prioritate investiții sportive +${([0,1,1,2,3,5][l]||0)*3} puncte; analiză succesiune ${l>=4?3:l>=2?2:1} sezoane`};return (direct[k]||"Fără bonus pasiv; responsabilități delegate")+` · Competență decizională ${l}/5`; }
const STAFF_MAX = () => myDiv() === 1 ? 5 : myDiv()===2?3:2;
const SEFF = [0, 1, 2, 3, 3.5, 4];   // efectul pe nivel: 4 și 5 adaugă tot mai puțin
const se = l => SEFF[clamp(l || 0, 0, 5)];
const staffWage = (lvl,k) => {const base=STAFF_WAGE[clamp(lvl||0,0,5)];if(!base)return 0;const scale=clamp(domesticCap176()/24000000,.04,6.5),role=['secund','sportiv','tehnic','finante','medic','general'].includes(k)?1.12:['media','imprumut','stadion','fixe'].includes(k)?.82:1;return Math.max(50,Math.round(base*scale*role/25)*25);};
const staffWages = () => Object.entries(state.club.staff || {}).reduce((s,[k,l]) => s + staffWage(l,k), 0);
const loanWages = () => (state.loans || []).reduce((s,l) => s + Math.round(l.p.wage/2), 0);   // clubul care împrumută plătește jumătate
function weeklyWages(){ return playerWages() + staffWages() + loanWages(); }
// Venituri de stadion: loje VIP la fiecare meci acasă, magazin la fiecare etapă de campionat.
// lojele: ~0,5 € pe loc din stadion pe nivel, la fiecare meci acasă (mai puțin în Liga 2), dublu în Europa
const vipRev = euro => Math.round(0.5 * state.club.capacity * (state.club.vip || 0) * (myDiv() === 1 ? 1 : 0.6) * (euro ? 2 : 1));
const shopRev = () => Math.round((state.club.fans * 0.6 * (myDiv() === 1 ? 1.5 : 1) + fbPower()*8) * (state.club.shop || 0) * (1 + 0.1*stLvl('media')));
const vipCost = c => Math.round(c.capacity * 20 * ((c.vip || 0) + 1) / 1000) * 1000;   // construcția lojelor depinde de mărimea stadionului
const shopCost = c => Math.round(150000 * Math.pow(2, c.shop || 0) / 1000) * 1000;
// Abonamentele se vând la începutul sezonului, cu 20% reducere; cei cu abonament nu mai plătesc bilet la meciuri.
function sellSeasonTickets(){
  const S=state,c=S.club;
  if(!c.seasonTix||S.seasonOver||S.week!==0||c.stN||c.ticketsSoldSeason007===S.season)return;
  const n=Math.round(Math.min(c.capacity*.5,c.fans*.35));
  if(!n)return;
  const home=S.expansionRulesVersion===1?Math.floor(playerMatches007()/2):seasonLen()/2;
  c.stN=n;
  c.ticketsSoldSeason007=S.season;
  logFin(`Abonamente de sezon (${n.toLocaleString('ro-RO')})`,{tickets:Math.round(n*c.ticketPrice*home*.8)});
}
const gate = (att, euro, cup=false) => Math.max(0, att - (euro||cup?0:(state.club.stN || 0))) * state.club.ticketPrice + vipRev(euro);
// Arenele uriașe costă mai mult: 0,40 € pe loc până la 40.000, apoi 1 € pe fiecare loc în plus.
// întreținerea pe etapă: ~2 € pe loc până la 40.000 și 3 € peste, facilitățile geometric, VIP-ul după capacitate
function upkeep(c){ const base=Math.round((1 - 0.05*stLvl('finante')) * (Math.min(c.capacity, 40000)*2 + Math.max(0, c.capacity - 40000)*3
  + facUpkeep(c.trainingLvl) + 0.8*facUpkeep(c.academyLvl||0) + 0.6*facUpkeep(c.scoutLvl||1) + (c.vip||0)*c.capacity*0.05 + facUpkeep(c.shop||0)*0.3)); return Math.round((base*(1-.03*clamp(c.assetEnergy298||0,0,5))*(activeCode()==='ROU'&&myDiv()===2?.78:myDiv()>2?.72:1)+600*(c.medical||0))*localCost007()); }
const STADIUM_MAX = 100000;   // limita pentru extinderi noi (stadioanele mai mari deja construite rămân)
// Extinderile cresc ca mărime și preț: +2.000 locuri până la 20.000, +5.000 până la 60.000, apoi +10.000.
const stadiumStep = c => Math.max(0, Math.min(STADIUM_MAX - c.capacity, c.capacity < 3000 ? 500 : c.capacity < 7000 ? 1000 : c.capacity < 20000 ? 2000 : c.capacity < 60000 ? 5000 : 10000));
// cost pe loc: 1.500 € la stadioanele mici, până la 4.000 € peste 60.000 de locuri
const seatCost = c => c.capacity<3000?500:c.capacity<7000?850:1500+2500*clamp((c.capacity-20000)/40000,0,1);
const stadiumCost = c => Math.round(stadiumStep(c) * seatCost(c) / 1000) * 1000;
// Facilitățile: fiecare nivel costă de 2,5 ori mai mult decât precedentul (0,2 / 0,5 / 1,25 / 3,1 / 7,8 mil. €)
const facCost = next => Math.round(200000 * Math.pow(2.5, next - 1) / 1000) * 1000;
