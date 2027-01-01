import json,pathlib,sys
p=pathlib.Path(sys.argv[1]);phase=sys.argv[2];s=json.loads((p/'summary.json').read_text())[phase]['groups'];crit=json.loads((p/('keeper-persistent-criteria.json' if phase=='keeper-persistent' else 'acceptance-criteria.json')).read_text());g=crit['gates'];result=[]
for ctx in [0,1]:
 a=s[f'baseline-ctx{ctx}']
 for v in crit['candidateOrder']:
  if f'{v}-ctx{ctx}' not in s:continue
  b=s[f'{v}-ctx{ctx}'];assert a['matches']==b['matches']
  tests={'draw':b['drawPct']-a['drawPct']<=g['drawIncreasePp'],'zero':b['zeroPct']-a['zeroPct']<=g['zeroIncreasePp'],'goals':abs(b['goalsPerMatch']-a['goalsPerMatch'])<=g['goalsAbsoluteChange'],'transition':a['transitionShotPct']-b['transitionShotPct']<=g['transitionShotDecreasePp'],'entries':a['entriesPerMatch']-b['entriesPerMatch']<=g['entriesDecreasePerMatch'],'firstScorerLoss':a['firstScorerLossPct']-b['firstScorerLossPct']<=g['firstScorerLossDecreasePp'],'halfLeaderLoss':a['htLeaderLossPct']-b['htLeaderLossPct']<=g['htLeaderLossDecreasePp'],'cover':a['cover']-b['cover']<=g['localCoverDecrease'],'margin':b['threeGoalMarginPct']-a['threeGoalMarginPct']<=g['threeGoalMarginIncreasePp']}
  if v=='attack-lane':
   t=crit['attackComponent'];tests.update(forward=b['finalForwardPerMatch']-a['finalForwardPerMatch']>=t['finalForwardIncreaseMin'],finalBlocked=b['finalBlockedPct']-a['finalBlockedPct']<=t['finalBlockedIncreasePp'],overallBlocked=b['blockedLanePct']-a['blockedLanePct']<=t['overallBlockedIncreasePp'],finalCompletion=a['finalPassPct']-b['finalPassPct']<=t['finalCompletionDecreasePp'],finalShots=a['finalShotsPerMatch']-b['finalShotsPerMatch']<=t['finalShotsDecreasePerMatch'])
  elif v=='lane':
   t=crit['laneComponent'];tests.update(finalBlocked=a['finalBlockedPct']-b['finalBlockedPct']>=t['finalBlockedReductionMinPp'],forward=a['finalForwardPerMatch']-b['finalForwardPerMatch']<=t['finalForwardDecreasePerMatch'],finalCompletion=a['finalPassPct']-b['finalPassPct']<=t['finalCompletionDecreasePp'],finalShots=a['finalShotsPerMatch']-b['finalShotsPerMatch']<=t['finalShotsDecreasePerMatch'])
  else:
   t=crit['keeperComponent'];tests.update(short=b['gkShortShare']>=t['gkShortMinPct'],medium=b['gkMediumShare']>=t['gkMediumMinPct'],gkPass=b['gkPassPct']-a['gkPassPct']>=t['gkPassImprovementPp'],forward=a['finalForwardPerMatch']-b['finalForwardPerMatch']<=t['finalForwardDecreasePerMatch'],finalShots=a['finalShotsPerMatch']-b['finalShotsPerMatch']<=t['finalShotsDecreasePerMatch'])
  row={'phase':phase,'context':ctx,'variant':v,'matchesEach':a['matches'],'checks':tests,'pass':all(tests.values())};result.append(row);print(row)
(p/f'{phase}-gates.json').write_text(json.dumps(result,indent=2)+'\n')
