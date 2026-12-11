import concurrent.futures,json,pathlib,subprocess,sys
root=pathlib.Path(sys.argv[1]).resolve();out=pathlib.Path(sys.argv[2]).resolve();out.mkdir(parents=True,exist_ok=True)
jobs=[(c,t,s) for c,t in [('AND',1),('AND',2),('ROU',1),('ROU',4),('ENG',1),('ENG',6),('GER',1),('GER',4),('GIB',1)] for s in [25001,25002]]
def run(j):
 c,t,s=j;p=out/f'{c}-{t}-{s}.json';subprocess.run(['node',str(pathlib.Path(__file__).resolve().with_name('check-r25-10-25-selection.cjs')),str(root),c,str(t),str(s),'24',str(p),'legacy,consolidated,context','0'],check=True);return json.loads(p.read_text())
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as e: rows=[r for group in e.map(run,jobs) for r in group]
def stats(rs):
 n=len(rs);f=[r for r in rs if r['first']];ht=[r for r in rs if r['htH']!=r['htA']];return dict(n=n,goals=sum(r['h']+r['a'] for r in rs)/n,draws=100*sum(r['h']==r['a'] for r in rs)/n,zero=100*sum(r['h']==r['a']==0 for r in rs)/n,home=100*sum(r['h']>r['a'] for r in rs)/n,away=100*sum(r['a']>r['h'] for r in rs)/n,large=100*sum(abs(r['h']-r['a'])>=3 for r in rs)/n,firstLost=100*sum((r['h']<r['a'] if r['first']=='home' else r['a']<r['h']) for r in f)/max(1,len(f)),halfLost=100*sum((r['h']<r['a'] if r['htH']>r['htA'] else r['a']<r['h']) for r in ht)/max(1,len(ht)))
vs=['legacy','consolidated','context'];summary={v:{'all':stats([r for r in rows if r['variant']==v]),'tiers':{f'{c}-{t}':stats([r for r in rows if r['variant']==v and r['country']==c and r['tier']==t]) for c,t in sorted({(r['country'],r['tier']) for r in rows})}} for v in vs};(out/'summary.json').write_text(json.dumps(summary,indent=2));print(json.dumps({v:summary[v]['all'] for v in vs},indent=2))
