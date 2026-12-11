import concurrent.futures,json,pathlib,subprocess,sys
root=pathlib.Path(sys.argv[1]).resolve();old=pathlib.Path(sys.argv[2]).resolve();out=pathlib.Path(sys.argv[3]).resolve();out.mkdir(parents=True,exist_ok=True)
cohorts=[(c,25003,'natural') for c in ['AND','ROU','ENG','GER','GIB']]+[(c,25004,'upper') for c in ['AND','ROU','ENG','GER','GIB']]
jobs=[(c,s,m,v) for c,s,m in cohorts for v in ['legacy','unified']]
def run(j):
 c,s,m,v=j;dest=out/f'{c}-{s}-{m}-{v}';dest.mkdir(parents=True,exist_ok=True)
 with (dest/'run.log').open('w') as f:subprocess.run(['node',str(root/'scripts/check-r25-10-25-persistent.cjs'),str(old if v=='legacy' else root),c,str(s),m,v,str(dest)],stdout=f,stderr=subprocess.STDOUT,check=True)
 print('PASS',c,s,m,v,flush=True);return json.loads((dest/'season.json').read_text()),json.loads((dest/'matches.json').read_text())
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as e:allrows=list(e.map(run,jobs))
league_pairs=0;league_scores=0
for c,s,m in cohorts:
 (a,ar),(b,br)=[(r,rs) for r,rs in allrows if r['country']==c and r['seed']==s and r['start']==m];assert a['openingHash']==b['openingHash']
 keys=lambda rs: sorted((r['home'],r['away'],r['h'],r['a']) for r in rs if r['comp']=='league')
 assert keys(ar)==keys(br),(c,s,m);league_pairs+=1;league_scores+=len(keys(ar))
def stats(rs):
 n=len(rs);f=[r for r in rs if r['first']];ht=[r for r in rs if r['htH']!=r['htA']];return dict(n=n,goals=sum(r['h']+r['a'] for r in rs)/n,draws=100*sum(r['h']==r['a'] for r in rs)/n,zero=100*sum(r['h']==r['a']==0 for r in rs)/n,home=100*sum(r['h']>r['a'] for r in rs)/n,away=100*sum(r['a']>r['h'] for r in rs)/n,large=100*sum(abs(r['h']-r['a'])>=3 for r in rs)/n,firstLost=100*sum((r['h']<r['a'] if r['first']=='home' else r['a']<r['h']) for r in f)/max(1,len(f)),halfLost=100*sum((r['h']<r['a'] if r['htH']>r['htA'] else r['a']<r['h']) for r in ht)/max(1,len(ht)),shots=sum(r['shots'] for r in rs)/n)
summary={v:{comp:stats([x for r,rs in allrows if r['kind']==v for x in rs if x['comp']==comp]) for comp in ['league','youth','cup']} for v in ['legacy','unified']}
summary['cohorts']=[{**r,'metrics':{comp:stats([x for x in rs if x['comp']==comp]) for comp in ['league','youth','cup']}} for r,rs in allrows];summary['restores']=sum(r['restores'] for r,_ in allrows);summary['seasons']=len(allrows);summary['identicalLeaguePairs']=league_pairs;summary['identicalLeagueScores']=league_scores;(out/'summary.json').write_text(json.dumps(summary,indent=2));print(json.dumps({v:summary[v] for v in ['legacy','unified']},indent=2))
