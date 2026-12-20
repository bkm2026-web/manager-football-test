/* Basic sporting calendar and availability. Pure, headless rules; no wall clock. */
(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MFWCalendar=api;})(globalThis,function(){
'use strict';
const VERSION=1,SEASON_DAYS=365,STEP=7;
const season=s=>s.journey?.season||1;
const offset=s=>(season(s)-1)*SEASON_DAYS;
const countPast=s=>(s.world?.history||[]).filter(h=>h.season===season(s)&&h.kind!=='national-super').reduce((n,h)=>n+h.rounds.length,0);
const leagueStep=s=>Math.min(STEP,Math.max(1,Math.floor(300/s.schedule.length)));
const leagueOffset=(s,y=season(s))=>Number.isSafeInteger(s.domesticGovernanceFromSeason)&&y>s.domesticGovernanceFromSeason?5:0;
// WLIVE-12B.2: opt-in first executable slice. Reserve a national cup block
// after the second registration window, before the final league rounds.
const nationalBlockActive=(s,y=season(s))=>Number.isSafeInteger(s.nationalBlockFromSeason)&&y>=s.nationalBlockFromSeason;
function nationalBlockCut(n){if(!Number.isSafeInteger(n)||n<14||n>74)throw Error('nationalBlockCalendar');return Math.min(n-2,Math.max(Math.floor(n/2)+3,Math.floor(n*.7)));}
function nationalBlockLeagueDay(year,n,r){const cut=nationalBlockCut(n),start=year===1?1:6;return (year-1)*SEASON_DAYS+(r<cut?start+Math.floor(r*(205-start)/(cut-1)):221+Math.floor((r-cut)*68/(n-cut-1)));}
// WLIVE-12B.3: three independent national cup windows, after registration closes.
const continentalInterleaveActive=(s,y=season(s))=>Number.isSafeInteger(s.continentalInterleaveFromSeason)&&y>=s.continentalInterleaveFromSeason;
const nationalInterleaveActive=(s,y=season(s))=>Number.isSafeInteger(s.nationalInterleaveFromSeason)&&y>=s.nationalInterleaveFromSeason;
function nationalInterleaveCuts(n){
 const first=Math.max(nationalBlockCut(n),n-21),remaining=n-first,q=Math.floor(remaining/3),extra=remaining%3;
 return [first,first+q+(extra>0?1:0),first+2*q+extra];
}
function nationalInterleaveLeagueDay(y,n,r){
 // The final report validates with the round cursor one past the last fixture.
 if(r===n)return (y-1)*SEASON_DAYS+289;
 const cuts=nationalInterleaveCuts(n),bounds=[0,...cuts,n],starts=[y===1?1:6,213,241,269],ends=[205,233,261,289];
 const segment=bounds.findIndex((v,i)=>i>0&&r<v)-1;
 if(segment<0||r<0)throw Error('nationalInterleaveCalendar');
 const length=bounds[segment+1]-bounds[segment],i=r-bounds[segment];
 return (y-1)*SEASON_DAYS+(length===1?(segment===3?289:starts[segment]):starts[segment]+Math.floor(i*(ends[segment]-starts[segment])/(length-1)));
}
function leagueDate(s,r,y=season(s),length=y===season(s)?s.schedule.length:2*((s.journey?.history[y-1]?.clubs||0)+(s.journey?.history[y-1]?.clubs||0)%2-1)){
 if(continentalInterleaveActive(s,y)){
  const cut=nationalInterleaveCuts(length)[2],count=length-cut;
  if(r>=cut){if(r>length||count<1||count>7)throw Error('continentalInterleaveCalendar');const i=r-cut;return (y-1)*SEASON_DAYS+(count===1||r===length?308:272+6*Math.floor(i*6/(count-1)));}
 }
 if(nationalInterleaveActive(s,y))return nationalInterleaveLeagueDay(y,length,r);
 if(nationalBlockActive(s,y))return nationalBlockLeagueDay(y,length,r);
 return (y-1)*SEASON_DAYS+1+leagueOffset(s,y)+r*leagueStep({schedule:{length}});
}
const leagueDay=(s,r=s.round)=>leagueDate(s,r);
const continentalCalendar=(s,y=season(s))=>Number.isSafeInteger(s.continentalGovernanceFromSeason)&&y>=s.continentalGovernanceFromSeason;
const globalCalendar=(s,y=season(s))=>Number.isSafeInteger(s.globalGovernanceFromSeason)&&y>=s.globalGovernanceFromSeason;
const worldEdition=(s,y=season(s))=>globalCalendar(s,y)&&(y-s.continentalGovernanceFromSeason+1)%4===0;
const seededCalendar=(s,y=season(s))=>Number.isSafeInteger(s.calendarGovernanceFromSeason)&&y>=s.calendarGovernanceFromSeason;
function leagueLastDay(s,y=season(s)){const length=y===season(s)?s.schedule.length:2*((s.journey?.history[y-1]?.clubs||0)+(s.journey?.history[y-1]?.clubs||0)%2-1);if(length<=0)return null;return leagueDate(s,length-1,y,length);}
// WLIVE-12B.1: versioned interleaved sporting windows. Pure planning contract;
// existing clock/cupDate and saves retain exact semantics until activation.
const INTERLEAVED_VERSION=2,INTERLEAVED_LEAGUE_CAPACITY=74,INTERLEAVED_MIN_GAP=3;
function interleavedSeasonPlan(year,leagueRounds,world=false){
 if(!Number.isSafeInteger(year)||year<1||year>Math.floor(Number.MAX_SAFE_INTEGER/SEASON_DAYS)||!Number.isSafeInteger(leagueRounds)||leagueRounds<2||leagueRounds>INTERLEAVED_LEAGUE_CAPACITY||typeof world!=='boolean')throw Error('interleavedCalendar');
 const offset=(year-1)*SEASON_DAYS,start=year===1?1:6,end=309;
 const after=new Map([[12,'national'],[18,'continental'],[24,'continental'],[30,'continental'],[36,'national'],[42,'continental'],[48,'continental'],[54,'continental'],[60,'continental'],[66,'national']]);
 const slots=[],national=[],continental=[],leagueSlots=[];
 for(let i=1;i<=INTERLEAVED_LEAGUE_CAPACITY;i++){slots.push('league');if(after.has(i))slots.push(after.get(i));}
 for(const [i,kind] of slots.entries()){
  const day=offset+start+Math.floor(i*(end-start)/(slots.length-1));
  (kind==='league'?leagueSlots:kind==='national'?national:continental).push(day);
 }
 // All divisions start/end together; smaller divisions use shared slots.
 const league=Array.from({length:leagueRounds},(_,i)=>leagueSlots[Math.floor(i*(leagueSlots.length-1)/(leagueRounds-1))]);
 const absolute=days=>days.map(d=>offset+d);
 return {version:INTERLEAVED_VERSION,season:year,minGap:INTERLEAVED_MIN_GAP,league,
  'national-super':year===1?[]:absolute([1]),national,
  elite:continental.slice(),federation:continental.slice(),horizon:continental.slice(),regional:continental.slice(),
  super:absolute([313]),intercontinental:absolute([317,321,325]),
  'club-world':world?absolute([330,335,340,345,350,355,360]):[]};
}
// Merge explicitly admitted competitions. Cursors count settled rounds,
// including a league bye. Eligibility, draws and transactions belong to caller.
function nextInterleavedRound(plan,cursors){
 if(plan?.version!==INTERLEAVED_VERSION||!Array.isArray(cursors)||cursors.filter(c=>c?.kind==='league').length!==1)throw Error('interleavedCursor');
 const used=new Set(),days=new Set(),kinds=['league','national-super','national','elite','federation','horizon','regional','super','intercontinental','club-world'];
 let next=null;
 for(const c of cursors){
  if(!c||!kinds.includes(c.kind)||used.has(c.kind)||!Array.isArray(plan[c.kind])||!Number.isSafeInteger(c.total)||c.total<1||c.total>plan[c.kind].length||c.kind==='league'&&c.total!==plan.league.length||!Number.isSafeInteger(c.played)||c.played<0||c.played>c.total)throw Error('interleavedCursor');
  used.add(c.kind);
  for(const day of plan[c.kind].slice(0,c.total)){if(days.has(day))throw Error('interleavedCollision');days.add(day);}
  if(c.played===c.total)continue;
  const event={kind:c.kind,round:c.played+1,day:plan[c.kind][c.played]};
  if(!next||event.day<next.day)next=event;
 }
 return next;
}

// Calendar slot offset from the last league round. Historic editions retain
// their exact dates. In new world editions use three-day minimum gaps and
// allocate available extra days to the end of the sequence (final stages).
function cupOffset(s,slots,y=season(s)){if(!seededCalendar(s,y)||!worldEdition(s,y))return slots*cupStep(s,y);const last=leagueLastDay(s,y);if(last===null)throw Error('calendar');const extra=Math.max(0,Math.min(21,y*SEASON_DAYS-last-63));return slots*3+Math.max(0,slots-(21-extra));}
function cupDate(s,kind,i,prior=0,y=season(s)){if(kind==='national-super')return (y-1)*SEASON_DAYS+1;if(continentalInterleaveActive(s,y)&&['elite','federation','horizon','regional'].includes(kind))return (y-1)*SEASON_DAYS+269+6*i;if(kind==='national'&&nationalInterleaveActive(s,y))return (y-1)*SEASON_DAYS+209+28*i;if(nationalBlockActive(s,y)){const start={national:209,elite:293,federation:293,horizon:293,regional:293,super:321,intercontinental:325,'club-world':337,world:325}[kind||'world'];if(!start)throw Error('nationalBlockCalendar');return (y-1)*SEASON_DAYS+start+i*4;}const last=leagueLastDay(s,y);return last===null?null:last+cupOffset(s,1+cupSlot(s,kind,i,prior,y),y);}

// Reserve the complete 21-window global cycle inside the same 365-day season.
function cupStep(s,y=season(s)){if(!continentalCalendar(s,y))return s.competitionBasic?5:STEP;if(!worldEdition(s,y))return 4;const n=y===season(s)?s.teams.length:s.journey?.history[y-1]?.clubs;if(!n)return 2;const length=2*(n+n%2-1),last=1+leagueOffset(s,y)+(length-1)*leagueStep({schedule:{length}});return Math.max(2,Math.min(4,Math.floor((SEASON_DAYS-last)/21)));}
// Fixed shared slots: national cup 0..2, continental 3..9, European
// super cup 10, legacy world cup 11..13. Rest gaps are not matches.
function cupSlot(s,kind,i,prior=0,y=season(s)){if(!continentalCalendar(s,y))return prior+i;const base={national:0,elite:3,federation:3,horizon:3,regional:3,super:10,world:11,intercontinental:11,'club-world':14}[kind];return (base??prior)+i;}
const cupCompetition=c=>['national','national-super'].includes(c.kind)?'national':'international';
const cupStart=s=>leagueDay(s,s.schedule.length-1)+cupStep(s);
// All knockout editions use the same bracket mechanics. A non-power-of-two field
// plays a preliminary round; the unpaired tail receives a bye, never a fake score.
const knockoutRounds=n=>Math.ceil(Math.log2(n));
function knockoutIds(teams,rounds){let ids=teams.map(t=>t.id);for(const rs of rounds)ids=rs.map(f=>f.winner).concat(ids.slice(rs.length*2));return ids;}
function knockoutFixtures(teams,rounds){const ids=knockoutIds(teams,rounds);if(ids.length<2)return [];const power=2**Math.floor(Math.log2(ids.length)),n=ids.length===power?ids.length/2:ids.length-power,out=[];for(let i=0;i<n;i++)out.push({home:ids[i*2],away:ids[i*2+1]});return out;}
// Fixed eight groups of four in draw order; top two from each group.
// Tables are derived only from recorded group results, never a parallel ledger.
function groupTables(teams,rounds){return Array.from({length:8},(_,g)=>{const rows=teams.slice(g*4,g*4+4).map(t=>({id:t.id,name:t.name,p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0})),map=new Map(rows.map(t=>[t.id,t]));for(const f of rounds.slice(0,3).flat()){const h=map.get(f.home),a=map.get(f.away);if(!h||!a)continue;for(const [t,gf,ga] of [[h,f.h,f.a],[a,f.a,f.h]]){t.p++;t.gf+=gf;t.ga+=ga;if(gf>ga){t.w++;t.pts+=3;}else if(gf===ga){t.d++;t.pts++;}else t.l++;}}return rows.sort((a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf||a.id.localeCompare(b.id));});}
const cupRounds=(kind,n)=>kind==='club-world'?7:knockoutRounds(n);
function groupQualifiers(teams,rounds){const groups=groupTables(teams,rounds),ids=[];for(let i=0;i<8;i+=2){ids.push(groups[i][0],groups[i+1][1],groups[i+1][0],groups[i][1]);}return ids;}
function cupIds(teams,rounds,kind){return kind==='club-world'?(rounds.length<3?teams.map(t=>t.id):knockoutIds(groupQualifiers(teams,rounds),rounds.slice(3))):knockoutIds(teams,rounds);}
function cupFixtures(teams,rounds,kind){if(kind!=='club-world')return knockoutFixtures(teams,rounds);const i=rounds.length;if(i>=3)return knockoutFixtures(groupQualifiers(teams,rounds),rounds.slice(3));const pairs=[[[0,1],[2,3]],[[0,2],[1,3]],[[0,3],[1,2]]][i];return Array.from({length:8},(_,g)=>pairs.map(([h,a])=>({home:teams[g*4+h].id,away:teams[g*4+a].id}))).flat();}
const cupDay=(s,c)=>cupDate(s,c.kind,c.rounds.length,countPast(s));
function clock(s){
 if(s.marketDay!==undefined)return {season:season(s),day:s.marketDay,seasonDay:s.marketDay-offset(s),competition:'league'};
 const c=s.world?.current;if(c){const day=cupDate(s,c.kind,c.rounds.length-(c.kind!=='national-super'&&['report','complete'].includes(c.status)?1:0),countPast(s));return {season:season(s),day,seasonDay:day-offset(s),competition:cupCompetition(c)};}if(Number.isSafeInteger(s.followOnFromSeason)&&season(s)>=s.followOnFromSeason&&s.phase==='complete'&&Number.isSafeInteger(s.world?.followOnDay)){const day=s.world.followOnDay;return {season:season(s),day,seasonDay:day-offset(s),competition:'international'};}const day=leagueDay(s,s.phase==='report'||s.phase==='complete'?Math.max(0,s.round-1):s.round);return {season:season(s),day,seasonDay:day-offset(s),competition:'league'};}
function calendar(s){const start=offset(s),c=s.world?.current;const fixtures=s.schedule.map((fs,i)=>{const f=fs.find(x=>x.home===s.clubId||x.away===s.clubId),r=s.results[i]?.find(x=>x.home===s.clubId||x.away===s.clubId);return {id:[season(s),'league',s.tier,i].join(':'),day:leagueDay(s,i),seasonDay:leagueDay(s,i)-start,competition:'league',round:i+1,fixture:f?{...f}:null,result:r?{...r}:null,status:i<s.round?'played':i===s.round&&c?.kind!=='national-super'&&!(nationalBlockActive(s)&&c?.kind==='national')&&!(continentalInterleaveActive(s)&&c)?'current':'scheduled'};});let n=0;for(const h of [...(s.world?.history||[]).filter(x=>x.season===season(s)),...(s.world?.pendingNational?[s.world.pendingNational]:[]),...(s.world?.pendingContinental?[s.world.pendingContinental]:[]),...(c?[c]:[])]){if(h.kind==='national-super'){const row=h.rounds[0]?.[0],ids=(h.teams||h.entrants).map(t=>t.id),participates=ids.includes(s.clubId);if(participates)fixtures.push({id:[season(s),'cup','national-super',1].join(':'),day:start+1,seasonDay:1,competition:'national',kind:'national-super',fixture:{home:ids[0],away:ids[1]},result:row?{...row}:null,status:row?'played':'current'});continue;}for(const [i,rs] of h.rounds.entries()){const f=rs.find(x=>x.home===s.clubId||x.away===s.clubId);const d=cupDate(s,h.kind,i,n-i);n++;fixtures.push({id:[season(s),'cup',h.kind||'world',n].join(':'),day:d,seasonDay:d-start,competition:cupCompetition(h),kind:h.kind||'world',fixture:f?{home:f.home,away:f.away}:null,result:f?{...f}:null,status:'played'});}if(h===c&&['ready','live'].includes(c.status)){const f=cupFixtures(c.teams,c.rounds,c.kind).find(f=>[f.home,f.away].includes(s.clubId));if(f){const d=cupDate(s,h.kind,h.rounds.length,n-h.rounds.length);fixtures.push({id:[season(s),'cup',h.kind||'world',n+1].join(':'),day:d,seasonDay:d-start,competition:cupCompetition(h),kind:h.kind||'world',fixture:f,result:null,status:'current'});}}}if(s.competitionBasic&&(!c||['national','national-super'].includes(c.kind))&&!(s.world?.history||[]).some(h=>h.season===season(s)&&h.kind==='national'))for(let i=n+(c?.kind==='national'&&['ready','live'].includes(c.status)?1:0);i<3;i++){const day=cupDate(s,'national',i);fixtures.push({id:[season(s),'cup','national',i+1].join(':'),day,seasonDay:day-start,competition:'national',kind:'national',fixture:null,result:null,status:'scheduled'});}return fixtures.sort((a,b)=>a.day-b.day);}
// R24.7D.4: explicit competition registration; fictional Basic rules, not federation regulations.
const registrationRules=Object.freeze({league:24,national:22,international:20});
const minimum=Object.freeze({GK:2,DEF:6,MID:6,FWD:4});
const seniorFloor=13;
function seniorCoverage(ps){
 const keepers=ps.filter(p=>p.role==='GK').length;
 return ps.length>=seniorFloor&&keepers>=2&&ps.length-keepers>=10;
}
const own=s=>s.teams.find(t=>t.id===s.clubId).players;
const categories=Object.keys(registrationRules);
const registrationBoundary=s=>!!s.marketTerms&&!s.registrationBasic&&s.phase==='ready'&&s.round===0&&!s.world?.current;
// One round calendar for league registration, deals, reminders and replay.
function transferWindows(s){
 const n=s.schedule.length,mid=Math.floor(n/2),modern=s.globalEconomyVersion===1;
 return [[0,Math.min(mid,modern?6:3)-1],[mid,Math.min(n,mid+(modern?5:3))-1]];
}
function transferWindow(s,round=s.round){
 const i=transferWindows(s).findIndex(([start,end])=>round>=start&&round<=end);
 return i<0?null:i;
}
const registrationWindow=s=>!!s.registrationBasic&&s.phase==='ready'&&!s.world?.current&&transferWindow(s)!==null;
function registrationList(s,comp,preferred=[],fill=true){
 const ps=own(s),byId=new Map(ps.map(p=>[p.id,p])),limit=registrationRules[comp];
 const ids=preferred.filter(id=>byId.has(id));
 const gk=id=>byId.get(id).role==='GK';
 // Keep the selected XI and fill only the gaps needed to field a team.
 for(const [keeper,n] of [[true,2],[false,10]]){
  const matches=id=>gk(id)===keeper;
  for(const p of ps){
   if(ids.filter(matches).length>=n)break;
   if(matches(p.id)&&!ids.includes(p.id))ids.push(p.id);
  }
 }
 for(let i=ids.length-1;ids.length>limit&&i>=0;i--){
  const keeper=gk(ids[i]);
  if(ids.filter(id=>gk(id)===keeper).length>(keeper?2:10))ids.splice(i,1);
 }
 for(const p of ps)if(ids.length<(fill?limit:seniorFloor)&&!ids.includes(p.id))ids.push(p.id);
 return ids;
}
function validRegistration(s,comp,ids){
 if(!Object.hasOwn(registrationRules,comp)||!Array.isArray(ids)||ids.length>registrationRules[comp]||new Set(ids).size!==ids.length)throw Error('registration');
 const ps=own(s).filter(p=>ids.includes(p.id));
 if(ps.length!==ids.length||!seniorCoverage(ps))throw Error('registration');
}
function enableRegistration(s){if(!registrationBoundary(s))throw Error('registrationBoundary');s.registrationBasic={version:1,openingSeason:season(s),season:season(s),lists:Object.fromEntries(categories.map(c=>[c,registrationList(s,c,s.lineup)])),deferred:{},loanReserves:{}};}
function registrationCommand(s,a){if(!registrationWindow(s))throw Error('registrationWindow');validRegistration(s,a.competition,a.ids);s.registrationBasic.lists[a.competition]=a.ids.slice();}
function syncRegistration(before,s){const r=s.registrationBasic;if(!r)return;if(r.season!==season(s)){r.season=season(s);for(const c of categories)r.lists[c]=registrationList(s,c,s.lineup);return;}const former=new Set(before?own(before).map(p=>p.id):[]),arrivals=own(s).filter(p=>!former.has(p.id)).map(p=>p.id);if(!before?.registrationBasic||!arrivals.length&&own(s).length===former.size&&own(s).every(p=>former.has(p.id)))return;for(const c of categories){const ids=registrationList(s,c,[...r.lists[c].filter(id=>own(s).some(p=>p.id===id)),...arrivals].slice(0,registrationRules[c]),false);for(const id of arrivals)if(!ids.includes(id)&&ids.length<registrationRules[c])ids.push(id);validRegistration(s,c,ids);r.lists[c]=ids;}}
function registered(s,id,comp=clock(s).competition){return !s.registrationBasic||!own(s).some(p=>p.id===id)||s.registrationBasic.lists[comp].includes(id);}
function matchStatus(s,id,day=clock(s).day,comp=clock(s).competition){const a=status(s,id,day,comp);if(!s.registrationBasic)return a;const entry=registered(s,id,comp);return {...a,registered:entry,eligible:a.eligible&&entry,deferred:!!s.registrationBasic.deferred[id]?.[comp]};}
function matchRoster(s,t,comp){return s.registrationBasic&&t.id===s.clubId?{...t,players:t.players.filter(p=>registered(s,p.id,comp))}:t;}
function registrationView(s){return s.registrationBasic?{version:1,season:season(s),canEdit:registrationWindow(s),limits:{...registrationRules},lists:JSON.parse(JSON.stringify(s.registrationBasic.lists)),deferred:JSON.parse(JSON.stringify(s.registrationBasic.deferred))}:null;}
function status(s,id,day=clock(s).day,competition=clock(s).competition){const a=s.basic?.availability[id];const injuryDays=Math.max(0,(a?.until||0)-day),suspended=!!a?.[competition];return {injuryDays,suspended,eligible:!injuryDays&&!suspended};}
function restriction(s,team,day,competition){if(!s.basic)return null;const absentRoles=s.registrationBasic&&team.id===s.clubId?[...new Set(own(s).filter(p=>!team.players.some(q=>q.id===p.id)&&s.basic.availability[p.id]&&(s.basic.availability[p.id].until>day||categories.some(c=>s.basic.availability[p.id][c]))).map(p=>p.role))]:[];return {...(absentRoles.length?{absentRoles}:{}),blocked:team.players.filter(p=>!status(s,p.id,day,competition).eligible).map(p=>p.id),restricted:team.players.filter(p=>{const a=s.basic.availability[p.id];return a&&(a.until>day||a.league||a.international||a.national);}).map(p=>p.id)};}
function eligible(s,players,day,competition){return s.basic?players.filter(p=>matchStatus(s,p.id,day,competition).eligible):players;}
function enable(s){if(s.basic||!['ready','complete'].includes(s.phase)||s.world?.current&&s.world.current.status!=='complete')throw Error('basicBoundary');s.basic={version:VERSION,availability:{}};}
// Medical contracts are opt-in, effective only for new injuries during their term.
const medicalContract=e=>e?.kind==='staff-contract'&&typeof e.id==='string'&&e.id.startsWith('physio:');
const medicalEdition=s=>!!s.clubBasic?.events.some(medicalContract);
const medicalSpecialist=(s,day=clock(s).day)=>s.clubBasic?.events.findLast(e=>medicalContract(e)&&e.day<=day&&day<=e.endDay);
// Shared by settlement and Campus. Existing availability deadlines stay unchanged.
const medicalPolicy=s=>s.globalEconomyVersion===1&&s.basicEdition===1&&s.unifiedMatchVersion===1&&!!s.clubAdvanced&&s.finance?.economyStartDay!==undefined;
function medicalReduction(s,days){
 const {medical,physio}=s.clubBasic.levels;
 const centre=medical===5&&medicalPolicy(s)?Math.max(4,Math.floor(days/3)):medical-1;
 return centre+2*physio;
}
function injuryDuration(s,club,days,day=clock(s).day){
 const base=days-(club===s.clubId&&s.clubBasic?medicalReduction(s,days):0);
 const specialist=club===s.clubId&&s.clubBasic?.levels.physio?medicalSpecialist(s,day):null;
 return specialist&&base>1?Math.max(1,base-specialist.skill):base;
}
function settle(s,m,day,competition){if(!m.basic)return;const a=s.basic.availability;for(const side of ['home','away']){const t=m[side];for(const p of (s.basicEdition&&t.id===s.clubId?own(s):t.players)){if(a[p.id]?.[competition])a[p.id][competition]=0;}for(const e of m.events.filter(e=>e.side===side&&(e.type==='injury'||e.type==='card'&&e.card==='red'))){const v=a[e.player]??={until:0,league:0,international:0};if(e.type==='injury')v.until=Math.max(v.until,day+injuryDuration(s,t.id,e.days,day));else v[competition]=1;}}prune(s,day);}
function prune(s,day=clock(s).day){if(!s.basic)return;for(const [id,a] of Object.entries(s.basic.availability)){if(a.until<=day)a.until=0;if(!a.until&&!a.league&&!a.international&&!a.national)delete s.basic.availability[id];}}
// When returning loans causes two restrictions on one role, retain the excess suspension
// in a deterministic service queue. It becomes active when that role has room.
// A deferred ban is NOT yet in force; never defer an injury to make a player fit.
// A ban is one actual match of its competition. For the unified edition a queued
// ban in another competition never blocks service of the next competition.
function competitionDeferred(s,day,comp){const a=s.basic.availability,q=s.registrationBasic.deferred,known=new Set();prune(s,day);for(const t of [...s.teams,...(s.journey?.inactive||[])]){if(!t.players)continue;for(const p of t.players)known.add(p.id);for(const role of Object.keys(minimum)){const ps=t.players.filter(p=>p.role===role).sort((x,y)=>x.id.localeCompare(y.id));const injured=ps.filter(p=>a[p.id]?.until>day);if(injured.length>1)throw Error('registrationInjuryConflict');const prior=ps.find(p=>a[p.id]?.[comp]);for(const p of ps){const v=a[p.id];if(!v)continue;for(const c of categories)if(v[c]){const pending=q[p.id]??={league:0,national:0,international:0};pending[c]++;v[c]=0;}if(!v.until)delete a[p.id];}const chosen=injured[0]||((prior&&q[prior.id]?.[comp])?prior:ps.find(p=>q[p.id]?.[comp]));if(chosen&&q[chosen.id]?.[comp]){const v=a[chosen.id]??={until:0,league:0,national:0,international:0};v[comp]=1;q[chosen.id][comp]--;if(!categories.some(c=>q[chosen.id][c]))delete q[chosen.id];}}}for(const id of Object.keys(q))if(!known.has(id))delete q[id];}
function serviceDeferred(s,day=clock(s).day,comp=clock(s).competition){const r=s.registrationBasic;if(!r)return;if(s.basicEdition){competitionDeferred(s,day,comp);return;}const a=s.basic.availability,q=r.deferred;const known=new Set();for(const t of [...s.teams,...(s.journey?.inactive||[])]){if(!t.players)continue;for(const p of t.players)known.add(p.id);for(const role of Object.keys(minimum)){const ps=t.players.filter(p=>p.role===role).sort((x,y)=>x.id.localeCompare(y.id));const active=ps.filter(p=>a[p.id]&&(a[p.id].until>day||categories.some(c=>a[p.id][c])));if(active.length>1){const injured=active.filter(p=>a[p.id].until>day);if(injured.length>1)throw Error('registrationInjuryConflict');const keep=injured[0]||active[0];for(const p of active.filter(p=>p!==keep)){const v=a[p.id],pending=q[p.id]??={league:0,national:0,international:0};for(const c of categories)if(v[c])pending[c]++;delete a[p.id];}}if(!ps.some(p=>a[p.id]&&(a[p.id].until>day||categories.some(c=>a[p.id][c])))){const p=ps.find(p=>categories.some(c=>q[p.id]?.[c]));if(p){const v=a[p.id]={until:0,league:0,international:0,national:0};for(const c of categories)if(q[p.id][c]){v[c]=1;q[p.id][c]--;}if(!categories.some(c=>q[p.id][c]))delete q[p.id];}}}}for(const id of Object.keys(q))if(!known.has(id))delete q[id];}
function newSeason(s){if(!s.basic)return;if(s.marketBasic&&!s.marketTerms){s.basic.availability={};return;} /* Basic market season editions reset eligibility after returning loans. */ const known=new Set([...s.teams,...(s.journey?.inactive||[])].flatMap(t=>(t.players||[]).map(p=>p.id)));for(const id of Object.keys(s.basic.availability))if(!known.has(id))delete s.basic.availability[id];const day=offset(s)+1;prune(s,day);serviceDeferred(s,day);}
function validate(s){if(s.registrationBasic!==undefined){const r=s.registrationBasic;if(!s.marketTerms||!r||r.version!==1||!Number.isSafeInteger(r.openingSeason)||r.openingSeason<1||r.openingSeason>season(s)||r.season!==season(s)||!r.lists||Object.keys(r.lists).length!==3||!r.deferred||Object.getPrototypeOf(r.deferred)!==Object.prototype||!r.loanReserves||Object.getPrototypeOf(r.loanReserves)!==Object.prototype)throw Error('registration');for(const c of categories)validRegistration(s,c,r.lists[c]);const known=new Set([...s.teams,...(s.journey?.inactive||[])].flatMap(t=>(t.players||[]).map(p=>p.id)));for(const [id,v] of Object.entries(r.deferred)){if(!known.has(id)||!v||Object.keys(v).length!==3||categories.some(c=>!Number.isSafeInteger(v[c])||v[c]<0||v[c]>1000)||!categories.some(c=>v[c]))throw Error('registration');}}if(s.basic===undefined)return;const b=s.basic;if(!b||b.version!==VERSION||!b.availability||Object.getPrototypeOf(b.availability)!==Object.prototype||Object.keys(b.availability).length>20000)throw Error('state');const max=clock(s).day+28;for(const [id,a] of Object.entries(b.availability)){if(!id.includes(':')||id.length>256||!a||!Number.isSafeInteger(a.until)||a.until<0||a.until>max||![0,1].includes(a.league)||![0,1].includes(a.international)||a.national!==undefined&&(!s.competitionBasic||![0,1].includes(a.national)))throw Error('state');}for(const t of [...s.teams,...(s.journey?.inactive||[]),...(s.world?.current?.teams||[])]){if(!t.players)continue;const roles=new Set();for(const p of t.players){const a=b.availability[p.id];if(a&&(a.until>clock(s).day||a.league||a.international||a.national)){if(roles.has(p.role))throw Error('state');roles.add(p.role);}}}}
return Object.freeze({seniorFloor,seniorCoverage,VERSION,SEASON_DAYS,STEP,transferWindows,transferWindow,continentalInterleaveActive,nationalInterleaveActive,nationalInterleaveCuts,nationalInterleaveLeagueDay,nationalBlockActive,nationalBlockCut,nationalBlockLeagueDay,leagueDate,INTERLEAVED_VERSION,INTERLEAVED_LEAGUE_CAPACITY,INTERLEAVED_MIN_GAP,interleavedSeasonPlan,nextInterleavedRound,globalCalendar,worldEdition,seededCalendar,leagueLastDay,cupOffset,cupDate,groupTables,cupRounds,cupIds,cupFixtures,knockoutRounds,knockoutIds,knockoutFixtures,cupStep,cupSlot,cupCompetition,leagueStep,leagueOffset,leagueDay,cupDay,clock,calendar,status,restriction,eligible,enable,medicalContract,medicalEdition,medicalSpecialist,medicalPolicy,medicalReduction,injuryDuration,settle,prune,newSeason,validate,registrationBoundary,registrationWindow,enableRegistration,registrationCommand,syncRegistration,registered,matchStatus,matchRoster,registrationView,serviceDeferred});
});
