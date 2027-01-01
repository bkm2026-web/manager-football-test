"""Frozen guardrails evaluated for both contextual-chance modes."""
import json,pathlib,sys
p=pathlib.Path(sys.argv[1]);phase=sys.argv[2];s=json.loads((p/'summary.json').read_text())[phase]['groups'];crit=json.loads((p/'acceptance-criteria.json').read_text());g=crit['gates'];result=[]
for ctx in [0,1]:
 a=s[f'baseline-ctx{ctx}']
 for v in crit['candidateOrder']:
  if f'{v}-ctx{ctx}' not in s:continue
  b=s[f'{v}-ctx{ctx}'];assert a['matches']==b['matches']
  tests={'draw':b['drawPct']-a['drawPct']<=g['drawIncreasePp'],'zero':b['zeroPct']-a['zeroPct']<=g['zeroIncreasePp'],'goals':abs(b['goalsPerMatch']-a['goalsPerMatch'])<=g['goalsAbsoluteChange'],'transition':a['transitionShotPct']-b['transitionShotPct']<=g['transitionShotDecreasePp'],'entries':a['entriesPerMatch']-b['entriesPerMatch']<=g['entriesDecreasePerMatch'],'firstScorerLoss':a['firstScorerLossPct']-b['firstScorerLossPct']<=g['firstScorerLossDecreasePp'],'halfLeaderLoss':a['htLeaderLossPct']-b['htLeaderLossPct']<=g['htLeaderLossDecreasePp'],'cover':a['cover']-b['cover']<=g['localCoverDecrease']}
  if v=='keeper-return':
   t=crit['keeperComponent'];tests.update(short=b['gkShortShare']>=t['gkShortMinPct'],medium=b['gkMediumShare']>=t['gkMediumMinPct'],gkPass=b['gkPassPct']-a['gkPassPct']>=t['gkPassImprovementPp'],returns=t['returnMinPerMatch']<=b['gkReturnPerMatch']<=t['returnMaxPerMatch'])
  else:
   t=crit['compactComponent'];tests.update(compactDefMid=a['defMidGap']-b['defMidGap']>=t['defMidGapReductionMin'],compactMidFwd=a['midFwdGap']-b['midFwdGap']>=t['midFwdGapReductionMin'])
  row={'phase':phase,'context':ctx,'variant':v,'matchesEach':a['matches'],'checks':tests,'pass':all(tests.values())};result.append(row);print(row)
(p/f'{phase}-gates.json').write_text(json.dumps(result,indent=2)+'\n')
