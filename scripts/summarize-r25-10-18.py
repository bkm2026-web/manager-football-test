"""Summarize contextual experiments without changing any match results."""
import collections,json,statistics,sys
from pathlib import Path
q=Path(sys.argv[1]);countries=['AND','ROU','ENG','GER','GIB']
def metrics(rows):
 n=len(rows);h=sum(r['h']>r['a'] for r in rows);d=sum(r['h']==r['a'] for r in rows);a=n-h-d;g=sum(r['h']+r['a'] for r in rows);z=sum(r['h']==r['a']==0 for r in rows);f=[r for r in rows if r.get('first')];l=[r for r in rows if r.get('htH',0)!=r.get('htA',0)];
 return dict(n=n,goals=g,gpm=g/n,home=h,away=a,draw=d,draw_pct=100*d/n,zero=z,zero_pct=100*z/n,home_pct=100*h/n,away_pct=100*a/n,large_margin_pct=100*sum(abs(r['h']-r['a'])>=3 for r in rows)/n,first_n=len(f),first_loss=sum((r['h']-r['a'])*(1 if r['first']=='home' else -1)<0 for r in f),half_lead_n=len(l),half_lead_loss=sum((r['htH']-r['htA'])*(r['h']-r['a'])<0 for r in l),mean_gap=statistics.mean(abs(r['homeQuality']-r['awayQuality']) for r in rows) if 'homeQuality' in rows[0] else None,shots=statistics.mean(r['shots'] for r in rows) if 'shots' in rows[0] else None,xg=statistics.mean(r['xg'] for r in rows) if 'xg' in rows[0] else None)
def runs(p):
 rows=[];seasons=[]
 for f in sorted(p.glob('*/matches.json')):
  status=json.loads((f.parent/'run.jsonl').read_text().splitlines()[-1]);assert status['status']=='PASS';r=json.loads(f.read_text());s=json.loads((f.parent/'seasons.json').read_text());assert len(r)==status['matches']==sum(x['matches'] for x in s);rows+=r;seasons+=s
 return rows,seasons
def groups(rows):return {'all':metrics(rows),'countries':{c:metrics([r for r in rows if r['country']==c]) for c in countries},'tiers':{f'{c}:{t}':metrics([r for r in rows if r['country']==c and r['tier']==t]) for c,t in sorted({(r['country'],r['tier']) for r in rows})}}
result={'holdout':{},'pilot':{}}
for v in ['baseline','contextB']:
 r,s=runs(q/'holdout'/v);assert len(s)==20;result['holdout'][v]={**groups(r),'seasons':len(s),'youth_matches':sum(x['youthMatches'] for x in s),'cup_matches':sum(x['cupMatches'] for x in s),'manager_promotions':sum(x['manager']['to']<x['tier'] for x in s),'manager_relegations':sum(x['manager']['to']>x['tier'] for x in s),'max_compact_bytes':max(x['compactBytes'] for x in s)}
for v in ['contextA','contextB','contextC','contextD']:
 r,s=runs(q/'pilot'/v);assert len(s)==5;result['pilot'][v]=groups(r)
result['integration']=json.loads((q/'integrated/comparison.json').read_text());assert result['integration']['status']=='PASS'
if (q/'upper-tier.json').exists():
 u=json.loads((q/'upper-tier.json').read_text());assert u['status']=='PASS';result['upper']={v:{'all':metrics([r[v] for r in u['rows']]),'countries':{c:metrics([r[v] for r in u['rows'] if r['country']==c]) for c in countries}} for v in ['baseline','contextual']}
(q/'summary.json').write_text(json.dumps(result,indent=2));
for v,x in result['holdout'].items():print(v,x['all'])
if 'upper' in result:
 for v,x in result['upper'].items():print('upper',v,x['all'])
