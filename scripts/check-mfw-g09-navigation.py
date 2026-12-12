"""G09: distinguish authorised legacy adoption on open from read-only navigation.

Full application scripts in the existing isolated-browser harness; synthetic
localStorage, not a native IDB proof. No sporting/destructive command is used.
"""
import argparse
import hashlib
import importlib.util
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser(description=__doc__)
ap.add_argument('root', type=Path)
ap.add_argument('report', type=Path)
a = ap.parse_args()
root, out = a.root.resolve(), a.report.resolve()
out.parent.mkdir(parents=True, exist_ok=True)
spec = importlib.util.spec_from_file_location('helpers', root / 'scripts/check-r25-10-3-2-ui-browser.py')
h = importlib.util.module_from_spec(spec)
spec.loader.exec_module(h)
report = {'status':'RUNNING','scope':'two isolated fixture types, RO/EN, three slots; no native storage or physical claim',
          'cases':[], 'errors':[], 'pageErrors':[]}
def persist():
    out.write_text(json.dumps(report, ensure_ascii=False, indent=2)+'\n')
def slots(p):
    return p.evaluate('keys=>keys.map(k=>localStorage.getItem(k))', h.SLOT_KEYS)
def digest(raw):
    if raw is None:
        return None
    envelope=json.loads(raw)
    payload=json.loads(envelope['payload'])
    return dict(sha256=hashlib.sha256(raw.encode()).hexdigest(),format=envelope['format'],
                revision=payload.get('rev'),season=payload.get('season'),
                unified=payload.get('unifiedMatchVersion'))
def inspect(row, p, phase, expected):
    actual=slots(p)
    result=dict(phase=phase, slots=[digest(x) for x in actual],
                unchanged=actual==expected, changedSlots=[i+1 for i,(x,y) in enumerate(zip(actual,expected)) if x!=y])
    row['steps'].append(result)
    persist()
    if actual!=expected:
        raise AssertionError(f'{phase}: slot bytes differ; changed slots {result["changedSlots"]}')
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'), args=['--no-sandbox'])
        report['browser']=browser.version
        for lang in ('ro','en'):
            for fixture_type in ('legacy','current'):
                row=dict(lang=lang,fixture=fixture_type,steps=[],status='RUNNING')
                report['cases'].append(row)
                ctx=browser.new_context(viewport={'width':844,'height':390},is_mobile=True,has_touch=True,
                                        service_workers='block',reduced_motion='reduce')
                ctx.route('**/*',lambda route:route.abort())
                try:
                    p=h.boot(ctx,root,report['pageErrors'],{'mf.global.language.v1':lang,'mf.interface.theme.v1':'compact'})
                    expected=p.evaluate("""([keys,kind])=>{
                        const C=MFR23Career, opts={country:'ROU',manager:'QA Manager',name:'BKM QA',seed:42,color:'#b6f34c',
                        clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,
                        registrationVersion:1,balanceVersion:1,basicEdition:1,advancedDefaults:true};
                        const make=o=>kind==='legacy'?C.create(o):C.createCurrent(o);
                        const states=[make(opts),make({...opts,name:'FC Second QA',seed:73}),make({...opts,name:'FC Third QA',seed:91})];
                        const before=states.map(C.pack);
                        keys.forEach((k,i)=>localStorage.setItem(k,before[i]));
                        const prepared=C.prepareCurrent(C.unpack(before[0]));
                        const after=[C.pack(prepared),before[1],before[2]];
                        window.dispatchEvent(new StorageEvent('storage',{key:null}));
                        return {before,after};
                    }""",[h.SLOT_KEYS,fixture_type])
                    row['before']=[digest(x) for x in expected['before']]
                    row['expectedAfterOpen']=[digest(x) for x in expected['after']]
                    row['adoptionExpected']=expected['before']!=expected['after']
                    if fixture_type=='current':
                        assert not row['adoptionExpected'], 'current fixture unexpectedly needs adoption'
                    inspect(row,p,'seeded',expected['before'])
                    p.locator('#r23-entry [data-r23-manage-slot="1"]').click()
                    p.locator('[data-r251032-pages="manage"]').wait_for(state='visible')
                    inspect(row,p,'manage-open',expected['before'])
                    for b in p.locator('[data-r251032-pages="manage"] [data-r251032-page-button]').all():
                        b.click()
                        inspect(row,p,'manage-page',expected['before'])
                    p.locator('#r23-panel .r23-top [data-r23-act="close"]').click()
                    p.locator('#r23-entry [data-r23-slot="1"]').click()
                    p.locator('.r251032-career-rail').wait_for(state='visible')
                    inspect(row,p,'career-open',expected['after'])
                    for route in ('home','squad','market','finance','table','club','messages','match','home'):
                        p.locator(f'.r251032-career-rail [data-r23-tab="{route}"]').click()
                        p.locator(f'.r251032-shell > [data-r2482-screen="{route}"]').wait_for(state='visible')
                        inspect(row,p,'navigate-'+route,expected['after'])
                    p.locator('.r251032-career-rail [data-r23-act="close"]').click()
                    p.locator('#r23-entry [data-r23-slot="1"]').wait_for(state='visible')
                    inspect(row,p,'close',expected['after'])
                    p.locator('#r23-entry [data-r23-slot="1"]').click()
                    p.locator('.r251032-career-rail').wait_for(state='visible')
                    inspect(row,p,'reopen-idempotent',expected['after'])
                    row['status']='PASS'
                except Exception as e:
                    row['status']='FAIL'
                    row['error']=str(e)
                    report['errors'].append(dict(lang=lang,fixture=fixture_type,error=str(e)))
                finally:
                    ctx.close()
                    persist()
                    print(json.dumps({'lang':lang,'fixture':fixture_type,'status':row['status'],
                        'adoptionExpected':row.get('adoptionExpected'),'steps':len(row['steps']),
                        'error':row.get('error')},ensure_ascii=False),flush=True)
        browser.close()
    report['status']='PASS' if len(report['cases'])==4 and not report['errors'] and not report['pageErrors'] else 'FAIL'
finally:
    persist()
raise SystemExit(0 if report['status']=='PASS' else 1)
