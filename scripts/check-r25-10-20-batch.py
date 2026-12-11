"""Paired match audit; independent pilot and locked holdout seeds."""
import concurrent.futures, json, pathlib, subprocess, sys
root=pathlib.Path(sys.argv[1]).resolve();out=pathlib.Path(sys.argv[2]).resolve();phase=sys.argv[3];workers=int(sys.argv[4]) if len(sys.argv)>4 else 3
cohorts=[('AND',1),('AND',2),('ROU',1),('ROU',4),('ENG',1),('ENG',6),('GER',1),('GER',4),('GIB',1)]
if phase=='pilot': jobs=[(c,t,20001,18,'baseline,connected,pressing,transitions,goalkeeper,team,team-gk',0) for c,t in cohorts]
elif phase=='refined-pilot': jobs=[(c,t,20001,18,'goalkeeper-refined,team-gk-refined',0) for c,t in cohorts]
elif phase=='holdout': jobs=[(c,t,seed,20,'baseline,connected,team-gk-refined',ctx) for c,t in cohorts for seed in [20002,20003] for ctx in [0,1]]
else: raise ValueError(phase)
out.mkdir(parents=True,exist_ok=True)
def run(job):
 c,t,seed,n,variants,ctx=job;key=f'{c}-{t}-{seed}-ctx{ctx}'
 with (out/(key+'.log')).open('w') as f:subprocess.run(['node',str(root/'scripts/check-r25-10-20-organization.cjs'),str(root),c,str(t),str(seed),str(n),str(out/(key+'.json')),variants,str(ctx)],stdout=f,stderr=subprocess.STDOUT,check=True)
 rows=json.loads((out/(key+'.json')).read_text());assert len(rows)==n*len(variants.split(','))
 for i in range(0,len(rows),len(variants.split(','))):
  group=rows[i:i+len(variants.split(','))];assert len({json.dumps({k:r[k] for k in ['seed','home','away','homePlan','awayPlan','homeQuality','awayQuality','contextual']},sort_keys=True) for r in group})==1
 print('PASS',key,variants,flush=True)
 return {'key':key,'scenarios':n,'journals':len(rows)}
with concurrent.futures.ThreadPoolExecutor(max_workers=workers) as e:results=list(e.map(run,jobs))
(out/'configuration.json').write_text(json.dumps({'phase':phase,'jobs':jobs,'scenarios':sum(r['scenarios'] for r in results),'journals':sum(r['journals'] for r in results)},indent=2))
