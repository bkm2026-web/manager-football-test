import json, hashlib, pathlib, sys
root=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else '../QA-evidence')
def load(stage):
    e=json.loads((root/stage/'rou-2917.json').read_text()); assert hashlib.sha256(e['data'].encode()).hexdigest()==e['sha256']; return json.loads(e['data'])
a,b=load('R12.4b'),load('R12.4c'); s,t=a['snapshot']['state'],b['snapshot']['state']; assert a['sourceHash']==b['sourceHash']; pairs=[]; cash=[]; pc=s['masterJournal21']['count']; cc=s['masterCash21']['count']; balance=round(s['club']['budget']*100)
for season in range(17,20):
    for action in ['transition','season']:
        e=json.loads((root/'R12.4c'/f'{action}-{season}.json').read_text()); assert e['start']=={'pairs':pc,'cash':cc}
        for p in e['pairs']:
            pc+=1; assert p['serial']==pc and p['id']==f'master-pair:{pc}' and p['payer']!=p['payee'] and p['currency']=='EUR' and p['closing']>=0 and p['fee']>=0 and p['commission']>=0
            x=p.get('sellOn',{}); amount=x.get('amount',0); assert p['opening']-p['closing']==p['fee']+p['commission']-(amount if x.get('payee')==p['payer'] else 0); assert p['sellerClosing']-p['sellerOpening']==p['fee']-amount
            if x: assert x['closing']-x['opening']==amount and 0<=amount<=p['fee']
            pairs.append(p)
        for c in e['cash']:
            cc+=1; assert c['id']==cc and c['opening']==balance and all(type(v)==int for v in c['legs'].values()); assert sum(c['legs'].values())==c['net']==c['closing']-c['opening']; balance=c['closing']; cash.append(c)
    report=b['reports'][season-1]; assert report['rows'][0]['completed'] and not report['errors'] and not report['warnings']; assert balance==round(report['rows'][0]['endCash']*100)
assert pc==t['masterJournal21']['count'] and cc==t['masterCash21']['count'] and balance==round(t['club']['budget']*100)
fees=sum(p['fee'] for p in pairs); commissions=sum(p['commission'] for p in pairs); assert fees==t['masterJournal21']['fees']-s['masterJournal21']['fees']; assert commissions==t['masterJournal21']['commissions']-s['masterJournal21']['commissions']
print(json.dumps(dict(season=t['season'],step=t['stepN'],newPairs=len(pairs),newCash=len(cash),fees=fees/100,commissions=commissions/100,sellOnEvents=sum(bool(p.get('sellOn')) for p in pairs),totalPairs=pc,totalCash=cc,closing=balance/100,aiMatches=json.loads((root/'R12.4b/reconciliation.json').read_text())['aiMatches']+sum(r['total']['aiMatches'] for r in b['reports'][16:]),aiGoals=json.loads((root/'R12.4b/reconciliation.json').read_text())['aiGoals']+sum(r['total']['aiGoals'] for r in b['reports'][16:]),engineHash=b['sourceHash']),indent=2))
