/* MON-04: deterministic challenge accounting shared by page and simulation workers. */
(function installMFChallenges04(){
 'use strict';
 const categories=[['rise','Ascensiune și reconstrucție'],['youth','Academie și dezvoltare'],['finance','Management financiar'],['sport','Performanță sportivă'],['career','Carieră și dominație']];
 const rows=[
 ['road','Road to Glory','rise','Dificilă','Pornește în ultima ligă cu 126.000 € și câștigă Liga 1 cu același club.','Titlu Liga 1',1,126000,1,1,1,0,50],
 ['giants','Fallen Giants','rise','Medie','Reconstruiește clubul ales cu resurse reduse și câștigă Liga 1 sau cupa națională.','Trofeu intern',1,100000,2,2,2,15,35],
 ['escape','The Great Escape','rise','Medie','Pornește în Liga 1 cu încredere redusă. Termină S1 fără retrogradare, cu același club.','Salvare în S1',1,180000,2,2,1,10,35],
 ['odds','Against All Odds','rise','Dificilă','Pornește dintr-o ligă inferioară, promovează și încheie trei sezoane consecutive în Liga 1 fără retrogradare.','Sezoane consecutive menținute în Liga 1',3,150000,2,1,2,5,45],
 ['academy','Academy Challenge','youth','Medie','Academie nivel 4. Promovează cinci juniori proprii, prezenți simultan în lotul de seniori.','Absolvenți proprii în lot',5,250000,3,4,2,5,55],
 ['golden','Golden Generation','youth','Expert','Câștigă Liga 1 cu minimum șase absolvenți proprii titulari în cel puțin jumătate dintre meciurile de campionat ale sezonului.','Titlu cu generația proprie',1,350000,3,4,2,5,50],
 ['u23','Under 23','youth','Dificilă','Promovează cu minimum 50% din minutele reale de campionat jucate de fotbaliști sub 23 de ani.','Promovare cu ≥50% minute U23',1,200000,3,2,2,5,50],
 ['wonder','Wonderkid Factory','youth','Expert','Dezvoltă trei absolvenți proprii diferiți până la OVR 85, după promovarea din academie.','Absolvenți proprii ajunși la OVR 85',3,400000,4,5,3,5,55],
 ['moneyball','Moneyball','finance','Dificilă','Promovează cu încasări cumulate din transferuri cel puțin egale cu cheltuielile, fără capital artificial.','Promovare cu bilanț transferuri ≥0',1,175000,2,2,3,5,50],
 ['rescue','Financial Rescue','finance','Dificilă','Preia un club cu credit de 300.000 €. Stinge datoriile și încheie trei sezoane consecutive cu venituri recurente și premii peste costuri, după stingerea datoriei.','Sezoane profitabile consecutive fără datorii',3,220000,2,1,1,10,35],
 ['builder','Club Builder','finance','Dificilă','Dezvoltă antrenamentele, academia și scoutingul la nivel 5 și termină fără datorii, cu sold nenegativ.','Facilități nivel 5 și finanțe sănătoase',4,300000,1,1,1,5,55],
 ['freeagents','Free Agents Only','finance','Expert','Promovează fără achiziții de la alte cluburi sau împrumuturi de intrare. Sunt permise jucătorii liberi, juniorii și completarea locală de urgență a lotului.','Promovare fără recrutări interzise',1,180000,2,3,2,5,50],
 ['invincible','The Invincibles','sport','Expert','Încheie un campionat complet fără nicio înfrângere.','Campionat neînvins',1,300000,3,2,2,10,55],
 ['giantkiller','Giant Killer','sport','Expert','Câștigă cupa națională într-un sezon în care clubul joacă într-o ligă inferioară.','Cupă câștigată din ligă inferioară',1,180000,2,2,2,5,50],
 ['double','The Double','sport','Dificilă','Câștigă Liga 1 și cupa națională în același sezon.','Dublă internă',1,500000,3,2,3,15,55],
 ['treble','The Treble','sport','Legendară','Câștigă Liga 1, cupa națională și Liga de Elită în același sezon. Eligibil în țările europene.','Triplă de elită',1,750000,3,3,3,20,60],
 ['world','World Tour','career','Medie','Antrenează în cel puțin două țări jucabile.','Țări diferite antrenate',2,200000,2,1,3,10,50],
 ['international','International Master','career','Legendară','Câștigă Liga 1 în trei țări diferite.','Țări cu titlu Liga 1',3,400000,3,2,3,15,55],
 ['dynasty','Football Dynasty','career','Legendară','Câștigă cinci titluri consecutive în Liga 1 cu același club.','Titluri consecutive',5,600000,3,3,3,15,60],
 ['oneclub','One Club Legend','career','Legendară','Încheie 25 de sezoane cu clubul de pornire și obține cinci trofee oficiale.','Sezoane cu clubul de pornire',25,280000,2,3,2,0,60]
 ];
 const definitions=rows.map(([id,name,category,difficulty,desc,goal,target,budget,training,academy,scouting,reputation,confidence])=>({id,name,category,difficulty,desc,goal,target,price:999,tag:difficulty,preset:{format:'MF-STUDIO-SCENARIO-1',name:name+' · Sandbox',budget,training,academy,scouting,reputation,confidence,owner:id==='giants'?'ambitious':id==='academy'?'investor':'business'}}));
 const get=id=>definitions.find(d=>d.id===id);
 const clubKey=s=>String(s?.teams?.[0]?.clubKey176||((s?.teams?.[0]?.cc||s?.country||'')+'|'+(s?.teams?.[0]?.name||'')));
 const sameClub=s=>clubKey(s)===s.mfChallenge04?.club;
 const mobility=new Set(['world','international','dynasty','invincible','double','treble']);
 const active=s=>s?.mfChallenge04;
 const running=s=>active(s)?.status==='active';
 const phase=s=>({season:s.season,league:0,minutes:0,u23:0,six:0,missing:0});
 const bounded=(n,max=1e12)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
 function validate(s){
  const c=active(s);if(c===undefined)return;
  if(!c||typeof c!=='object'||Array.isArray(c)||c.v!==1||!get(c.id)||s.mfStudioProducts?.challenge?.id!==c.id||!['active','done','failed','invalid'].includes(c.status)||typeof c.club!=='string'||c.club.length>200||typeof c.reason!=='string'||c.reason.length>240)throw Error('Provocare MON-04 invalidă.');
  const keys=['value','lastSeason','streak','best','seasons','trophies','completed','startDiv'];if(keys.some(k=>!bounded(c[k],1e9))||!Number.isSafeInteger(c.net)||Math.abs(c.net)>1e13||!bounded(c.forbidden,1e9))throw Error('Contoare provocare invalide.');
  if(!c.phase||['season','league','minutes','u23','six','missing'].some(k=>!bounded(c.phase[k],1e9))||c.phase.u23>c.phase.minutes||c.phase.six>c.phase.league||c.phase.missing>c.phase.league)throw Error('Minute provocare invalide.');
  for(const k of ['graduates','wonder','countries','titleCountries'])if(!Array.isArray(c[k])||c[k].length>10000||new Set(c[k]).size!==c[k].length||c[k].some(x=>typeof x!=='string'||x.length>200))throw Error('Evidență provocare invalidă.');
  if(c.wonder.some(x=>!c.graduates.includes(x))||c.status==='done'&&(!c.completed||c.value<get(c.id).target))throw Error('Rezultat provocare invalid.');
 }
 function eligible(s,id,{div=s?.teams?.[0]?.div,lowest=div,promotion=true,elite=true}={}){
  if(!get(id))return 'Provocare necunoscută.';
  if(!s||s.season!==1||s.stepN!==0||s.history?.length||s.seasonOver||s.fired||s.live||s.week!==0||s.projects?.length||s.club?.recovery27?.active)return 'Este necesară o carieră nouă, înaintea primului meci și fără lucrări sau redresare în curs.';
  if(s.mfStudioProducts?.challenge)return 'O provocare este deja aleasă. Pentru reluare sau o altă provocare, folosește un slot nou.';
  if(s.worldEditor2913?.simulation)return 'Alege o carieră fără modificări sportive sau economice anterioare.';
  if(['road','odds','u23','moneyball','freeagents'].includes(id)&&(!(div>1)||!promotion))return 'Alege un club dintr-o ligă inferioară cu promovare posibilă.';
  if(id==='road'&&div!==lowest)return 'Alege ultima ligă disponibilă din țara ta.';
  if(id==='escape'&&(div!==1||!promotion))return 'Alege Liga 1 într-o țară cu retrogradare.';
  if(id==='giantkiller'&&!(div>1))return 'Alege un club dintr-o ligă inferioară.';
  if(id==='treble'&&!elite)return 'Alege o țară europeană eligibilă pentru Liga de Elită.';
  return '';
 }
 function activate(s,id){
  const d=get(id);if(!d)throw Error('Provocare necunoscută.');
  (s.mfStudioProducts??={}).challenge={id};
  s.mfChallenge04={v:1,id,status:'active',reason:'',club:clubKey(s),startDiv:s.teams[0].div,value:0,lastSeason:0,streak:0,best:0,seasons:0,trophies:0,completed:0,net:0,forbidden:0,phase:phase(s),graduates:[],wonder:[],countries:s.country?[s.country]:[],titleCountries:[]};
  validate(s);return s.mfChallenge04;
 }
 function fail(s,reason,status='failed'){const c=active(s);if(c&&(c.status==='active'||status==='invalid'&&c.status==='done')){c.status=status;c.reason=String(reason).slice(0,240);}}
 function invalidate(s,reason='Modificare artificială după activarea provocării.'){fail(s,reason,'invalid');}
 function complete(s){const c=active(s),d=get(c?.id);if(!d||!running(s))return;c.value=d.target;c.status='done';c.completed=s.season;c.reason='Obiectiv verificat în această carieră.';}
 const add=(a,x)=>{if(typeof x==='string'&&x.length<=200&&!a.includes(x)&&a.length<10000)a.push(x);};
 function observe(s,debt=0){
  if(!running(s))return;const c=active(s),d=get(c.id);
  if(!mobility.has(c.id)&&!sameClub(s)){fail(s,'Clubul de pornire a fost părăsit.');return;}
  if(s.fired){fail(s,'Managerul a fost demis.');return;}
  if(c.id==='academy')c.value=(s.squad||[]).filter(p=>c.graduates.includes(p.id)).length;
  if(c.id==='wonder'){for(const p of s.squad||[])if(c.graduates.includes(p.id)&&p.ovr>=85)add(c.wonder,p.id);c.value=c.wonder.length;}
  if(c.id==='builder')c.value=['trainingLvl','academyLvl','scoutLvl'].filter(k=>s.club[k]>=5).length+Number(debt===0&&s.club.budget>=0);
  if(c.id==='world'){add(c.countries,s.country);c.value=c.countries.length;}
  if(c.id!=='oneclub'&&c.value>=d.target)complete(s);
 }
 function promotion(s,id){if(running(s)&&sameClub(s)&&['academy','golden','wonder'].includes(active(s).id))add(active(s).graduates,id);}
 function recruitment(s,kind){if(running(s)&&active(s).id==='freeagents'&&kind!=='liber'){active(s).forbidden++;fail(s,'Recrutare nepermisă: transfer sau împrumut de intrare.');}}
 function finance(s,f){if(!running(s))return;const c=active(s);if(c.id==='moneyball')c.net+=Math.round((f.transfer||0)+(f.agent||0));}
 function match(s,m){
  if(!running(s)||m?.comp)return;const c=active(s);if(!['u23','golden'].includes(c.id))return;
  if(c.phase.season!==s.season)c.phase=phase(s);const p=c.phase;p.league++;
  const starters=m.parts?.[0]?.ids;
  if(c.id==='golden'){if(!Array.isArray(starters)||starters.length!==11){p.missing++;return;}if(starters.filter(id=>c.graduates.includes(id)).length>=6)p.six++;}
  if(c.id==='u23'){
   const roster=new Map((s.squad||[]).map(x=>[x.id,x]));const mins=Object.entries(m.minutes||{});
   if(!mins.length||mins.some(([id,n])=>!roster.has(id)||!bounded(n,120))){p.missing++;return;}
   for(const [id,n] of mins){p.minutes+=n;if(roster.get(id).age<23)p.u23+=n;}
  }
 }
 function season(s,debt=0){
  if(!running(s))return;const c=active(s),L=s.lastSeason;if(!L||!s.seasonOver||c.lastSeason>=s.season)return;
  const consecutive=c.lastSeason===s.season-1;c.lastSeason=s.season;const won=L.won||[],title=L.div===1&&L.pos===1,cup=L.cupW===0||won.includes('Cupa Națională'),elite=won.includes('Liga de Elită')&&L.euWinners?.some(x=>x.k==='CL'&&x.w===0),promoted=L.move==='up',p=c.phase;
  if(!sameClub(s)&&!mobility.has(c.id)){fail(s,'Clubul de pornire a fost părăsit.');return;}
  if(s.fired){fail(s,'Managerul a fost demis.');return;}
  const streak=ok=>{c.streak=ok?(consecutive?c.streak+1:1):0;c.best=Math.max(c.best,c.streak);c.value=c.streak;};
  switch(c.id){
   case 'road':c.value=Number(title);break;
   case 'giants':c.value=Number(title||cup);break;
   case 'escape':if(s.season===1&&L.move!=='down')c.value=1;else fail(s,'Obiectivul de menținere în primul sezon nu a fost atins.');break;
   case 'odds':streak(L.div===1&&L.move!=='down');break;
   case 'golden':c.value=Number(title&&p.season===s.season&&p.league>0&&p.missing===0&&p.six*2>=p.league&&p.league===s.table[0].p);break;
   case 'u23':c.value=Number(promoted&&p.season===s.season&&p.league>0&&p.missing===0&&p.league===s.table[0].p&&p.minutes>0&&p.u23*2>=p.minutes);break;
   case 'moneyball':c.value=Number(promoted&&c.net>=0);break;
   case 'rescue':{const f=s.financeYears?.at(-1);streak(!!f&&f.season===s.season&&f.revenue>f.costs+(f.capex||0)&&debt===0&&s.club.budget>=0);break;}
   case 'freeagents':c.value=Number(promoted&&c.forbidden===0);break;
   case 'invincible':c.value=Number(s.table[0].p>0&&s.table[0].l===0);break;
   case 'giantkiller':c.value=Number(L.div>1&&cup);break;
   case 'double':c.value=Number(title&&cup);break;
   case 'treble':c.value=Number(title&&cup&&elite);break;
   case 'international':if(title)add(c.titleCountries,s.country);c.value=c.titleCountries.length;break;
   case 'dynasty':{const key=clubKey(s);if(c.club!==key){c.streak=0;c.club=key;}streak(title);break;}
   case 'oneclub':c.seasons++;c.trophies+=won.length;c.value=c.seasons;if(c.seasons>=25&&c.trophies>=5)complete(s);break;
  }
  if(c.id!=='oneclub'&&running(s)&&c.value>=get(c.id).target)complete(s);else observe(s,debt);
 }
 function progress(s,id=s?.mfStudioProducts?.challenge?.id){
  const d=get(id);if(!d)return null;const c=active(s);
  if(c?.id===id){let detail='';if(id==='u23')detail=`Minute U23: ${c.phase.minutes?Math.round(100*c.phase.u23/c.phase.minutes):0}% · ${c.phase.league} meciuri urmărite`;if(id==='golden')detail=`Meciuri cu 6 absolvenți titulari: ${c.phase.six}/${c.phase.league}`;if(id==='moneyball')detail=`Bilanț net transferuri: ${c.net.toLocaleString('ro-RO')} €`;if(id==='oneclub')detail=`Trofee: ${c.trophies}/5`;if(id==='freeagents')detail=`Recrutări nepermise: ${c.forbidden}`;return {goal:d.goal,value:Math.min(d.target,c.value),target:d.target,status:c.status,reason:c.reason,detail,completed:c.completed,certified:c.status==='done'};}
  // Old MON-02 saves keep their original four objectives without retroactive certification.
  const legacy=s?.mfStudioProducts?.challenge?.id===id;const h=s?.history||[];let value=0;
  if(legacy){if(id==='road')value=Number(h.some(x=>x.div===1&&x.pos===1));if(id==='giants')value=Number(h.some(x=>x.div===1&&x.pos===1||x.cupW));if(id==='academy')value=(s.squad||[]).filter(p=>p.aca).length;if(id==='world')value=new Set((s.managerCareer?.clubs||[]).map(x=>x.country).filter(Boolean)).size;}
  return {goal:d.goal,value:Math.min(d.target,value),target:d.target,status:legacy?'legacy':'available',reason:legacy?'Provocare din versiunea anterioară; fără certificare retroactivă.':'',detail:'',certified:false,completed:0};
 }
 const api={definitions:()=>JSON.parse(JSON.stringify(definitions)),categories:()=>categories.map(x=>x.slice()),get:id=>get(id)?JSON.parse(JSON.stringify(get(id))):null,eligible,activate,validate,observe,promotion,recruitment,finance,match,season,progress,invalidate,workerSource:()=>`(${installMFChallenges04.toString()})();\n`};
 globalThis.MFChallenges=Object.freeze(api);
})();
