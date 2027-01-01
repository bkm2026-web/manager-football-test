"""Summarize raw audit CSV; standard library only. Usage: python summarize.py matches.csv summary.json."""
import csv, json, sys, collections, statistics
from pathlib import Path
rows=list(csv.DictReader(open(sys.argv[1], encoding='utf-8', newline='')))
for r in rows:
    for key in ['index','seed','hg','ag','hshots','ashots','hsubs','asubs','htg','atg','hred','ared','hinj','ainj']:
        r[key]=int(r[key])
    for key in ['homeSkill','awaySkill','homeEnergy','awayEnergy','hxg','axg']:
        r[key]=float(r[key])
assert len(rows)==len({r['seed'] for r in rows}) and len(rows) in (2000,10000)

def summarize(rs):
    n=len(rs); h=[r['hg'] for r in rs]; a=[r['ag'] for r in rs]
    hdist=collections.Counter(h); adist=collections.Counter(a)
    lead=[r for r in rs if r['htg']!=r['atg']]; first=[r for r in rs if r['first']]
    scores=collections.Counter(f'{r["hg"]}-{r["ag"]}' for r in rs)
    fav=[r for r in rs if r['homeSkill']!=r['awaySkill']]
    return dict(n=n,home_wins=sum(i>j for i,j in zip(h,a)),draws=sum(i==j for i,j in zip(h,a)),away_wins=sum(i<j for i,j in zip(h,a)),goals=sum(h)+sum(a),goals_per_match=(sum(h)+sum(a))/n,shots_per_match=sum(r['hshots']+r['ashots'] for r in rs)/n,xg_per_match=sum(r['hxg']+r['axg'] for r in rs)/n,draw_rate=sum(i==j for i,j in zip(h,a))/n,score_counts=dict(scores.most_common()),independent_marginal_draw_rate=sum(hdist[k]*adist[k] for k in hdist)/n**2,goal_correlation=statistics.correlation(h,a),mean_abs_quality_gap=sum(abs(r['homeSkill']-r['awaySkill']) for r in rs)/n,home_subs=sum(r['hsubs'] for r in rs)/n,away_subs=sum(r['asubs'] for r in rs)/n,manager_subs=sum(r['hsubs'] if r['managed']=='home' else r['asubs'] for r in rs)/n,opponent_subs=sum(r['asubs'] if r['managed']=='home' else r['hsubs'] for r in rs)/n,first_goal={'n':len(first),'wins':sum((r['hg']>r['ag'] if r['first']=='home' else r['ag']>r['hg']) for r in first),'draws':sum(r['hg']==r['ag'] for r in first)},half_time_leader={'n':len(lead),'wins':sum((r['htg']-r['atg'])*(r['hg']-r['ag'])>0 for r in lead),'draws':sum(r['hg']==r['ag'] for r in lead)},favorites={'n':len(fav),'wins':sum((r['homeSkill']-r['awaySkill'])*(r['hg']-r['ag'])>0 for r in fav),'draws':sum(r['hg']==r['ag'] for r in fav)})
cohorts={name:summarize([r for r in rows if r['cohort']==name]) for name in dict.fromkeys(r['cohort'] for r in rows)}
gen=[r for r in rows if r['country']]
result={'all':summarize(rows),'cohorts':cohorts,'generated':summarize(gen),'generated_tiers':{f'{c}:{t}':summarize([r for r in gen if r['country']==c and r['tier']==t]) for c,t in sorted({(r['country'],r['tier']) for r in gen})},'tactical_pairs':{f'{h} vs {a}':summarize([r for r in rows if r['cohort']=='tactics' and r['homeFormation']==h and r['awayFormation']==a]) for h,a in sorted({(r['homeFormation'],r['awayFormation']) for r in rows if r['cohort']=='tactics'})}}
Path(sys.argv[2]).write_text(json.dumps(result, indent=2),encoding='utf-8')
