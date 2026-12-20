import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
const fresh=(seed=42)=>C.createCurrent({country:'ROU',manager:'Ana',name:'Club Test',color:'#208060',seed,globalCapitalVersion:1,globalEconomyVersion:1,inauguralWorldVersion:1,nationalBlockVersion:5});
import M from '../js/r23-match.js';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const ui=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../css/mfw-cx-live.css',import.meta.url),'utf8');
function renderers(language='ro'){
 const lines=ui.split('\n');
 const helpers=['tr','esc','role'].map(k=>lines.find(l=>l.startsWith('const '+k+'='))).join('\n');
 const part=(from,to)=>ui.slice(ui.indexOf('function '+from+'('),ui.indexOf('function '+to+'('));
 return runInNewContext([helpers,part('shortPlayerName','availabilityLabel'),part('pitchFit','xiCandidate'),'({nativePitch,pitchFit,pitchLabel})'].join('\n'),{M,C,lang:()=>language});
}
test('Natural position and 15 percent visual threshold including exact boundary',()=>{
 const {pitchFit}=renderers();
 const p={role:'DEF',defend:60,pace:60,save:57};
 assert.equal(pitchFit(p,'DEF').fit,'natural');
 assert.equal(pitchFit(p,'GK').rating,51);
 assert.equal(pitchFit(p,'GK').fit,'adapted');
 assert.equal(pitchFit({...p,save:56},'GK').fit,'poor');
 assert.equal(pitchFit({...p,save:82},'GK').fit,'adapted');
});
test('Every slot uses the engine rating and rounded energy in all formations',()=>{
 const s=fresh(),ps=C.user(s).players,{nativePitch}=renderers();
 const before=C.pack(s);
 for(const formation of Object.keys(M.formations)){
  const tactics={...s.tactics,formation},lineup=M.recommend(ps,tactics);
  const html=nativePitch({tactics,lineup},ps);
  assert.equal((html.match(/<button /g)||[]).length,11);
  for(const [i,r] of M.shapeRoles(formation).entries()){
   const p=ps.find(x=>x.id===lineup[i]);
   const marker=html.split('data-r24120-xi="'+i+'"')[1].split('</button>')[0];
   assert.ok(marker.includes('data-r254-position="'+r+'"'));
   assert.ok(marker.includes('</span>'+M.positionQuality(p,r)+'</span><small>'+Math.round(p.energy)+'%</small>'));
  }
 }
 assert.equal(C.pack(s),before);
});
test('Keeper swap and return restore markers, titles and RO/EN labels',()=>{
 const s=fresh(),ps=C.user(s).players,xi=s.lineup.slice();
 [xi[0],xi[10]]=[xi[10],xi[0]];
 const swapped=C.commandCurrent(s,{type:'lineup',xi});
 for(const lang of ['ro','en']){
  const {nativePitch}=renderers(lang);
  const html=nativePitch(swapped,ps);
  const keeper=html.split('data-r24120-xi="0"')[1].split('</button>')[0];
  assert.ok(keeper.includes('data-mfw-fit="poor"'));
  assert.ok(keeper.includes(lang==='ro'?'OVR natural':'Natural OVR'));
  assert.ok(keeper.includes('aria-label=')&&keeper.includes('title=')&&keeper.includes('>!</span>'));
  const restored=C.commandCurrent(swapped,{type:'lineup',xi:s.lineup});
  assert.equal(nativePitch(restored,ps),nativePitch(s,ps));
 }
});
test('Compact landscape exposes energy, keeps fit independent from role and removes obsolete keeper hint',()=>{
 assert.match(css,/\[data-mfw-fit\] \.r24130-pitch-metrics>small\{display:inline!important/);
 for(const fit of ['natural','adapted','poor'])assert.ok(css.includes('[data-mfw-fit="'+fit+'"]{--pitch-fit:'));
 assert.doesNotMatch(ui,/Keepers remain in goal only|Portarii rămân exclusiv/);
});
