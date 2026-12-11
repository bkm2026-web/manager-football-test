"""Re-run the integrated contextual rule and compare all sporting rows to the locked pilot B holdout."""
import concurrent.futures, json, pathlib, subprocess, sys
root=pathlib.Path(sys.argv[1]).resolve();out=pathlib.Path(sys.argv[2]).resolve();reference=pathlib.Path(sys.argv[3]).resolve();workers=int(sys.argv[4]) if len(sys.argv)>4 else 4
jobs=[(c,s) for c in ['AND','ROU','ENG','GER','GIB'] for s in [18004,18005]]
def run(job):
 c,s=job;key=f'{c}-{s}';dest=out/key;dest.mkdir(exist_ok=True,parents=True)
 with (dest/'run.jsonl').open('w') as f:subprocess.run(['node',str(root/'scripts/check-r25-10-18-leagues.cjs'),str(root),c,str(s),'2',str(dest)],stdout=f,stderr=subprocess.STDOUT,check=True)
 ref=json.loads((reference/key/'matches.json').read_text());result=json.loads((dest/'matches.json').read_text());assert result==ref,(key,'sporting rows')
 a=json.loads((reference/key/'seasons.json').read_text());b=json.loads((dest/'seasons.json').read_text());keys=['country','seed','season','tier','teams','matches','cupMatches','youthMatches','manager','table','moved','cash'];assert [{k:r[k] for k in keys} for r in a]==[{k:r[k] for k in keys} for r in b],(key,'season rows')
 print('PASS',key,len(result),flush=True);return {'career':key,'seasons':len(b),'matches':len(result),'sportingRowsEqual':True,'seasonRowsEqual':True}
with concurrent.futures.ThreadPoolExecutor(max_workers=workers) as e: rows=list(e.map(run,jobs))
(out/'comparison.json').write_text(json.dumps({'status':'PASS','careers':len(rows),'seasons':sum(r['seasons'] for r in rows),'matches':sum(r['matches'] for r in rows),'cases':rows},indent=2))
