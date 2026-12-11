"""Persistent upper-tier fixtures: locked candidate, 5 countries, both contexts, no game changes."""
import concurrent.futures,json,pathlib,subprocess,sys
root=pathlib.Path(sys.argv[1]).resolve();out=pathlib.Path(sys.argv[2]).resolve();candidate=sys.argv[3] if len(sys.argv)>3 else 'connected';workers=int(sys.argv[4]) if len(sys.argv)>4 else 3
jobs=[(c,19004,2 if ctx else 1,v,ctx) for c in ['AND','ROU','ENG','GER','GIB'] for ctx in [1,0] for v in ['baseline',candidate]]
def run(job):
 c,seed,years,v,ctx=job;dest=out/f'{c}-{seed}-ctx{ctx}-{v}';dest.mkdir(parents=True,exist_ok=True)
 with (dest/'run.jsonl').open('w') as f:subprocess.run(['node',str(root/'scripts/check-r25-10-19-persistent.cjs'),str(root),c,str(seed),str(years),str(dest),v,str(ctx)],stdout=f,stderr=subprocess.STDOUT,check=True)
 print('PASS',c,years,v,ctx,flush=True)
 return {'career':dest.name,'seasons':json.loads((dest/'seasons.json').read_text()),'opening':json.loads((dest/'opening.json').read_text())}
with concurrent.futures.ThreadPoolExecutor(max_workers=workers) as e:rows=list(e.map(run,jobs))
for ctx in [1,0]:
 for c in ['AND','ROU','ENG','GER','GIB']:
  a,b=[r for r in rows if r['opening']['country']==c and r['opening']['contextual']==bool(ctx)];assert a['opening']['openingHash']==b['opening']['openingHash']
(out/'configuration.json').write_text(json.dumps({'status':'PASS','candidate':candidate,'jobs':jobs,'seasons':sum(len(r['seasons']) for r in rows),'matches':sum(s['matches'] for r in rows for s in r['seasons']),'youthMatches':sum(s['youthMatches'] for r in rows for s in r['seasons']),'cupMatches':sum(s['cupMatches'] for r in rows for s in r['seasons']),'careers':len(rows),'restorations':sum(2*len(r['seasons']) for r in rows),'openingHashesEqual':True},indent=2))
