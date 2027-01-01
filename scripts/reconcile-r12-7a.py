import json, collections, pathlib
root=pathlib.Path(__file__).resolve().parents[2]
p=root/'QA-evidence/R12.7a'; old=root/'QA-evidence/R12.4'
results=[]; prior=None
for name,original in [('t1011','transition-11'),('s11','season-11')]:
 d=json.loads((p/(name+'-flows.json')).read_text()); b=dict(d['opening']); groups=collections.defaultdict(lambda: {'count':0,'delta_cents':0})
 assert len(b)==2589 and (prior is None or prior==b)
 for e in d['events']:
  assert all(type(e[k]) is int for k in ('opening','closing','delta'))
  k=str(e['id']); assert b[k]==e['opening'] and e['closing']-e['opening']==e['delta']; b[k]=e['closing']; g=groups[e['stack'][0]];g['count']+=1;g['delta_cents']+=e['delta']
 assert b==d['closing'];prior=b
 j=json.loads((p/(name+'.json')).read_text());assert j==json.loads((old/(original+'.json')).read_text())
 results.append(dict(segment=name,clubs=len(b),events=len(d['events']),opening_cents=sum(d['opening'].values()),closing_cents=sum(b.values()),residual_cents=sum(b.values())-sum(d['opening'].values())-sum(e['delta'] for e in d['events']),pairs=len(j['pairs']),user_cash=len(j['cash']),groups=groups))
print(json.dumps(results,indent=2))
