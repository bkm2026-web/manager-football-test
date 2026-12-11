"""Summarize R25.10.20 audit, with pooled denominators and keeper/transition diagnostics."""
import collections, json, pathlib, sys
root=pathlib.Path(sys.argv[1]);out=pathlib.Path(sys.argv[2])
def summary(rows):
 n=len(rows);assert n
 sums=collections.Counter();
 for r in rows:
  for k,v in r.items():
   if isinstance(v,(int,float)) and not isinstance(v,bool):sums[k]+=v
 def pct(a,b):return 100*a/b if b else None
 def ratio(a,b):return a/b if b else None
 def frac(a,b):return pct(sums[a],sums[b])
 def observed(k):return sums[k] if all(k in r for r in rows) else None
 leader=[r for r in rows if r['htH']!=r['htA']];first=[r for r in rows if r['first']];strong=[r for r in rows if abs(r['homeQuality']-r['awayQuality'])>=5]
 return dict(finalPassPerMatch=ratio(sums['finalPass'],n),finalPassPct=frac('finalOk','finalPass'),finalBlockedPct=frac('finalBlocked','finalPass'),finalForwardPerMatch=ratio(sums['finalForward'],n),finalShotsPerMatch=ratio(sums['finalThirdShots'],n),finalShotAfterPassPct=frac('finalShotAfterPass','finalThirdShots'),matches=n,goalsPerMatch=ratio(sums['h']+sums['a'],n),drawPct=pct(sum(r['h']==r['a'] for r in rows),n),zeroPct=pct(sum(r['h']==r['a']==0 for r in rows),n),homeWinPct=pct(sum(r['h']>r['a'] for r in rows),n),awayWinPct=pct(sum(r['h']<r['a'] for r in rows),n),threeGoalMarginPct=pct(sum(abs(r['h']-r['a'])>=3 for r in rows),n),firstScorerLossPct=pct(sum(r['h']<r['a'] if r['first']=='home' else r['a']<r['h'] for r in first),len(first)),htLeaderLossPct=pct(sum(r['h']<r['a'] if r['htH']>r['htA'] else r['a']<r['h'] for r in leader),len(leader)),favoriteLossPct=pct(sum(r['h']<r['a'] if r['homeQuality']>r['awayQuality'] else r['a']<r['h'] for r in strong),len(strong)),favoriteN=len(strong),openShotsPerMatch=ratio(sums['shots'],n),allShotsPerMatch=ratio(sums['shots']+sums['setPieceShots'],n),openXgPerShot=ratio(sums['xgMilli'],1000*sums['shots']),midPassPerMatch=ratio(sums['midPass'],n),midShareOfPasses=frac('midPass','pass'),midPassPct=frac('midPassOk','midPass'),midForwardPct=frac('midForwardOk','midForward'),midToFwdPerMatch=ratio(sums['midToFwd'],n),midToFwdCompletionPct=frac('midToFwdOk','midToFwd'),midInShotPossessionPct=frac('shotsAfterMidPass','shots'),passCompletionPct=frac('passOk','pass'),blockedLanePct=frac('blockedLane','pass'),blockedLaneCompletionPct=frac('blockedLaneOk','blockedLane'),clearLaneCompletionPct=frac('clearLaneOk','clearLane'),forwardPassPct=frac('forward','pass'),ownThirdProgressPct=frac('ownToMiddle','possessionsFromOwnThird'),entriesPerMatch=ratio(sums['entries'],n),turnoversPerMatch=ratio(sums['turnovers'],n),midfieldTurnoverPct=frac('turnoverMiddle','turnovers'),defMidGap=ratio(sums['defMidGapSum'],sums['defMidSamples']),midFwdGap=ratio(sums['midFwdGapSum'],sums['midFwdSamples']),defWidth=ratio(sums['defWidthSum'],sums['defWidthSamples']),cover=ratio(sums['defCoverSum'],sums['samples']),support=ratio(sums['supportSum'],sums['samples']),midSupport=ratio(sums['midSupportSum'],sums['samples']),attackWidth=ratio(sums['attackingWidthSum'],sums['attWidthSamples']),centralShotPct=frac('centralShots','shots'),closeShotPct=frac('closeShots','shots'),pressuredShotPct=frac('pressuredShots','shots'),forwardShotPct=frac('shotsFromFwd','shots'),midShotPct=frac('shotsFromMid','shots'),samples=sums['samples'],passes=sums['pass'],openShots=sums['shots'],gkPassPerMatch=ratio(sums['gkPass'],n),gkPassPct=frac('gkPassOk','gkPass'),gkReturnPerMatch=ratio(sums['gkReturn'],n),gkReturnShare=frac('gkReturn','pass'),gkReturnPct=frac('gkReturnOk','gkReturn'),gkShortShare=frac('gkShortPass','gkPass'),gkSaves=sums['gkSaves'],gkRestarts=sums['gkSaveRestarts'],gkRestartsSame=sums['gkSaveRestartSameSpot'],gkRestartSamePct=frac('gkSaveRestartSameSpot','gkSaveRestarts'),gkDepth=ratio(sums['gkDepthSum'],sums['gkSamples']),transitionPossessions=sums['transitionPossessions'],transitionEntryPct=frac('transitionEntries','transitionPossessions'),transitionShotPct=frac('transitionShots','transitionPossessions'),transitionGoalPct=frac('transitionGoals','transitionPossessions'),transitionTurnoverPct=frac('transitionTurnovers','transitionPossessions'),thirdPlayerPerMatch=ratio(sums['thirdPlayer'],n),thirdPlayerForwardPct=frac('thirdPlayerForward','thirdPlayer'),gkMediumShare=frac('gkMediumPass','gkPass'),gkLongShare=frac('gkLongPass','gkPass'),gkShortCompletion=frac('gkShortOk','gkShortPass'),gkMediumCompletion=frac('gkMediumOk','gkMediumPass'),gkLongCompletion=frac('gkLongOk','gkLongPass'),gkReturnTransition=sums['gkReturnTransition'],gkReturnSafeProgress=sums['gkReturnSafeProgress'],gkReturnSafeLateral=sums['gkReturnSafeLateral'],gkReturnStrictProgress=observed('gkReturnStrictProgress'),gkReturnStrictLateral=observed('gkReturnStrictLateral'),gkReturnPressure135=observed('gkReturnPressure135'),gkReturnPressure150=observed('gkReturnPressure150'),gkReturnV3Progress=observed('gkReturnV3Progress'),gkReturnV3Lateral=observed('gkReturnV3Lateral'),gkReturnUnderPressure=sums['gkReturnUnderPressure'],gkReturns=sums['gkReturn'],gkDistributionForwardPct=frac('gkDistributionForward','gkPass'),defShotsPct=frac('defShots','shots'),transitionFirstForwardPct=frac('transitionFirstForward','transitionFirstPass'),pressClosePct=frac('pressClose','samples'),pressScreenPct=frac('pressScreen','pressClose'))
