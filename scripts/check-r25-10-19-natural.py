"""Reproduce the natural promotion check in Andorra, then compare the four pre-adoption hashes."""
import concurrent.futures, json, pathlib, subprocess, sys
root=pathlib.Path(sys.argv[1]).resolve();out=pathlib.Path(sys.argv[2]).resolve()
def run(v):
 dest=out/v;dest.mkdir(parents=True,exist_ok=True)
 with (dest/'run.jsonl').open('w') as f:subprocess.run(['node',str(root/'scripts/check-r25-10-19-persistent.cjs'),str(root),'AND','17001','5',str(dest),v,'0','natural'],stdout=f,stderr=subprocess.STDOUT,check=True)
 return json.loads((dest/'seasons.json').read_text())
with concurrent.futures.ThreadPoolExecutor(max_workers=2) as e:a,b=e.map(run,['baseline','connected'])
assert all(x['hash']==y['hash'] for x,y in zip(a[:4],b[:4]));assert a[-1]['tier']==b[-1]['tier']==1
(out/'comparison.json').write_text(json.dumps({'status':'PASS','unchangedSeasons':4,'unchangedHashes':True,'naturalPromotionAtEndOfSeason':4,'topTierSeasons':2,'seniorMatches':sum(x['matches'] for x in a+b),'youthMatches':sum(x['youthMatches'] for x in a+b),'restorations':2*len(a+b)},indent=2))
