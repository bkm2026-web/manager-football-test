"""Read-only RC5 audit and replacement plan; never rewrites live catalog."""
import argparse, csv, json, zipfile, hashlib, io, unicodedata
from collections import Counter, defaultdict
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
def fold(s):
    return ''.join(c for c in unicodedata.normalize('NFKD',s.casefold()) if c.isalnum())
def plan(base, expansion, candidates):
    ids={r['geonames_id'] for r in base+expansion}
    names={(r['association'],fold(r['locality'])) for r in base+expansion}
    pending=[r for r in base if r['status']=='rural_status_pending']
    shared=[r for r in expansion if r['status']=='shared_locality']
    pools=defaultdict(list)
    for r in candidates:
        if r['feature_code']=='PPL' and 0<int(r['population'])<=5000:
            pools[r['country']].append(r)
    for pool in pools.values():
        pool.sort(key=lambda r:(abs(int(r['population'])-1300),int(r['geonames_id'])))
    country={r['association']:r['country'] for r in base}
    british={'ENG':'ENG','SCO':'SCT','WAL':'WLS','NIR':'NIR'}
    result=[]
    for r in pending+shared:
        code=r['association']; cc=country[code]; choice=None
        for c in pools[cc]:
            key=(code,fold(c['locality']))
            if c['geonames_id'] in ids or key in names or (code in british and c['admin1']!=british[code]): continue
            choice=c; ids.add(c['geonames_id']); names.add(key); break
        result.append({'association':code,'engine_name':r['engine_name'],'old_locality':r['locality'],'old_geonames_id':r['geonames_id'],'issue':r['status'],'candidate':choice})
    return result

def main():
    p=argparse.ArgumentParser(description=__doc__); p.add_argument('--extract',type=Path,action='append',default=[]); p.add_argument('--date'); p.add_argument('--output',type=Path,required=True); a=p.parse_args()
    if a.extract and not a.date: p.error('--date required with extracts')
    with (ROOT/'catalog/geonames-v1.tsv').open(encoding='utf-8') as f: base=list(csv.DictReader(f,delimiter='\t'))
    expansion=json.loads((ROOT/'catalog/expansion-identity.json').read_text()); candidates=[]; sources={}
    for path in a.extract:
        sources[path.name]=hashlib.sha256(path.read_bytes()).hexdigest()
        with zipfile.ZipFile(path) as z, z.open(path.stem+'.txt') as raw:
            for r in csv.reader(io.TextIOWrapper(raw,encoding='utf-8'),delimiter='\t'):
                if len(r)!=19 or r[6]!='P' or r[7]!='PPL' or not r[14].isdigit() or not 0<int(r[14])<=5000: continue
                if not 2<=len(r[1])<=32 or any(c in r[1] for c in '<>"`') or any(unicodedata.category(c).startswith('C') for c in r[1]): continue
                candidates.append(dict(geonames_id=r[0],locality=r[1],latitude=r[4],longitude=r[5],feature_code=r[7],country=r[8],admin1=r[10],population=r[14],source_archive=path.name,consulted=a.date))
    rows=plan(base,expansion,candidates)
    report={'source_sha256':sources,'issues':dict(Counter(r['issue'] for r in rows)),'proposed':sum(r['candidate'] is not None for r in rows),'rows':rows,'note':'Candidates are small populated places, not administrative rural certification. No live catalog changes.'}
    a.output.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8'); print(report['issues'], 'proposed:',report['proposed'])
if __name__=='__main__': main()
