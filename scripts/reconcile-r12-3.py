import json, hashlib, collections, pathlib, sys
root=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else '../QA-evidence')
cash={}; pairs={}; checks=[]
for stage in ['R12','R12.2','R12.2b','R12.2c']:
    envelope=json.loads((root/stage/'rou-2917.json').read_text()); raw=envelope['data']; assert hashlib.sha256(raw.encode()).hexdigest()==envelope['sha256']; d=json.loads(raw); s=d['snapshot']['state'];
    for dest,key,idkey in [(cash,'masterCash21','id'),(pairs,'masterJournal21','serial')]:
        for e in s[key]['events']:
            i=e[idkey]; assert i not in dest or dest[i]==e; dest[i]=e
    checks.append({'stage':stage,'cashCount':s['masterCash21']['count'],'pairCount':s['masterJournal21']['count']})
assert set(cash)==set(range(1,s['masterCash21']['count']+1))
fields='tickets sponsor tv eu wages upkeep tax transfer travel interest loan owner commercial capex agent equity parachute'.split()
for i,e in sorted(cash.items()):
    assert set(e['legs'])<=set(fields) and all(type(v)==int for v in e['legs'].values()); assert sum(e['legs'].values())==e['net']==e['closing']-e['opening']; assert i==1 or cash[i-1]['closing']==e['opening']
for i,e in pairs.items():
    x=e.get('sellOn',{}); amount=x.get('amount',0); assert e['payer']!=e['payee'] and e['currency']=='EUR' and e['id']==f'master-pair:{i}' and e['closing']>=0 and e['fee']>=0 and e['commission']>=0
    assert e['opening']-e['closing']==e['fee']+e['commission']-(amount if x.get('payee')==e['payer'] else 0); assert e['sellerClosing']-e['sellerOpening']==e['fee']-amount
    if x: assert x['closing']-x['opening']==amount and 0<=amount<=e['fee']
rows=[]; total=collections.Counter()
for f,r in zip(s['financeYears'],d['reports']):
    season=f['season']; ev=sorted((e for e in cash.values() if e['season']==season),key=lambda e:e['id']); legs=collections.Counter();
    for e in ev: legs.update(e['legs'])
    total.update(legs); net=sum(legs.values()); assert net==ev[-1]['closing']-ev[0]['opening']; assert ev[-1]['closing']==round(f['budget']*100)
    rev=sum(max(0,legs[k]) for k in ['tickets','sponsor','tv','eu','parachute']); cost=-sum(min(0,legs[k]) for k in ['wages','upkeep','travel','interest','tax','commercial','agent']); annual=round((f['revenue']-f['costs']-f['owner']+f['transfer']-f['capex']+f['equity'])*100)
    rows.append({'season':season,'events':len(ev),'opening':ev[0]['opening']/100,'closing':ev[-1]['closing']/100,'net':net/100,'legs':{k:v/100 for k,v in legs.items()},'annualRevenue':f['revenue'],'annualCosts':f['costs'],'journalRevenue':rev/100,'journalCosts':cost/100,'annualResidual':(net-annual)/100,'debt':f['debt27'],'payrollResidual':f['wages']-sum(f['wageSplit27'].values()),'domesticResidual':f['masterDomestic21']['total']-sum(f['masterDomestic21']['parts'].values())})
assert cash[max(cash)]['closing']==round(s['club']['budget']*100)
j=s['masterJournal21']; clubs=[t for t in s['teams']+s['foreign'] if t['id']!=0];
result={'checkpoints':checks,'cashEvents':len(cash),'pairEventsRecovered':len(pairs),'pairEventsTotal':j['count'],'pairFeesTotal':j['fees']/100,'pairCommissionsTotal':j['commissions']/100,'pairFeesRecovered':sum(e['fee'] for e in pairs.values())/100,'pairCommissionsRecovered':sum(e['commission'] for e in pairs.values())/100,'totalLegs':{k:v/100 for k,v in total.items()},'seasons':rows,'aiClubs':len(clubs),'negativeCashClubs':sum(t['money']<0 for t in clubs),'aiCash':sum(t['money'] for t in clubs),'aiDebt':sum(t.get('debt',0) or 0 for t in clubs)}
print(json.dumps(result,indent=2,ensure_ascii=False))
