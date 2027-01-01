import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import C from '../js/r23-career.js';
import Catalog from '../js/r23-catalog.js';
import H from '../js/r24-club.js';
const ui=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
const start=ui.indexOf('function fr01ClubDetails('),end=ui.indexOf(' function ax11ClubProfile(',start);
assert.ok(start>=0&&end>start);
const render=new Function('tr','esc','euro','notice','tierText','root',ui.slice(start,end)+';return fr01ClubDetails;')((ro,en)=>en,String,n=>'EUR '+n,s=>'<p>'+s+'</p>',String,{MFWClub:H});
test('FR01: single Explorer path preserves current club economics and history without save writes',()=>{
 const s=C.createCurrent({country:'ROU',manager:'QA',name:'FR01 QA',seed:42,color:'#15803d'}),raw=C.pack(s);
 const c=Catalog.countries.find(x=>x.code==='AND'),id=c.divisions[0].clubs[0].id,club=C.clubView(s,'AND',id);
 assert.equal(club.source,'projectedRoster');assert.equal(club.economy.source,'projectedBaseline');
 const foreign=render(s,club);assert.match(foreign,/data-fr01-economy="projectedBaseline"/);assert.match(foreign,/estimate, no persistent balance/);assert.doesNotMatch(foreign,/<dt>Balance<\/dt>/);
 const own=render(s,C.clubView(s,s.country,s.clubId));assert.match(own,/data-fr01-economy="userLedger"/);
 const fixture={economy:{source:'domesticAccount',balance:123,wageArrears:4,operationsArrears:5,net:6,upkeep:7,academyLevel:3,academyPolicy:2},tier:1,history:[{season:2,tier:2,rank:1,points:45}]};
 const before=JSON.stringify(fixture),detail=render(s,fixture);assert.match(detail,/data-mfw114-policy/);assert.match(detail,/data-r258-history/);assert.match(detail,/Promoted/);assert.match(detail,/EUR 9/);
 assert.equal(JSON.stringify(fixture),before);assert.equal(render(s,{}),'');assert.equal(C.pack(s),raw);
});
test('FR01: removed redundant selector; preserve exact-edition and current-only profile boundary',()=>{
 assert.doesNotMatch(ui,/data-r245-club|\bexploreClub\b/);assert.match(ui,/data-ax11-explore-club/);assert.match(ui,/if\(x.year===x.now&&!x.youth&&association\)/);assert.match(ui,/details=fr01ClubDetails\(s,profile\)/);
 assert.match(ui,/tr\('Goluri marcate \/ primite','Goals for \/ against'\)/);
 assert.match(ui,/<th>\$\{tr\('M','P'\)\}<\/th>/);
});
