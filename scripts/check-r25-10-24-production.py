"""Reproduce the nine frozen GK candidate seasons on the versioned shipping engine."""
import concurrent.futures,json,pathlib,subprocess,sys
root=pathlib.Path(sys.argv[1]).resolve();out=pathlib.Path(sys.argv[2]).resolve();lab=pathlib.Path(sys.argv[3]).resolve();workers=int(sys.argv[4]) if len(sys.argv)>4 else 4
jobs=[x for x in json.loads((lab/'configuration.json').read_text())['jobs'] if x[3]=='keeper-micro'];out.mkdir(parents=True,exist_ok=True)
def run(job):
 c,seed,years,v,ctx,mode=job;dest=out/f'{c}-{seed}-ctx{ctx}-{mode}-{v}';dest.mkdir(parents=True,exist_ok=True);ref=lab/dest.name
 with (dest/'run.jsonl').open('w') as f:subprocess.run(['node',str(root/'scripts/check-r25-10-24-persistent.cjs'),str(root),c,str(seed),str(years),str(dest),v,str(ctx),mode,'production'],stdout=f,stderr=subprocess.STDOUT,check=True)
 a=json.loads((ref/'matches.json').read_text());b=json.loads((dest/'matches.json').read_text());assert a==b,(dest.name,'matches');sa=json.loads((ref/'seasons.json').read_text());sb=json.loads((dest/'seasons.json').read_text());assert len(sa)==len(sb)
 ignored={'hash','saveBytes','compactBytes','elapsedMs'}
 for x,y in zip(sa,sb):assert {k:v for k,v in x.items() if k not in ignored}=={k:v for k,v in y.items() if k not in ignored},(dest.name,'seasons')
 assert json.loads((ref/'opening.json').read_text())['openingHash']==json.loads((dest/'opening.json').read_text())['openingHash'];print('PASS',dest.name,len(a),flush=True);return dict(career=dest.name,matches=len(a),seasons=len(sa),youthMatches=sum(s['youthMatches'] for s in sa),cupMatches=sum(s['cupMatches'] for s in sa),restorations=2*len(sa))
with concurrent.futures.ThreadPoolExecutor(max_workers=workers) as e:rows=list(e.map(run,jobs))
(out/'configuration.json').write_text(json.dumps({'status':'PASS','rows':rows,**{k:sum(r[k] for r in rows) for k in ['matches','seasons','youthMatches','cupMatches','restorations']}},indent=2))
