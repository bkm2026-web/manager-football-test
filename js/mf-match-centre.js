/* Preview 7: read-only broadcast summary. No match or save mutation. */
(function(root){
 'use strict';
 const pair=v=>Array.isArray(v)&&v.length===2&&v.every(n=>Number.isFinite(n)&&n>=0)?v.slice():null;
 const keys=['poss','shots','on','corners','xg'];
 function snapshot({fixture,live,parts=[],stats,frames=[]}){
  if(!fixture)return null;
  const score=pair(live?live.score:[fixture.gh,fixture.ga]);
  if(!score)return null;
  const minute=live?(Number.isFinite(live.minute23)?live.minute23:parts.reduce((n,p)=>n+(p.minutes||0),0)):90;
  const metrics=Object.fromEntries(keys.map(k=>[k,pair(stats?.[k])]));
  // Engine statistics are user/opponent; scoreboard is home/away.
  if(fixture.h!==0)for(const k of keys)if(metrics[k])metrics[k].reverse();
  const windows=[];const validFrames=frames.filter(f=>Number.isInteger(f.min)&&f.min>=1&&f.min<=minute);
  for(let start=1;start<=minute;start+=15){const end=Math.min(start+14,minute),fs=validFrames.filter(f=>f.min>=start&&f.min<=end);
   if(new Set(fs.map(f=>f.min)).size!==end-start+1||fs.length!==end-start+1||fs.some(f=>!Array.isArray(f.shots)||f.shots.some(s=>![0,1].includes(s.side)||!Number.isFinite(s.xg)||s.xg<0)))continue;
   const xg=[0,0];for(const f of fs)for(const s of f.shots)xg[s.side]+=s.xg;
   if(fixture.h!==0)xg.reverse();windows.push({start,end,xg});
  }
  return {home:fixture.h,away:fixture.a,score,minute,live:!!live,metrics,windows};
 }
 root.MFMatchCentre=Object.freeze({snapshot});
 if(typeof render!=='function')return;
 let preference='pitch';try{if(root.localStorage.getItem('mf.match.view.v1')==='centre')preference='centre';}catch(_){}
 const tr=(ro,en)=>root.MFI18n?.getLanguage()==='en'?en:ro;
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=String(text);return n;};
 function split(a,b){const bar=el('div','mf-mc-split');const total=a+b;if(total>0){const left=el('i'),right=el('i');left.style.flexGrow=String(a);right.style.flexGrow=String(b);bar.append(left,right);}else bar.classList.add('mf-mc-empty');bar.setAttribute('aria-hidden','true');return bar;}
 function decorate(){const view=document.getElementById('view');if(!view||!state||tab!=='meci'||current173('meci')!=='raport')return;
  const stage=view.querySelector('.match294stage');if(!stage)return;view.querySelector('.mf-match-centre')?.remove();
  const live=state.live,m=live?nextFixture():state.last?.mine,parts=live?.parts||m?.parts||[];if(!m)return;
  const stats=live?(parts.length?sumSegments(parts):null):m.stats;
  const s=snapshot({fixture:m,live,parts,stats,frames:framesOf(parts)});if(!s)return;
  const section=el('section','panel mf-match-centre');section.dataset.mfLanguage='';
  section.append(el('div','eyebrow','MF SPORT / MATCH CENTRE 2.0'));
  const head=el('div','mf-mc-score');head.append(el('strong','',teamName(s.home)),el('b','mf-mc-result',s.score.join(' : ')),el('strong','',teamName(s.away)));section.append(head,el('p','mf-mc-clock',s.live?(s.minute===0?tr('Înainte de meci','Pre-match'):tr('Minutul','Minute')+' '+s.minute+'′'):tr('Rezultat înregistrat','Recorded result')));
  const grid=el('div','mf-mc-metrics');for(const [k,label] of [['poss',tr('Posesie','Possession')],['shots',tr('Șuturi','Shots')],['on',tr('Pe poartă','On target')],['corners',tr('Cornere','Corners')],['xg','xG']]){const p=s.metrics[k];if(!p)continue;const fmt=n=>k==='xg'?n.toFixed(2):k==='poss'?n+'%':String(n);const row=el('div','mf-mc-metric'),line=el('div','mf-mc-line');line.append(el('b','',fmt(p[0])),el('span','',label),el('b','',fmt(p[1])));row.append(line,split(...p));grid.append(row);}section.append(grid);
  if(!grid.children.length)section.append(el('p','note',tr('Statisticile nu sunt încă disponibile.','Statistics are not available yet.')));
  if(s.windows.length){const details=el('details','mf-mc-windows');details.append(el('summary','',tr('Dinamica ocaziilor · xG pe 15 minute','Chance momentum · xG per 15 minutes')));for(const w of s.windows){const line=el('div','mf-mc-line');line.append(el('b','',w.xg[0].toFixed(2)),el('span','',`${w.start}–${w.end}′`),el('b','',w.xg[1].toFixed(2)));details.append(line,split(...w.xg));}details.append(el('p','note',tr('Doar intervalele cu jurnal complet; xG nu reprezintă posesia.','Complete recorded intervals only; xG is not possession.')));section.append(details);}
  section.append(el('p','note',tr('Gazde – oaspeți. Date din simulare; terenul 2D și comenzile existente rămân neschimbate.','Home – away. Simulation data; existing 2D pitch and controls are unchanged.')));
  view.querySelector('.mf-match-view-picker')?.remove();
  const picker=el('div','mf-match-view-picker');
  for(const [id,label] of [['pitch',tr('Teren 2D','2D pitch')],['centre','Match Centre 2.0']]){const b=el('button','btn ghost small',label);b.type='button';b.setAttribute('aria-pressed',String(preference===id));b.addEventListener('click',()=>{preference=id;try{root.localStorage.setItem('mf.match.view.v1',id);}catch(_){}render();});picker.append(b);}
  stage.before(picker);stage.classList.toggle('mf-centre-only',preference==='centre');
  if(preference==='centre'){stage.before(section);}else stage.after(section);

 }
 const previous=render;render=function(...args){const result=previous.apply(this,args);try{decorate();}catch(e){console.warn('MF Match Centre:',e);}return result;};
})(window);
