import json,pathlib
root=pathlib.Path(__file__).resolve().parents[2]
p=root/'QA-evidence/R12.7d'; prev=json.loads((root/'QA-evidence/R12.7c/season-17-flows.json').read_text())['closing']; results=[]
for n in (18,19,20):
 for a in ('transition','season'):
  name=f'{a}-{n}'; d=json.loads((p/(name+'-flows.json')).read_text()); b=d['opening'].copy(); assert b==prev and len(b)==2589
  for e in d['events']:
   assert all(type(e[k]) is int for k in ('opening','closing','delta'))
   k=str(e['id']); assert b[k]==e['opening'] and e['closing']-e['opening']==e['delta']; b[k]=e['closing']
  assert b==d['closing']; prev=b
  j=json.loads((p/(name+'.json')).read_text()); old=json.loads((root/'QA-evidence'/('R12.4c' if n<20 else 'R12.4d')/(name+'.json')).read_text()); assert j==old
  results.append(dict(segment=name,events=len(d['events']),pairs=len(j['pairs']),user_cash=len(j['cash']),opening_cents=sum(d['opening'].values()),closing_cents=sum(b.values()),residual_cents=sum(b.values())-sum(d['opening'].values())-sum(e['delta'] for e in d['events'])))
print(json.dumps(results,indent=2))
