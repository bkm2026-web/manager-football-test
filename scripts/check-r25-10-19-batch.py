"""Run paired organization audit. Pilot uses seed 19001; holdout is locked separately."""
import concurrent.futures, json, pathlib, subprocess, sys
root=pathlib.Path(sys.argv[1]).resolve();out=pathlib.Path(sys.argv[2]).resolve();phase=sys.argv[3];workers=int(sys.argv[4]) if len(sys.argv)>4 else 4
cohorts=[('AND',1),('AND',2),('ROU',1),('ROU',4),('ENG',1),('ENG',6),('GER',1),('GER',4),('GIB',1)]
if phase=='pilot':
 jobs=[(c,t,19001,24,'baseline,defense,midfield,attack,combined',1) for c,t in cohorts]
elif phase=='refined-pilot':
 jobs=[(c,t,19001,24,'connected',1) for c,t in cohorts]
elif phase=='holdout':
 candidate=sys.argv[5];assert candidate in ['defense','midfield','attack','combined','connected']
 jobs=[(c,t,seed,30,'baseline,'+candidate,context) for c,t in cohorts for seed in [19002,19003] for context in [0,1]]
else: raise ValueError(phase)
out.mkdir(parents=True,exist_ok=True)
def run(job):
 c,t,seed,n,variants,ctx=job;key=f'{c}-{t}-{seed}-ctx{ctx}'
 with (out/(key+'.log')).open('w') as f:subprocess.run(['node',str(root/'scripts/check-r25-10-19-organization.cjs'),str(root),c,str(t),str(seed),str(n),str(out/(key+'.json')),variants,str(ctx)],stdout=f,stderr=subprocess.STDOUT,check=True)
 print('PASS',key,variants,flush=True)
 return {'key':key,'scenarios':n,'journals':n*len(variants.split(','))}
with concurrent.futures.ThreadPoolExecutor(max_workers=workers) as e:results=list(e.map(run,jobs))
(out/'configuration.json').write_text(json.dumps({'phase':phase,'jobs':jobs,'scenarios':sum(r['scenarios'] for r in results),'journals':sum(r['journals'] for r in results)},indent=2))
