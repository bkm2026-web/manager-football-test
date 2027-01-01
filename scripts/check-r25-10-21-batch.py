"""Paired QA: fixed pilot, then holdout with new seed and locked candidate."""
import concurrent.futures, json, pathlib, subprocess, sys
root=pathlib.Path(sys.argv[1]).resolve();out=pathlib.Path(sys.argv[2]).resolve();phase=sys.argv[3];candidate=sys.argv[4] if len(sys.argv)>4 else 'selective-risk-context';workers=int(sys.argv[5]) if len(sys.argv)>5 else 4
cohorts=[('AND',1),('AND',2),('ROU',1),('ROU',4),('ENG',1),('ENG',6),('GER',1),('GER',4),('GIB',1)]
if phase=='pilot': jobs=[(c,t,21001,16,'baseline,team-gk-refined,team-no-gk,geometry-only,restart-only,selective,selective-fast,distribution-only',0) for c,t in cohorts]
elif phase=='refined-pilot': jobs=[(c,t,21001,16,'selective-fast-v2,distribution-only-v2',0) for c,t in cohorts]
elif phase=='v3-pilot': jobs=[(c,t,21001,16,'selective-fast-v3',0) for c,t in cohorts]
elif phase=='risk-pilot': jobs=[(c,t,21001,16,'selective-risk',0) for c,t in cohorts]
elif phase=='context-pilot': jobs=[(c,t,21001,16,'selective-context',0) for c,t in cohorts]
elif phase=='risk-context-pilot': jobs=[(c,t,21001,16,'selective-risk-context',0) for c,t in cohorts]
elif phase=='holdout': jobs=[(c,t,seed,18,'baseline,team-gk-refined,'+candidate,ctx) for c,t in cohorts for seed in [21002,21003] for ctx in [0,1]]
else: raise ValueError(phase)
out.mkdir(parents=True,exist_ok=True)
def run(job):
 c,t,seed,n,variants,ctx=job;key=f'{c}-{t}-{seed}-ctx{ctx}'
 with (out/(key+'.log')).open('w') as f:subprocess.run(['node',str(root/'scripts/check-r25-10-21-organization.cjs'),str(root),c,str(t),str(seed),str(n),str(out/(key+'.json')),variants,str(ctx)],stdout=f,stderr=subprocess.STDOUT,check=True)
 rows=json.loads((out/(key+'.json')).read_text());nv=len(variants.split(','));assert len(rows)==n*nv
 for i in range(0,len(rows),nv):
  group=rows[i:i+nv];assert len({json.dumps({k:r[k] for k in ['seed','home','away','homePlan','awayPlan','homeQuality','awayQuality','contextual']},sort_keys=True) for r in group})==1
 print('PASS',key,variants,flush=True)
 return {'key':key,'scenarios':n,'journals':len(rows)}
with concurrent.futures.ThreadPoolExecutor(max_workers=workers) as e:results=list(e.map(run,jobs))
(out/'configuration.json').write_text(json.dumps({'phase':phase,'jobs':jobs,'scenarios':sum(r['scenarios'] for r in results),'journals':sum(r['journals'] for r in results)},indent=2))
