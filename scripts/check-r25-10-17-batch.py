"""Run 20 careers x 5 complete seasons, four profiles per country."""
import concurrent.futures, pathlib, subprocess, sys
root=pathlib.Path(sys.argv[1]).resolve();out=pathlib.Path(sys.argv[2]).resolve();workers=int(sys.argv[3]) if len(sys.argv)>3 else 4
jobs=[(country,seed) for country in ['AND','ROU','ENG','GER','GIB'] for seed in range(17000,17004)]
def run(job):
 c,s=job;dest=out/'runs'/f'{c}-{s}';dest.mkdir(parents=True,exist_ok=True)
 with (dest/'run.jsonl').open('w') as log:
  subprocess.run(['node',str(root/'scripts/check-r25-10-17-leagues.cjs'),str(root),c,str(s),'5',str(dest)],stdout=log,stderr=subprocess.STDOUT,check=True)
 print('PASS',c,s,flush=True)
with concurrent.futures.ThreadPoolExecutor(max_workers=workers) as e:list(e.map(run,jobs))
