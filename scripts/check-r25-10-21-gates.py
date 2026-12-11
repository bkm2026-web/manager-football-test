"""Evaluate frozen engineering guardrails. No target is used to change a score."""
import json,pathlib,sys
root=pathlib.Path(sys.argv[1]);s=json.loads((root/'summary.json').read_text());rules=json.loads((root/'acceptance-criteria.json').read_text());v=rules['candidate'];c=rules['criteria'];out=[]
for phase in ['holdout','persistent']:
 g=s[phase]['groups']
 for key,b in g.items():
  if not key.startswith('baseline-'):continue
  tag=key.removeprefix('baseline-');a=g[v+'-'+tag];old=g.get('team-gk-refined-'+tag)
  assert a['matches']==b['matches'];tests=[]
  def gate(name,val,limit,op):
   ok=val<=limit+1e-10 if op=='max' else val+1e-10>=limit
   tests.append({'metric':name,'value':val,'threshold':limit,'comparison':op,'pass':ok})
  gate('draw_delta_pp',a['drawPct']-b['drawPct'],c['pooledDrawIncreaseMaxPercentagePoints'],'max')
  gate('zero_delta_pp',a['zeroPct']-b['zeroPct'],c['pooledZeroZeroIncreaseMaxPercentagePoints'],'max')
  gate('goal_abs_delta',abs(a['goalsPerMatch']-b['goalsPerMatch']),c['pooledGoalsPerMatchChangeMaxAbsolute'],'max')
  gate('transition_shot_delta_pp',a['transitionShotPct']-b['transitionShotPct'],-c['pooledTransitionShotDecreaseMaxPercentagePoints'],'min')
  gate('cover_ratio',a['cover']/b['cover'],c['localCoverMinimumRatioToBaseline'],'min')
  gate('keeper_pass_delta_pp',a['gkPassPct']-b['gkPassPct'],0,'min')
  gate('keeper_min_band_share',min(a['gkShortShare'],a['gkMediumShare'],a['gkLongShare']),1e-8,'min')
  if old and old['gkReturnPerMatch']>0:gate('keeper_return_reduction_vs_team_gk',1-a['gkReturnPerMatch']/old['gkReturnPerMatch'],c['keeperReturnReductionMinimumVersusTeamGK'],'min')
  out.append({'phase':phase,'group':tag,'matchesPerVariant':b['matches'],'tests':tests,'pass':all(t['pass'] for t in tests)})
assert out
result={'candidate':v,'status':'PASS' if all(r['pass'] for r in out) else 'HOLD','groups':out,'note':'No Team-GK control in persistent careers; its return reduction is assessed on paired holdout. Small cohort rates are descriptive, not statistical certification.'}
(root/'acceptance-results.json').write_text(json.dumps(result,indent=2));print(result['status']);
for r in out:
 if not r['pass']:print(r['phase'],r['group'],[(t['metric'],round(t['value'],3),t['threshold']) for t in r['tests'] if not t['pass']])
