import json, hashlib, pathlib, sys
root=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else '../QA-evidence')
def load(stage):
 e=json.loads((root/stage/'active-checkpoint.json').read_text()); assert hashlib.sha256(e['data'].encode()).hexdigest()==e['sha256']; return json.loads(e['data'])
a,b=load('R12.5g'),load('R12.5h'); s,t=a['snapshot']['state'],b['snapshot']['state']; assert a['sourceHash']==b['sourceHash']; pc=s['masterJournal21']['count']; cc=s['masterCash21']['count']; balance=round(s['club']['budget']*100); pairs=[]; cash=[]
for action in ['transition','management','season5']:
 e=json.loads((root/'R12.5h'/f'{action}.json').read_text()); assert e['start']=={'pairs':pc,'cash':cc}
 for p in e['pairs']:
  pc+=1; assert p['serial']==pc and p['id']==f'master-pair:{pc}' and p['payer']!=p['payee'] and p['currency']=='EUR' and p['closing']>=0 and p['fee']>=0 and p['commission']>=0
  x=p.get('sellOn',{}); amount=x.get('amount',0); assert p['opening']-p['closing']==p['fee']+p['commission']-(amount if x.get('payee')==p['payer'] else 0); assert p['sellerClosing']-p['sellerOpening']==p['fee']-amount
  if x: assert x['closing']-x['opening']==amount and 0<=amount<=p['fee']
  pairs.append(p)
 for c in e['cash']:
  cc+=1; assert c['id']==cc and c['opening']==balance and all(type(v)==int for v in c['legs'].values()); assert sum(c['legs'].values())==c['net']==c['closing']-c['opening']; balance=c['closing']; cash.append(c)
r=b['reports'][-1]; assert r['rows'][0]['completed'] and not r['errors'] and not r['warnings']; assert balance==round(r['rows'][0]['endCash']*100)==round(t['club']['budget']*100); assert pc==t['masterJournal21']['count'] and cc==t['masterCash21']['count']; fee=sum(p['fee'] for p in pairs); commission=sum(p['commission'] for p in pairs); assert fee==t['masterJournal21']['fees']-s['masterJournal21']['fees']; assert commission==t['masterJournal21']['commissions']-s['masterJournal21']['commissions']; print(json.dumps(dict(cashCount=len(cash),pairCount=len(pairs),opening=round(s['club']['budget']*100),closing=balance,fee=fee,commission=commission,totalPairs=pc,totalCash=cc,sellOnEvents=sum(bool(p.get('sellOn')) for p in pairs),status='PASS'),indent=2)); print('',file=sys.stderr)
