"""Evaluate frozen aggregate guardrails. No coefficient fitting or score adjustment."""
import json,pathlib,sys
p=pathlib.Path(sys.argv[1]);s=json.loads((p/'summary.json').read_text());limits=json.loads((p/'acceptance-criteria.json').read_text())['criteria'];results=[]
for phase in ('holdout','persistent'):
 for ctx in (0,1):
  x=s[phase]['groups'];a=x[f'baseline-ctx{ctx}']
  for v in (['combined','def','gk'] if phase=='holdout' else ['combined']):
   b=x[f'{v}-ctx{ctx}']; assert a['matches']==b['matches']
   tests={
    'draws':b['drawPct']-a['drawPct']<=limits['pooledDrawIncreaseMaxPp'],
    'zeroZero':b['zeroPct']-a['zeroPct']<=limits['pooledZeroIncreaseMaxPp'],
    'goals':abs(b['goalsPerMatch']-a['goalsPerMatch'])<=limits['pooledGoalsChangeMax'],
    'transitionShots':a['transitionShotPct']-b['transitionShotPct']<=limits['pooledTransitionShotDecreaseMaxPp'],
    'entries':a['entriesPerMatch']-b['entriesPerMatch']<=limits['pooledEntriesDecreaseMaxPerMatch'],
    'componentImprovement': (b['blockedLanePct']<a['blockedLanePct'] and b['midShareOfPasses']>a['midShareOfPasses']) if v!='gk' else ((b['gkShortShare']+b['gkMediumShare']>a['gkShortShare']+a['gkMediumShare']) and b['gkPassPct']>=a['gkPassPct']-2)
   }
   results.append({'phase':phase,'context':ctx,'variant':v,'matchesEach':a['matches'],'checks':tests,'pass':all(tests.values())});print(phase,ctx,v,all(tests.values()),tests)
assert all(r['pass'] for r in results if r['variant']=='combined');(p/'acceptance-results.json').write_text(json.dumps({'status':'PASS combined aggregate gates','results':results,'scope':'opt-in only; cohort differences and guardrails do not establish universal balance'},indent=2)+'\n')
