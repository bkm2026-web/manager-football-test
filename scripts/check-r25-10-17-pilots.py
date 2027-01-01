"""Experimental calibration only. Does not edit the production match engine.
Usage: python3 scripts/check-r25-10-17-pilots.py . docs/r25-10-17-qa/pilots 2
"""
import concurrent.futures, difflib, hashlib, json, pathlib, shutil, subprocess, sys, tempfile
root=pathlib.Path(sys.argv[1]).resolve(); out=pathlib.Path(sys.argv[2]).resolve(); workers=int(sys.argv[3]);out.mkdir(parents=True,exist_ok=True)
original=(root/'js/r23-match.js').read_text(); variants={
 'decision':("(effective(actor,'finish')-50)/520", "(effective(actor,'finish')-50)/(m.realismVersion===1&&m.venue==='league'?1040:520)"),
 'quality':("const xg=Number(clamp(.043+(p-650)/1180", "const xg=Number(clamp(.043+(m.realismVersion===1&&m.venue==='league'?.015:0)+(p-650)/1180")}
with tempfile.TemporaryDirectory(prefix='mfw117-pilots-') as tmp:
 paths={}
 for key,(old,new) in variants.items():
  assert original.count(old)==1
  p=pathlib.Path(tmp)/key;shutil.copytree(root/'js',p/'js'); candidate=original.replace(old,new);(p/'js/r23-match.js').write_text(candidate)
  (out/(key+'.diff')).write_text(''.join(difflib.unified_diff(original.splitlines(True),candidate.splitlines(True),fromfile='a/js/r23-match.js',tofile='b/js/r23-match.js')))
  paths[key]=p
 def run(job):
  key,country=job; seed=17000; dest=out/key/(country+'-'+str(seed));dest.mkdir(parents=True,exist_ok=True)
  with (dest/'run.jsonl').open('w') as log:
   subprocess.run(['node',str(root/'scripts/check-r25-10-17-leagues.cjs'),str(paths[key]),country,str(seed),'1',str(dest)],stdout=log,stderr=subprocess.STDOUT,check=True)
  print('PASS',key,country,flush=True)
 with concurrent.futures.ThreadPoolExecutor(max_workers=workers) as e:list(e.map(run,[(k,c) for k in variants for c in ['AND','ROU','ENG','GER','GIB']]))
 (out/'run.json').write_text(json.dumps({'status':'PASS','baseline_sha256':hashlib.sha256(original.encode()).hexdigest(),'variants':list(variants),'seasons':10,'seed':17000,'countries':['AND','ROU','ENG','GER','GIB'],'experimental_only':True},indent=2))
