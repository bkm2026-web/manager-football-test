import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const ctx=vm.createContext({});
vm.runInContext(read('js/launch-hq.js'),ctx);
vm.runInContext(read('js/mf-i18n.js'),ctx);
const {quickDraft,firstMatch}=ctx.MFLaunchHQ;
test('Quick setup is an explicit draft-only choice, preserves slot and user data',()=>{
 const d={slot:4,step:0,path:'rescue',difficulty:'expert',kind:'existing',division:1,club:'FC Test',country:'Canada',name:'FC Test Name',manager:'Ana',owner:'business',delegation:'manual'};
 assert.equal(quickDraft(d),true);
 assert.deepEqual(d,{slot:4,step:2,path:'normal',difficulty:'accesibil',kind:'existing',division:2,club:'',country:'Canada',name:'FC Test Name',manager:'Ana',owner:'business',delegation:'manual'});
 const before=JSON.stringify(d);assert.equal(quickDraft(d),false);assert.equal(JSON.stringify(d),before);assert.equal(quickDraft(null),false);
});
test('Quick setup retains existing draft fields when switching only difficulty',()=>{
 const d={step:0,path:'normal',difficulty:'expert',kind:'found',country:'România',division:4,name:'FC Test'};
 assert.equal(quickDraft(d),true);assert.equal(d.kind,'found');assert.equal(d.division,4);assert.equal(d.country,'România');assert.equal(d.name,'FC Test');assert.equal(d.step,2);
});
test('First-match guidance is restricted to the initial pre-match state',()=>{
 const s={season:1,stepN:0,club:{},last:{mine:null}};const before=JSON.stringify(s);assert.equal(firstMatch(s),true);assert.equal(JSON.stringify(s),before);
 for(const v of [{season:2},{stepN:1},{live:{}},{seasonOver:true},{fired:true},{last:{mine:{}}}])assert.equal(firstMatch({...s,...v}),false);
 assert.equal(firstMatch(null),false);
});
test('New R18 presentation text is translated reversibly',()=>{
 const pairs=[['Carierele tale','Your careers'],['Continuă o carieră sau începe una nouă.','Continue a career or start a new one.'],['Profil, salvări și ajutor','Profile, saves and help'],['Magazin și ediții','Store and editions'],['Catalog informativ. Activările noi și plățile sunt suspendate.','Informational catalog. New activations and payments are suspended.'],['Configurare rapidă','Quick setup'],['Folosește configurarea rapidă','Use quick setup'],['Pregătește primul meci','Prepare for your first match'],['Ghid opțional','Optional guide'],['Verifică titularii și sponsorul, apoi joacă sau simulează. Nu trebuie să termini tutorialul.','Check your starting XI and sponsor, then play or simulate. You do not need to finish the tutorial.']];
 for(const [ro,en] of pairs){assert.equal(ctx.MFI18n.translate(ro,'en'),en);assert.equal(ctx.MFI18n.translate(ro,'ro'),ro);}
});