phases={}
for phase in ['pilot','refined-pilot','holdout','persistent','keeper-persistent','production']:
 p=root/phase
 if not p.exists():continue
 rows=[]
 files=list(p.rglob('*.json'))
 for f in files:
  if phase in ['persistent','keeper-persistent','production'] and f.name!='matches.json':continue
  if phase not in ['persistent','keeper-persistent','production'] and f.name=='configuration.json':continue
  r=json.loads(f.read_text());
  if isinstance(r,list) and r and 'variant' in r[0]:rows.extend(r)
 if not rows:continue
 groups=collections.defaultdict(list)
 for r in rows:
  key=f"{r['variant']}-ctx{int(r['contextual'])}"
  groups[key].append(r);groups[f"{key}/{r['country']}-{r['tier']}"].append(r)
 phases[phase]={'rows':len(rows),'groups':{k:summary(v) for k,v in sorted(groups.items())}}
out.parent.mkdir(parents=True,exist_ok=True);out.write_text(json.dumps(phases,indent=2))
for phase,p in phases.items():
 print('\n'+phase, p['rows']);
 for k,g in p['groups'].items():
  if '/' in k:continue
  print(k, 'n',g['matches'], 'g/m',round(g['goalsPerMatch'],3),'D%',round(g['drawPct'],2),'0%',round(g['zeroPct'],2),'shot',round(g['allShotsPerMatch'],2),'lane%',round(g['blockedLanePct'],2),'MIDpass%',round(g['midShareOfPasses'],2),'MID->FWD',round(g['midToFwdPerMatch'],2),'entries',round(g['entriesPerMatch'],2),'width',round(g['defWidth'],1),'cover',round(g['cover'],2),'close%',round(g['closeShotPct'],2),'support',round(g['support'],2),'gkPass/m',round(g['gkPassPerMatch'],2),'gkReturn/m',round(g['gkReturnPerMatch'],2),'gap',round(g['defMidGap'],1),'transitionShot%',round(g['transitionShotPct'],2))
