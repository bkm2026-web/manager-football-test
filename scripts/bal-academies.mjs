// BAL-17. Sample the same U20 matchday in paired delegated careers.
import {mkdirSync,writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {C,newCareer,nextAction,parallel} from './bal-lib.mjs';
import {annualEngine} from './bal-annual.mjs';

function simulate({folder,country,invest,seed,seasons,calibrated}){
  const key=country+'-'+invest,rows=[],play=annualEngine();
  // Keep BAL-17 reproducible after changing the default rules for new careers.
  let s=newCareer(seed,country,true,true,true,true,calibrated);
  assert.equal(!!s.academyPathVersion,calibrated);
  if(invest)s=C.commandCurrent(s,{type:'club-invest',target:'academy'});
  for(const task of ['lineup','training','contracts','transfers','academy'])
    s=C.commandCurrent(s,{type:'management-delegate',task,...(task==='contracts'?{mode:'auto'}:{enabled:true})});
  for(let season=1;season<=seasons;season++){
    let steps=0;
    while(C.seasonNumber(s)===season){
      if(++steps>6000)throw Error(key+' blocked');
      if(invest&&s.clubBasic.levels.academy<1+2*invest){
        const club=C.clubBasic(s),work=club.advanced.projects.find(p=>p.target==='academy'&&p.ready);
        if(work&&club.canManage)s=play(s,{type:'club-complete',project:work.id});
        else if(invest===2&&s.clubBasic.levels.academy===3&&season>=2&&club.canManage){
          const option=club.investments.find(x=>x.target==='academy');
          if(!option.busy&&option.affordable&&C.finance(s).available>=option.cost)
            s=play(s,{type:'club-invest',target:'academy'});
        }
      }
      if(s.round===30&&rows.length<season){
        C.validate(s);
        if(invest<2)assert.equal(s.clubBasic.levels.academy,invest?3:1);
        else assert.ok([3,5].includes(s.clubBasic.levels.academy));
        assert.equal(s.academyEvolution.results.length,30);
        const {academy,academyEvolution,clubBasic,worldEvolution}=s;
        const teams=[...s.teams,...s.journey.inactive].map(({id,name,players})=>
          ({id,name,players:players.filter(p=>p.age<20)}));
        const {ai,graduates}=academyEvolution;
        rows.push({country,season,seed,invest,teams,academy,...(calibrated?{tier:s.tier,recruitment:C.academyRecruitment(s)}:{}),academyEvolution:{ai,graduates},
          levels:worldEvolution.aiAcademies,level:clubBasic.levels.academy,
          works:clubBasic.events.filter(e=>e.kind==='project'&&e.target==='academy').reduce((n,e)=>n+e.cost,0)});
        if(season===seasons&&invest&&['ROU','GIB'].includes(country))
          writeFileSync(join(folder,key+'.json.gz'),gzipSync(C.pack(s.phase==='report'?C.commandCurrent(s,{type:'next'}):s)));
      }
      s=play(s,nextAction(s));
    }
    C.validate(s);
    assert.equal(rows.length,season);
  }
  writeFileSync(join(folder,key+'.u20.gz'),gzipSync(JSON.stringify(rows)));
  console.log(key,rows.length,'seasons',rows.at(-1).level);
  return rows.length;
}
if(process.argv[2]==='--worker')process.send(simulate(JSON.parse(process.argv[3])));
else{
  const [folder,profile='original']=process.argv.slice(2);
  assert.ok(folder&&['original','calibrated','long'].includes(profile));
  const calibrated=profile!=='original',long=profile==='long';
  mkdirSync(folder,{recursive:true});
  const countries=long?['ROU','GIB','SMR','AND']:['ROU','GIB','ENG','CAN','SMR','BRA','AND','PNG'];
  const jobs=countries.flatMap(country=>
    (long?[2]:[0,1]).map(invest=>({country,invest,folder,seed:7,seasons:long?16:8,calibrated})));
  const done=await parallel(fileURLToPath(import.meta.url),jobs,4);
  console.log('BAL-17',done.length,'careers',done.reduce((a,b)=>a+b,0),'seasons');
}
