"""Synthetic geometry and read-only inspector tests. NOT a game regression."""
import os, json
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
CSS=(ROOT/'css/mfw-cx-cumulative.css').read_text()
JS=(ROOT/'tests/mfw-cx/mfw-cx-audit.js').read_text()
BASE='''<style>html,body{margin:0;background:#142533;color:#e9f1f5;font:14px Arial}*{box-sizing:border-box}main{padding:6px;max-width:100%}button{font:inherit;color:inherit;background:#203d49;border:1px solid #6a8691;min-height:64px;min-width:80px;padding:12px;width:100%}h1{font-size:16px;margin:2px 0}header{padding:4px}aside{width:120px;max-width:38%;flex:none}section{min-width:0;flex:1}.shell{display:flex;gap:4px}.active{color:#d5fa69}html{--mfw-cx-outline:#56717d;--mfw-cx-accent:#a8e967;--mfw-cx-active:#193d36;--mfw-cx-active-text:#c6ff8c;--mfw-cx-primary:#70db69;--mfw-cx-primary-text:#142533}</style>'''
def button(label,role='action',extra=''):
 return f'<button data-mfw-cx-role="{role}" data-mfw-cx-face="on" {extra}><span data-mfw-cx-role="face">{label}</span></button>'
def page_html(lang,view):
 words={'en':['Back','Filters & sort','Analysis','Team','Club story','Cash & due date','Transactions','Continue 10′','To half-time','Simulate full match','Squad','Match'], 'ro':['Înapoi','Filtre și sortare','Analiză','Echipă','Istoria clubului','Disponibil și scadență','Tranzacții','Continuă 10′','Până la pauză','Simulează tot meciul','Lot','Meci']}[lang]
 brand='<header><span data-mfw-cx-brand><strong data-mfw-cx-brand-mark>MFW</strong><span data-mfw-cx-brand-name>Manager Football World</span></span></header>'
 if view=='squad':
  body=f'<h1>{words[10]}</h1><div class="shell"><aside data-mfw-cx-role="section-menu">'+''.join(button(x,'nav-item','aria-current="page"' if i==0 else '') for i,x in enumerate(words[4:7]))+'</aside><section><div data-mfw-cx-role="toolbar">'+''.join(button(x,extra='id="filter"' if i==0 else '') for i,x in enumerate(words[1:4]))+'</div>'+''.join(f'<div data-mfw-cx-role="static-row">Player {i} · 52</div>' for i in range(3))+'</section></div>'
 elif view=='match':
  body=f'<h1>{words[11]}</h1><div data-mfw-cx-role="detail-header">'+button(words[0],extra='id="filter"')+'</div><div data-mfw-cx-role="info">5′ · 0–0 · 99%</div><div data-mfw-cx-role="match-actions">'+button(words[7],'primary')+button(words[8])+button(words[9])+'</div>'
 elif view=='calendar':
  labels=['Domestic','Continental','World','Calendar','Explore'] if lang=='en' else ['Intern','Continental','Mondial','Calendar','Explorează']
  body='<h1>Calendar</h1><div data-mfw-cx-role="tabs">'+''.join(button(x,'tab', 'aria-selected="true"' if i==3 else '') for i,x in enumerate(labels))+'</div>'
  body+='<div data-mfw-cx-role="toolbar">'+button('Full season' if lang=='en' else 'Sezon complet',extra='id="filter"')+'<select data-mfw-cx-role="select" aria-label="Season"><option>S1</option></select></div>'
  body+='<div data-mfw-cx-role="calendar-cards">'+''.join('<article data-mfw-cx-role="info">'+x+'<div data-mfw-cx-role="toolbar">'+button(y)+'</div></article>' for x,y in ([('Transfer window','Market'),('Financial due date','Review due date'),('Contracts due','Review contracts')] if lang=='en' else [('Perioada transferurilor','Piață'),('Scadență financiară','Vezi scadența'),('Contracte expiră','Vezi contractele')]))+'</div>'
 elif view=='club-detail':
  title='Club identity' if lang=='en' else 'Identitatea clubului'
  body=f'<div data-mfw-cx-layout="detail" style="height:220px"><div data-mfw-cx-role="detail-header">'+button(words[0],extra='id="filter"')+f'<h1>{title}</h1></div><div class="shell" data-mfw-cx-role="scroll"><aside data-mfw-cx-role="nav-panel" data-mfw-cx-panel="compact"><div data-mfw-cx-role="section-menu">'+button(words[4],'nav-item')+button(words[5],'nav-item')+'</div></aside><section><div data-mfw-cx-role="empty-state">'+('No projects started' if lang=='en' else 'Niciun proiect început')+'</div><table data-mfw-cx-table="interactive"><tr data-mfw-cx-role="action-row"><td>Player</td><td>'+button('Profile' if lang=='en' else 'Profil')+'</td></tr></table></section></div></div>'
 return f'<!doctype html><html lang="{lang}" data-mfw-cx="on"><head>{BASE}<style>{CSS}</style></head><body>{brand}<main data-mfw-cx-view="{view}">{body}</main></body></html>'
