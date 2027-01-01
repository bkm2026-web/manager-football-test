import json, hashlib, pathlib
r=pathlib.Path('../QA-evidence'); d=r/'R12.6d4'
def load(p):
 e=json.loads(p.read_text()); assert hashlib.sha256(e['data'].encode()).hexdigest()==e['sha256']; return json.loads(e['data'])
old={k:{} for k in ('pairs','cash')}
for stage in ('R12','R12.2','R12.2b','R12.2c'):
 s=load(r/stage/'rou-2917.json')['snapshot']['state']
 for k,j,i in [('pairs','masterJournal21','serial'),('cash','masterCash21','id')]:
  for e in s[j]['events']:
   assert old[k].get(e[i],e)==e; old[k][e[i]]=e
new={k:{} for k in old}
for name in ('s1','t12','s2','t23','s3','t34','s4','t45','s5','t56','s6','t67','s7','t78','s8','t89','s9','t910','s10'):
 cap=json.loads(((r/'R12.6d' if name in ('s1','t12') else r/'R12.6d2' if name in ('s2','t23','s3','t34','s4') else r/'R12.6d3' if name in ('t45','s5','t56','s6','t67','s7') else d)/(name+'.json')).read_text())
 for k,i in [('pairs','serial'),('cash','id')]:
  assert cap['start'][k]==len(new[k])
  for e in cap[k]:
   assert e[i]==len(new[k])+1; new[k][e[i]]=e
   if k=='cash':
    assert sum(e['legs'].values())==e['net']==e['closing']-e['opening']
    if e[i]>1: assert new[k][e[i]-1]['closing']==e['opening']
   else:
    x=e.get('sellOn',{}); a=x.get('amount',0)
    assert e['opening']-e['closing']==e['fee']+e['commission']-(a if x.get('payee')==e['payer'] else 0)
    assert e['sellerClosing']-e['sellerOpening']==e['fee']-a
    if x: assert x['closing']-x['opening']==a
p=load(d/'replay.json'); original=load(r/'R12.2c'/'rou-2917.json'); assert p['sourceHash']==original['sourceHash'] and p['config']==original['config']; report_diffs=[{k:[a['total'].get(k),b['totals'].get(k)] for k in set(a['total'])|set(b['totals']) if a['total'].get(k)!=b['totals'].get(k)} for a,b in zip(p['reports'],original['reports'])]; assert len(p['reports'])==10
result={"report_diffs":report_diffs}
for k in new:
 overlap=set(new[k])&set(old[k]); mismatches=[i for i in sorted(overlap) if new[k][i]!=old[k][i]]
 result[k]={'replayed':len(new[k]),'original_overlap':len(overlap),'mismatches':mismatches,'previously_unavailable_serials':len(set(new[k])-set(old[k]))}
result['checkpoint']={'season':p['snapshot']['state']['season'],'step':p['snapshot']['state']['stepN'],'phase':p['phase']}
print(json.dumps(result,indent=2)); assert not any(result[k]['mismatches'] for k in new)
