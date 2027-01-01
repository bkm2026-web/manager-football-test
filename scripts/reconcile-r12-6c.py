import json, hashlib, pathlib, sys, collections
root=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else '../QA-evidence')
engine=hashlib.sha256((pathlib.Path(__file__).parent/'../js/engine.js').read_bytes()).hexdigest()
paths=[('passive',x,'rou-2917.json') for x in ['R12','R12.2','R12.2b','R12.2c','R12.4','R12.4b','R12.4c','R12.4d','R12.4e']]+[('active',x,'active-checkpoint.json') for x in ['R12.5d','R12.5e','R12.5f','R12.5g','R12.5h']]
keys=['domestic','parachute','pay','ops','tax']; parts=['tv','commercial','gate','prize']; rows=[]; errors=[]; seen={}
for track,folder,name in paths:
 env=json.loads((root/folder/name).read_text()); assert hashlib.sha256(env['data'].encode()).hexdigest()==env['sha256']; p=json.loads(env['data']); assert p['sourceHash']==engine
 s=p['snapshot']['state']; clubs=[t for t in s['teams']+s['foreign'] if t['id']]; assert len({t['id'] for t in clubs})==len(clubs)
 r=dict(track=track,source=folder,season=s['season'],phase=p['phase'],clubs=len(clubs),missing=0,records=0,breakdowns=0,record_seasons={},totals=dict.fromkeys(keys,0),domestic_breakdown=dict.fromkeys(parts,0),net=0,opening=0,closing=0,cash=sum(round(t.get('money',0)*100) for t in clubs),debt=sum(round(t.get('debt',0)*100) for t in clubs),negative_cash=sum(t.get('money',0)<0 for t in clubs),negative_debt=sum(t.get('debt',0)<0 for t in clubs),unique_records=0)
 for t in clubs:
  e=t.get('masterOperating21')
  if e is None:r['missing']+=1;continue
  try:
   assert e['schema']==1 and type(e['season']) is int and 1<=e['season']<=s['season']; assert all(type(e[k]) is int and abs(e[k])<=2**53-1 for k in ['opening','closing','net']); l=e['legs']; assert set(l)==set(keys) and all(type(v) is int and 0<=v<=2**53-1 for v in l.values()); assert e['net']==l['domestic']+l['parachute']-l['pay']-l['ops']-l['tax']==e['closing']-e['opening']; b=e.get('domesticBreakdown');
   if b is not None:
    assert set(b)==set(parts) and all(type(v) is int and v>=0 for v in b.values()) and sum(b.values())==l['domestic'];r['breakdowns']+=1
    for k in parts:r['domestic_breakdown'][k]+=b[k]
   ident=(track,t['id'],e['season']); canonical=json.dumps(e,sort_keys=True)
   if ident in seen: assert seen[ident]==canonical
   else: seen[ident]=canonical;r['unique_records']+=1
   r['records']+=1; r['record_seasons'][e['season']]=r['record_seasons'].get(e['season'],0)+1
   for k in keys:r['totals'][k]+=l[k]
   for k in ['net','opening','closing']:r[k]+=e[k]
  except (AssertionError,KeyError,TypeError) as ex:errors.append(dict(source=folder,club=t['id'],error=str(ex)))
 assert r['closing']-r['opening']==r['net'];r['cash_minus_operating_close']=r['cash']-r['closing'];rows.append(r)
print(json.dumps(dict(engine_sha256=engine,unit='integer cents',rows=rows,unique_records=len(seen),errors=errors),indent=2));sys.exit(bool(errors))