results=[]
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage'])
 for w,h in [(360,800),(732,292),(844,390)]:
  for lang in ['ro','en']:
   for view in ['squad','match','calendar','club-detail']:
    page=browser.new_page(viewport={'width':w,'height':h})
    page.set_content(page_html(lang,view),wait_until='domcontentloaded')
    page.add_script_tag(content=JS)
    page.evaluate('window.clicks=0;document.querySelector("#filter").addEventListener("click",()=>window.clicks++)')
    before=page.locator('body').inner_html()
    r=page.evaluate('(meta)=>MFWCxAudit.capture(meta)',{'route':view,'state':'fixture','language':lang,'theme':'synthetic'})
    assert before==page.locator('body').inner_html(), 'audit mutated body'
    assert not r['issues'], (view,lang,w,r['issues'])
    if view=='calendar':
     tabs=page.locator('[data-mfw-cx-role=tab]').evaluate_all('(xs)=>xs.map(x=>({w:x.getBoundingClientRect().width,face:x.firstElementChild.getBoundingClientRect().width}))')
     assert all(x['w']<150 and x['w']>=44 and x['face']<=x['w'] for x in tabs),tabs
    sizes=page.locator('[data-mfw-cx-role="face"]').evaluate_all('(xs)=>xs.map(x=>({face:x.getBoundingClientRect().height,hit:x.parentElement.getBoundingClientRect().height}))')
    assert all(x['hit']>=44 and x['face']<=x['hit'] for x in sizes), sizes
    page.locator('#filter').click(); assert page.evaluate('window.clicks')==1
    page.evaluate('document.documentElement.removeAttribute("data-mfw-cx")')
    assert page.locator('#filter').bounding_box()['height']>=64,'opt out failed'
    results.append({'view':view,'lang':lang,'viewport':[w,h],'status':'PASS','minTargetHeight':min(x['hit'] for x in sizes),'maxFaceHeight':max(x['face'] for x in sizes)})
    page.close()
 # Negative test: brand/title missing, unlabeled small control, document overflow,
 # explicit mapping missing; must detect but not mutate/hide/click.
 page=browser.new_page(viewport={'width':360,'height':800})
 page.set_content('<html><body><div style="width:600px"><button style="width:20px;height:20px"></button></div></body></html>')
 page.add_script_tag(content=JS)
 bad=page.evaluate('MFWCxAudit.capture({route:"unknown",state:"negative"})')
 actual={i['code'] for i in bad['issues']}; expected={'UNMAPPED_VIEW','DOCUMENT_OVERFLOW_X','UNLABELED_CONTROL','SMALL_TARGET','FULL_BRAND_NOT_VISIBLE','NO_VISIBLE_TITLE'}
 assert expected.issubset(actual), actual
 page.close();browser.close()
report={'scope':'synthetic fixtures only; four layouts, one demonstration palette, no actual game/phone/native storage','configurations':results,'passed':len(results),'negative_test':{'status':'PASS','detected':sorted(actual)}}
path=Path(os.environ.get('MFW_CX_QA_REPORT',ROOT/'docs/mfw-cx/qa/QA-CUMULATIV.json'));path.write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n');print(json.dumps({'passed':len(results),'negative_test':'PASS','report':str(path)}))
