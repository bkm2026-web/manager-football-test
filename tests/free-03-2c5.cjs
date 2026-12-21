const fs=require('node:fs'),assert=require('node:assert/strict');
const ui=fs.readFileSync(__dirname+'/../js/r23-manager-ui.js','utf8');
const range=(start,end)=>ui.slice(ui.indexOf(start),ui.indexOf(end,ui.indexOf(start)));
const tr=(a,b)=>a,esc=x=>x;
const C={USER:'user',userSide:()=> 'away',playerDisplayName:esc,table:s=>s.results.at(-1)||[{id:'user',pts:0,p:0}]};
const {finalStanding,finalScene,flowRoundChoices}=Function('C','tr','esc',`
 const cupActive=s=>s.world?.current,crest=()=>'',matchVenue=()=> 'Arena',replayIcon=()=>'';
 ${range('function shortPlayerName','function availabilityLabel')}
 ${range('function finalStanding','// FREE-03.2C4.')}
 ${range('function flowRoundChoices','function careerFlowMarkup')}
 return {finalStanding,finalScene,flowRoundChoices}`)(C,tr,esc);
const user=(pts,p)=>({id:'user',pts,p}),other={id:'other'};
const first=[other,user(0,1)],second=[user(3,2),other];
assert.match(finalStanding({results:[first,second]}),/Victorie · \+3.*Loc 2 → 1 · 3 pct/);
assert.match(finalStanding({results:[first]}),/Înfrângere · \+0.*Loc 2 · 0 pct/);
assert.match(finalStanding({results:[second,[other,user(4,3)]]}),/Egal · \+1.*Loc 1 → 2/);
assert.equal(finalStanding({world:{current:{}},results:[first]}),'');
assert.equal(finalStanding({results:[first,first]}),'');
const players=[{id:'p',name:'Alex Marin',goals:2},{id:'q',name:'Bob Ene',saves:4},{id:'r',name:'Alin Stan',shots:1}];
const scene=finalScene({}, {home:{id:'other',name:'A'},away:{id:'user',name:'B',players}},[0,2],'FINAL',players);
assert.match(scene,/0 – 2.*\n.*A\. Marin.*Goluri · 2.*B\. Ene.*Parade · 4.*data-final-replay/);
assert.doesNotMatch(scene,/Stan/);
const rounds=flowRoundChoices();
assert.deepEqual([...rounds.matchAll(/value="(\d+)"/g)].map(m=>m[1]),['3','5','10']);
assert.match(rounds,/value="5" checked/);
assert.doesNotMatch(rounds,/<select/);
assert.ok(ui.includes('[data-mfw-flow-count-select]:checked'));
const element=()=>({children:[],dataset:{},attrs:{},classList:{add(){},contains(){return false}},
 setAttribute(k,v){this.attrs[k]=v},getAttribute(k){return this.attrs[k]},append(...nodes){this.children.push(...nodes)},
 addEventListener(k,f){this[k]=f},after(b){this.trigger=b},replaceChildren(){this.children=[]},querySelector(){return null},
 remove(){},focus(){},showModal(){this.open=true},close(){this.open=false},closest(){return null}});
const document={createElement:element};
const makeCompact=Function('document','tr','panel',range('function compactSelectors','function reopenCompact')+'return compactSelectors');
for(const options of [['Slow','Balanced','Quick'],['Low','Medium','High'],['Balanced','Support','Attack','Defend'],['4-3-3','4-4-2','4-5-1','3-5-2','5-3-2']]){
 const select=element(),panel=element();
 select.closest=()=>({firstChild:{textContent:'Role'}});select.options=options.map(value=>({...element(),textContent:value,value}));
 select.selectedOptions=[select.options[0]];panel.querySelectorAll=()=>[select];
 const events=[];
 select.isConnected=true;
 select.dispatchEvent=e=>{events.push(e.type);select.selectedOptions=select.options.filter(o=>o.value===select.value);if(e.type==='change')select.change()};
 makeCompact(document,tr,panel)(panel);assert.equal(select.hidden,true);
 select.trigger.click();
 const dialog=panel.children[0];
 assert.match(dialog.className,/mfw-live-options/);
 const choices=dialog.children[1].children;
 assert.equal(choices.length,options.length);
 choices.at(-1).click();
 assert.deepEqual(events,['input','change']);
 assert.equal(select.trigger.children[0].textContent,options.at(-1));
 select.selectedOptions=[select.options.at(-1)];select._mfwSyncPicker();
 assert.equal(select.trigger.children[0].textContent,options.at(-1));
 select.selectedOptions=[select.options[0]];select._mfwSyncPicker();
 assert.equal(select.trigger.children[0].textContent,options[0]);
}
console.log('OK: league impact, cup isolation, away contributions, 3/5/10 and picker refresh');
