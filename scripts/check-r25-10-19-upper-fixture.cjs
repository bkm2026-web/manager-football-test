// Build a QA-only upper-tier opening state using the career's real initialization.
// Swap one catalog club into the lowest division and replace it by the manager club.
// This preserves the production membership counts, national IDs and all validators.
// It is not a new game option and does not simulate a promotion that never happened.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
function opening(root,country,seed){
 const filename=path.join(root,'js/r23-career.js'),C=require(filename),cat=require(path.join(root,'js/r23-catalog.js')),c=cat.countries.find(x=>x.code===country),args={country,seed,manager:'QA',name:'Upper Tier QA',color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1,advancedDefaults:true};
 if(c.divisions.length===1)return C.create(args);
 let code=fs.readFileSync(filename,'utf8');const patch=(a,b)=>{assert.equal(code.split(a).length,2,a);code=code.replace(a,b);};
 patch('const d=c.divisions.at(-1);','const d=c.divisions[0];');
 patch('const teams=[...d.clubs,{id:USER,name,rating:Math.min(...d.clubs.map(t=>t.rating))}];','const teams=[...d.clubs.slice(1),{id:USER,name,rating:d.clubs[0].rating}];');
 patch('d.tier===s.tier?s.teams.map(t=>t.id):d.clubs.map(t=>t.id)','d.tier===s.tier?s.teams.map(t=>t.id):d.tier===countryFor(s).divisions.at(-1).tier?[...d.clubs.map(t=>t.id),countryFor(s).divisions[0].clubs[0].id]:d.clubs.map(t=>t.id)');
 patch('inactive:c.divisions.filter(d=>d.tier!==s.tier).flatMap(d=>d.clubs.map(t=>({...t})))','inactive:[...c.divisions.filter(d=>d.tier!==s.tier).flatMap(d=>d.clubs.map(t=>({...t}))),{...c.divisions[0].clubs[0]}]');
 const temp=new Module(filename,module);temp.filename=filename;temp.paths=Module._nodeModulePaths(path.dirname(filename));temp._compile(code,filename);const s=temp.exports.create(args);
 // The unmodified production reader must accept the state exactly.
 assert.equal(s.tier,1);assert.equal(s.journey.season,1);assert.equal(s.round,0);assert.equal(C.pack(C.unpack(C.pack(s))),C.pack(s));return s;
}
module.exports={opening};
if(require.main===module){const root=path.resolve(process.argv[2]||'.');for(const code of ['AND','ROU','ENG','GER','GIB']){const s=opening(root,code,19004);console.log(code,s.tier,s.teams.length,s.finance.balance,s.journey.divisions.map(d=>d.ids.length));}}
