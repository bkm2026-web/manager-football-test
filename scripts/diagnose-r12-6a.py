import json, hashlib, pathlib, statistics, sys
root=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else '../QA-evidence')
paths=[('active',f,'active-checkpoint.json') for f in ['R12.5d','R12.5e','R12.5f','R12.5g','R12.5h']]+[('passive',f,'rou-2917.json') for f in ['R12.2b','R12.2c','R12.4','R12.4b','R12.4c','R12.4d','R12.4e']]
engine=hashlib.sha256((pathlib.Path(__file__).parent/'../js/engine.js').read_bytes()).hexdigest()
rows=[]; changes=[]; previous={}
def summary(ps):
 return dict(count=len(ps),age=round(statistics.mean(p['age'] for p in ps),3) if ps else None,ovr=round(statistics.mean(p['ovr'] for p in ps),3) if ps else None,below40=sum(p['ovr']<40 for p in ps),age31plus=sum(p['age']>=31 for p in ps),expiring=sum(p.get('cy',99)<=1 for p in ps),academy=sum(bool(p.get('aca')) for p in ps))
for track,folder,name in paths:
 env=json.loads((root/folder/name).read_text()); assert hashlib.sha256(env['data'].encode()).hexdigest()==env['sha256']; p=json.loads(env['data']); assert p['sourceHash']==engine
 s=p['snapshot']['state']; squad=s['squad']; youth=s['youth']; ai=[x for t in s['teams']+s['foreign'] if t['id'] for x in t.get('sq',[])]; peers=[x for t in s['teams'] if t['id'] and t['div']==s['teams'][0]['div'] for x in t.get('sq',[])]; modes=s['club']['deleg241']['modes']; rows.append(dict(track=track,source=folder,season=s['season'],phase=p['phase'],squad=summary(squad),youth=summary(youth),ai=summary(ai),domestic_peers=summary(peers),academy_level=s['club']['academyLvl'],renew_mode=modes['renew'],youth_mode=modes['youth'],eligible_youth=sum(x['age']>=17 for x in youth)))
 if track in previous:
  old=previous[track]; a={x['id']:x for x in old['squad']}; b={x['id']:x for x in squad}; shared=a.keys()&b.keys(); lost=a.keys()-b.keys(); new=b.keys()-a.keys(); changes.append(dict(track=track,from_season=old['season'],to_season=s['season'],retained=len(shared),departed=len(lost),arrived=len(new),departed_expiring=sum(a[k]['cy']<=1 for k in lost),departed_age35=sum(a[k]['age']>=35 for k in lost),arrived_academy=sum(bool(b[k].get('aca')) for k in new),retained_mean_ovr_delta=round(statistics.mean(b[k]['ovr']-a[k]['ovr'] for k in shared),3) if shared else None))
 previous[track]=s
print(json.dumps(dict(engine_sha256=engine,rows=rows,changes=changes),indent=2))
