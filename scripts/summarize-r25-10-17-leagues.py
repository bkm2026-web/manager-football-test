"""Summarize complete persistent league audits and calibration pilots; standard library only."""
import collections, json, statistics, sys
from pathlib import Path
base=Path(sys.argv[1]); dirs=sorted((base/'runs').glob('*')); matches=[]; seasons=[]; runs=[]
for d in dirs:
    r=json.loads((d/'run.jsonl').read_text().splitlines()[-1]); assert r['status']=='PASS' and r['years']==5
    ms=json.loads((d/'matches.json').read_text()); ss=json.loads((d/'seasons.json').read_text());assert len(ss)==5 and len(ms)==r['matches']==sum(x['matches'] for x in ss)
    matches+=ms; seasons+=ss; runs.append(r)
assert len(runs)==20 and len(seasons)==100 and len({(m['country'],m['seed'],m['season'],m['home'],m['away']) for m in matches})==len(matches)

def summary(rs,ss=()):
    n=len(rs); h=sum(r['h']>r['a'] for r in rs);d=sum(r['h']==r['a'] for r in rs);a=n-h-d;g=sum(r['h']+r['a'] for r in rs);zero=sum(r['h']==r['a']==0 for r in rs)
    first=[r for r in rs if r['first']];fw=sum((r['h']-r['a'])*(1 if r['first']=='home' else -1)>0 for r in first);fd=sum(r['h']==r['a'] for r in first)
    leads=[r for r in rs if r['htH']!=r['htA']];lw=sum((r['htH']-r['htA'])*(r['h']-r['a'])>0 for r in leads);ld=sum(r['h']==r['a'] for r in leads)
    scores=collections.Counter(f'{r["h"]}-{r["a"]}' for r in rs)
    # Pregame form proxy: points per game from prior rounds only; at least 5 matches, gap >= 0.75.
    forms=collections.defaultdict(lambda:[0,0]); fav=win=draw=loss=0
    for r in sorted(rs,key=lambda r:(r['country'],r['seed'],r['season'],r['round'])):
        k=(r['country'],r['seed'],r['season']);hh=forms[k+(r['home'],)];aa=forms[k+(r['away'],)]
        if min(hh[1],aa[1])>=5:
            diff=hh[0]/hh[1]-aa[0]/aa[1]
            if abs(diff)>=.75:
                fav+=1;win+=(r['h']-r['a'])*diff>0;draw+=r['h']==r['a'];loss+=(r['h']-r['a'])*diff<0
        hh[0]+=3 if r['h']>r['a'] else 1 if r['h']==r['a'] else 0;aa[0]+=3 if r['a']>r['h'] else 1 if r['h']==r['a'] else 0;hh[1]+=1;aa[1]+=1
    us=[r for r in rs if 'r23:club' in (r['home'],r['away'])];uw=sum((r['h']-r['a'])*(1 if r['home']=='r23:club' else -1)>0 for r in us);ud=sum(r['h']==r['a'] for r in us)
    return dict(n=n,seasons=len(ss),home=h,draw=d,away=a,goals=g,gpm=g/n,home_goals=sum(r['h'] for r in rs),away_goals=sum(r['a'] for r in rs),zero_zero=zero,draw_pct=100*d/n,home_pct=100*h/n,away_pct=100*a/n,zero_pct=100*zero/n,home_adv_pp=100*(h-a)/n,shots_per_match=statistics.mean(r['shots'] for r in rs),xg_per_match=statistics.mean(r['xg'] for r in rs),mean_abs_final_xi_quality_gap=statistics.mean(abs(r['homeQuality']-r['awayQuality']) for r in rs),score_counts=dict(scores.most_common()),btts=sum(r['h']>0 and r['a']>0 for r in rs),over25=sum(r['h']+r['a']>2 for r in rs),large_margin=sum(abs(r['h']-r['a'])>=3 for r in rs),first_n=len(first),first_win=fw,first_draw=fd,first_loss=len(first)-fw-fd,half_lead_n=len(leads),half_lead_win=lw,half_lead_draw=ld,half_lead_loss=len(leads)-lw-ld,form_fav_n=fav,form_fav_win=win,form_fav_draw=draw,form_fav_loss=loss,manager_n=len(us),manager_win=uw,manager_draw=ud,manager_loss=len(us)-uw-ud,manager_promotions=sum(s['manager']['to']<s['tier'] for s in ss),manager_relegations=sum(s['manager']['to']>s['tier'] for s in ss),manager_titles=sum(s['manager']['rank']==1 for s in ss),all_promotions=sum(sum(m[2]<m[1] for m in s['moved']) for s in ss),all_relegations=sum(sum(m[2]>m[1] for m in s['moved']) for s in ss),youth_matches=sum(s['youthMatches'] for s in ss),managed_cup_matches=sum(s['cupMatches'] for s in ss),champion_ppg_mean=statistics.mean(s['table'][0]['pts']/s['table'][0]['p'] for s in ss) if ss else None,bottom_ppg_mean=statistics.mean(s['table'][-1]['pts']/s['table'][-1]['p'] for s in ss) if ss else None,season_draw_pct_range=[min(100*sum(r['h']==r['a'] for r in rs if (r['country'],r['seed'],r['season'])==(s['country'],s['seed'],s['season']))/s['matches'] for s in ss),max(100*sum(r['h']==r['a'] for r in rs if (r['country'],r['seed'],r['season'])==(s['country'],s['seed'],s['season']))/s['matches'] for s in ss)] if ss else None)

countries=sorted({s['country'] for s in seasons}); tiers=sorted({(s['country'],s['tier']) for s in seasons});
result={'all':summary(matches,seasons),'countries':{c:summary([r for r in matches if r['country']==c],[s for s in seasons if s['country']==c]) for c in countries},'tiers':{f'{c}:{t}':summary([r for r in matches if (r['country'],r['tier'])==(c,t)],[s for s in seasons if (s['country'],s['tier'])==(c,t)]) for c,t in tiers},'season_index':{str(y):summary([r for r in matches if r['season']==y],[s for s in seasons if s['season']==y]) for y in range(1,6)},'run_count':len(runs),'max_compact_bytes':max(s['compactBytes'] for s in seasons),'max_standard_bytes':max(s['saveBytes'] for s in seasons),'run_seconds_sum':sum(r['elapsedMs'] for r in runs)/1000}
pilots={}
for variant in ['decision','quality']:
    d=base/'pilots'/variant
    if not d.exists():continue
    cand=[];baseline=[];by={}
    for sub in sorted(d.glob('*')):
        rr=json.loads((sub/'run.jsonl').read_text().splitlines()[-1]);assert rr['status']=='PASS'
        r=json.loads((sub/'matches.json').read_text());b=[v for v in matches if v['country']==rr['country'] and v['seed']==rr['seed'] and v['season']==1];assert len(r)==len(b)
        cand+=r;baseline+=b;by[rr['country']]={'baseline':summary(b),'candidate':summary(r)}
    assert len(by)==5
    pilots[variant]={'baseline':summary(baseline),'candidate':summary(cand),'countries':by}
result['pilots']=pilots
(base/'summary.json').write_text(json.dumps(result,indent=2),encoding='utf-8')
for k,v in [('all',result['all']),*result['countries'].items(),*result['tiers'].items()]:print(k,v['seasons'],v['n'],round(v['gpm'],3),round(v['draw_pct'],2),round(v['zero_pct'],2),round(v['home_pct'],2),round(v['away_pct'],2),round(100*v['half_lead_win']/v['half_lead_n'],2))
