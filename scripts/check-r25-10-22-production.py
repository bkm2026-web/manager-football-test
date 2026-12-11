"""Locked candidate versus baseline and prior Team-GK in persistent careers.
Use both production starting divisions and validated QA upper-tier fixtures.
"""
import concurrent.futures,json,pathlib,subprocess,sys
root=pathlib.Path(sys.argv[1]).resolve();out=pathlib.Path(sys.argv[2]).resolve();candidate=sys.argv[3] if len(sys.argv)>3 else 'combined';workers=int(sys.argv[4]) if len(sys.argv)>4 else 4
# Both contexts: five upper-tier pairs (off), ROU/GIB on, plus natural bottom-tier AND/ROU off.
cohorts=[(c,22004,ctx,mode) for ctx,countries,mode in [(0,['AND','ROU','ENG','GER','GIB'],'fixture'),(1,['ROU','GIB'],'fixture'),(0,['AND','ROU'],'natural')] for c in countries]
jobs=[(c,seed,1,v,ctx,mode) for c,seed,ctx,mode in cohorts for v in [candidate]]
out.mkdir(parents=True,exist_ok=True)
def run(job):
 c,seed,years,v,ctx,mode=job;dest=out/f'{c}-{seed}-ctx{ctx}-{mode}-{v}';dest.mkdir(parents=True,exist_ok=True)
 with (dest/'run.jsonl').open('w') as f:subprocess.run(['node',str(pathlib.Path(__file__).resolve().parent/'check-r25-10-22-production.cjs'),str(root),c,str(seed),str(years),str(dest),v,str(ctx),mode],stdout=f,stderr=subprocess.STDOUT,check=True)
 print('PASS',c,years,v,ctx,mode,flush=True)
 return {'career':dest.name,'seasons':json.loads((dest/'seasons.json').read_text()),'opening':json.loads((dest/'opening.json').read_text())}
with concurrent.futures.ThreadPoolExecutor(max_workers=workers) as e:rows=list(e.map(run,jobs))
for c,seed,ctx,mode in cohorts:
 a,=[r for r in rows if r['opening']['country']==c and r['opening']['contextual']==bool(ctx) and r['opening']['startMode']==mode];reference=out.parent/'persistent'/a['career'];b=json.loads((reference/'opening.json').read_text());assert a['opening']['openingHash']==b['openingHash']; assert json.loads((out/a['career']/'matches.json').read_text())==json.loads((reference/'matches.json').read_text()); expected=json.loads((reference/'seasons.json').read_text()); omit={'hash','saveBytes','compactBytes','elapsedMs'}; assert [{k:v for k,v in x.items() if k not in omit} for x in a['seasons']]==[{k:v for k,v in x.items() if k not in omit} for x in expected]
(out/'configuration.json').write_text(json.dumps({'status':'PASS','candidate':candidate,'jobs':jobs,'seasons':sum(len(r['seasons']) for r in rows),'matches':sum(s['matches'] for r in rows for s in r['seasons']),'youthMatches':sum(s['youthMatches'] for r in rows for s in r['seasons']),'cupMatches':sum(s['cupMatches'] for r in rows for s in r['seasons']),'careers':len(rows),'restorations':sum(2*len(r['seasons']) for r in rows),'openingHashesEqual':True},indent=2))
