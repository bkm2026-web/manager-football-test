"""Reproduce the four pilot variants and the locked B independent validation.
Usage: python3 scripts/check-r25-10-18-pilots.py PREVIOUS_ZIP OUT [WORKERS]
Only temporary JS copies are modified. The engine is not overwritten.
"""
import concurrent.futures, difflib, hashlib, json, pathlib, shutil, subprocess, sys, tempfile, zipfile
archive=pathlib.Path(sys.argv[1]).resolve();out=pathlib.Path(sys.argv[2]).resolve();workers=int(sys.argv[3]) if len(sys.argv)>3 else 4;out.mkdir(parents=True,exist_ok=True)
runner=pathlib.Path(__file__).with_name('check-r25-10-17-leagues.cjs');countries=['AND','ROU','ENG','GER','GIB']
old='const xg=Number(clamp(.043+(p-650)/1180'
strength="const strength=k=>{const side=m[k],xi=m.origin.sides[k].xi;return xi.reduce((sum,id)=>sum+quality(side.players.find(p=>p.id===id)),0)/11;};const hq=strength('home'),aq=strength('away');const context=m.realismVersion===1&&m.venue==='league'?"
variants={
 'contextA':'.032*clamp((65-Math.max(hq,aq))/22,0,1)*clamp(1-Math.abs(hq-aq)/14,0,1)',
 'contextB':'.028*clamp((65-Math.max(hq,aq))/20,0,1)*clamp(1-Math.abs(hq-aq)/12,0,1)+.012*clamp((55-def.defend)/30,-1,1)*clamp((170-gap)/120,0,1)',
 'contextC':'.040*clamp((65-Math.max(hq,aq))/22,0,1)*clamp(1-Math.abs(hq-aq)/12,0,1)-.025*clamp((gap-85)/100,0,1)',
 'contextD':'.045*clamp((65-Math.max(hq,aq))/22,0,1)*clamp(1-Math.abs(hq-aq)/12,0,1)-.020*clamp((gap-70)/95,0,1)'}
with tempfile.TemporaryDirectory(prefix='mfw118-pilots-') as tmp:
 tmp=pathlib.Path(tmp);base=tmp/'baseline';base.mkdir()
 with zipfile.ZipFile(archive) as z:
  for n in z.namelist():
   if n.startswith('js/') and not n.endswith('/'):
    p=base/n;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(z.read(n))
 original=(base/'js/r23-match.js').read_text();assert original.count(old)==1
 paths={'baseline':base}
 for name,formula in variants.items():
  p=tmp/name;shutil.copytree(base,p);candidate=original.replace(old,strength+formula+':0;\n   const xg=Number(clamp(.043+context+(p-650)/1180');(p/'js/r23-match.js').write_text(candidate);paths[name]=p
  (out/(name+'.diff')).write_text(''.join(difflib.unified_diff(original.splitlines(True),candidate.splitlines(True),fromfile='a/js/r23-match.js',tofile='b/js/r23-match.js')))
 def run(job):
  phase,name,c,s,years=job;dest=out/phase/name/(c if phase=='pilot' else f'{c}-{s}');dest.mkdir(parents=True,exist_ok=True)
  with (dest/'run.jsonl').open('w') as f:subprocess.run(['node',str(runner),str(paths[name]),c,str(s),str(years),str(dest)],stdout=f,stderr=subprocess.STDOUT,check=True)
  print('PASS',phase,name,c,s,flush=True)
 jobs=[('pilot',v,c,17000,1) for v in variants for c in countries]+[('holdout',v,c,s,2) for c in countries for s in [18004,18005] for v in ['baseline','contextB']]
 with concurrent.futures.ThreadPoolExecutor(max_workers=workers) as e:list(e.map(run,jobs))
 (out/'configuration.json').write_text(json.dumps({'baseline_sha256':hashlib.sha256(original.encode()).hexdigest(),'pilot_seed':17000,'holdout_seeds':[18004,18005],'locked_variant':'contextB','variants':variants,'countries':countries},indent=2))
