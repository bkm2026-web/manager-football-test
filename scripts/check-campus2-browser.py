"""Campus2: real facility navigation and project completion in isolated Chromium.

Run: python scripts/check-campus2-browser.py . /tmp/mfw-campus2/report.json
Uses the application's declared local scripts/styles and native career commands.
Only test fixtures are seeded. The local artwork is explicitly fulfilled from
disk; other network requests are blocked. No installed-PWA or device claim.
"""
import argparse
import importlib.util
import json
import mimetypes
import os
import traceback
from pathlib import Path
from urllib.parse import urlparse

from playwright.sync_api import sync_playwright, expect
from mfw_cx_navigation import decide, navigate, section


parser = argparse.ArgumentParser()
parser.add_argument('root', type=Path)
parser.add_argument('report', type=Path)
parser.add_argument('--chromium', default=os.environ.get('MF_CHROMIUM'))
parser.add_argument('--smoke', action='store_true')
args = parser.parse_args()
root, output = args.root.resolve(), args.report.resolve()
output.parent.mkdir(parents=True, exist_ok=True)
spec = importlib.util.spec_from_file_location('helpers', root / 'scripts/check-r25-10-3-2-ui-browser.py')
h = importlib.util.module_from_spec(spec)
spec.loader.exec_module(h)
report = {
    'status': 'NOT_RUN', 'profiles': [], 'checks': [], 'pageErrors': [],
    'limits': [
        'Isolated injected runtime with synthetic localStorage and native career commands.',
        'Campus image fulfilled from this checkout; all other network requests blocked.',
        'CSP removed for injection; stability, Drive and cloud-save excluded as in the existing UI harness.',
        'No physical Android, installed PWA, actual IndexedDB upgrade or accessibility-conformance claim.',
    ],
}
browser = None
active_case = None


def persist():
    output.write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')


def passed(message):
    report['checks'].append(message)
    print('PASS', message, flush=True)
    persist()


def checkpoint(name):
    if active_case is not None:
        active_case['phase'] = name
        active_case.setdefault('checkpoints', []).append(name)


def raw(page):
    return page.evaluate('keys => keys.map(k => localStorage.getItem(k))', h.SLOT_KEYS)


def dismiss(page):
    for _ in range(12):
        if not page.locator('dialog[open]').count():
            return
        page.keyboard.press('Escape')
    raise AssertionError('Campus dialog stack did not close')


def boot(context, language, theme):
    def route(request):
        url = urlparse(request.request.url)
        if url.hostname == 'mfw-campus.invalid' and url.path == '/assets/mfw-campus-3d.webp':
            asset = root / 'assets/mfw-campus-3d.webp'
            request.fulfill(body=asset.read_bytes(), content_type=mimetypes.guess_type(asset.name)[0])
        else:
            request.abort()

    context.route('**/*', route)
    page = context.new_page()
    page.set_default_timeout(7000)
    page.on('pageerror', lambda error: report['pageErrors'].append(str(error)))
    html, scripts = h.injected_app(root)
    # Relative <img> URLs need a normal origin even though the app is injected.
    # CSS assets are already data URLs in the shared helper.
    page.set_content(html.replace('<head>', '<head><base href="https://mfw-campus.invalid/">', 1))
    page.evaluate('''initial => {
      for (const key of ['localStorage','sessionStorage']) {
        const values = new Map(Object.entries(key === 'localStorage' ? initial : {}));
        Object.defineProperty(window, key, {value: {
          getItem: k => values.get(String(k)) ?? null,
          setItem: (k,v) => values.set(String(k),String(v)),
          removeItem: k => values.delete(String(k)), clear: () => values.clear(),
          key: i => [...values.keys()][i], get length() { return values.size; }
        }});
      }
    }''', {'mf.global.language.v1': language, 'mf.interface.theme.v1': theme})
    for script in scripts:
        if script not in ('js/stability.js', 'js/cloud-save.js', 'js/drive-config.js'):
            page.add_script_tag(content=(root / script).read_text())
    page.evaluate('() => {noSave=true;state=null;resetNavigation172();render();}')
    return page


def seed(page):
    return page.evaluate('''keys => {
      const C=MFR23Career;
      const fresh=C.createCurrent({country:'AND',manager:'QA Manager',name:'Campus Navigation QA',seed:42,color:'#15803d'});
      let pending=C.commandCurrent(fresh,{type:'club-invest',target:'stadium'});
      pending=C.commandCurrent(pending,{type:'club-invest',target:'coach'});
      let ready=pending,commands=0;
      while(C.clubBasic(ready).advanced.projects.some(p=>!p.ready)){
        ready=C.commandCurrent(ready,C.fixture(ready)?{type:'kickoff',mode:'full'}:{type:'bye'});
        ready=C.commandCurrent(ready,{type:'next'});
        if(++commands>40)throw Error('Campus fixture exceeded its natural-day limit');
      }
      [fresh,pending,ready].forEach((s,i)=>{C.validate(s);localStorage.setItem(keys[i],C.pack(s));});
      window.dispatchEvent(new StorageEvent('storage',{key:null}));
      return {pending:C.clubBasic(pending).advanced.projects,ready:C.clubBasic(ready).advanced.projects};
    }''', h.SLOT_KEYS)


def open_campus(page, slot, method):
    getattr(page.locator(f'#r23-entry [data-r23-slot="{slot}"]'), method)()
    navigate(page, 'club', method)
    section(page, page.locator('[data-r246-club] > .r24112-open'), method)
    campus = page.locator('dialog[open]:has(>.r24112-dialog-content>.r24120-campus-layout)')
    campus.wait_for(state='visible')
    return campus


def close_slot(page, method):
    dismiss(page)
    navigate(page, 'close', method)
    page.locator('#r23-entry').wait_for(state='visible')


def geometry_check(page, campus, decode_image=True):
    # The density adapter normally scans on an 80ms debounce. Execute its public
    # presentation pass deterministically, then paint, so geometry cannot pass
    # just before a delayed navigation scan stretches the image controls.
    page.evaluate('''() => new Promise(resolve => {
      window.MFWUiDensityPass3?.scan();
      requestAnimationFrame(()=>requestAnimationFrame(resolve));
    })''')
    scene = campus.locator('.r24121-campus-scene')
    image = scene.locator('img.mfw-campus-image')
    image.wait_for(state='visible')
    dimensions = image.evaluate('''async (e,decode)=>{
      if(decode)await e.decode();const r=e.getBoundingClientRect();return {
        naturalWidth:e.naturalWidth,naturalHeight:e.naturalHeight,width:r.width,height:r.height,
        fit:getComputedStyle(e).objectFit};
    }''', decode_image)
    if decode_image:
        assert dimensions['naturalWidth'] > 1200 and dimensions['naturalHeight'] > 600, dimensions
        assert abs(dimensions['width']/dimensions['height']-dimensions['naturalWidth']/dimensions['naturalHeight']) < .02, dimensions
    h.in_view(h.geometry(scene), 'campus scene')
    assert scene.evaluate('e=>e.scrollWidth<=e.clientWidth+1 && e.scrollHeight<=e.clientHeight+1'), 'Map overflow would detach labels from buildings'
    markers = campus.locator('.mfw-campus-marker')
    assert markers.count() == 4
    assert scene.locator('.mfw-ax09-overlay').count() == 4
    rectangles = []
    for target in ('stadium', 'academy', 'training', 'medical'):
        marker = campus.locator(f'.mfw-campus-marker[data-facility="{target}"]')
        g = h.geometry(marker)
        h.in_view(g, target+' marker')
        assert g['width'] >= 43.9 and g['height'] >= 43.9, (target, g)
        assert marker.inner_text().strip() and marker.get_attribute('data-tier') in ('1', '2', '3')
        assert marker.get_attribute('data-state') in ('idle', 'building', 'ready')
        overlay = scene.locator(f'.mfw-ax09-overlay[data-facility="{target}"]')
        assert overlay.get_attribute('data-tier') == marker.get_attribute('data-tier')
        assert overlay.get_attribute('data-state') == marker.get_attribute('data-state')
        assert overlay.locator('svg>g').count() == int(marker.get_attribute('data-tier'))
        assert overlay.evaluate("e=>getComputedStyle(e).pointerEvents==='none'")
        rectangles.append({'target': target, **g})
    for i, a in enumerate(rectangles):
        for b in rectangles[i+1:]:
            overlap = min(a['right'],b['right'])-max(a['left'],b['left']) > 1 and min(a['bottom'],b['bottom'])-max(a['top'],b['top']) > 1
            assert not overlap, ('Campus controls overlap', a, b)
    # UAT02: one real launcher per register, directly in the side panel.
    assert campus.locator('.r24120-campus-side > .mfw-campus-actions').count() == 1
    assert campus.locator('.r24120-campus > .mfw-campus-actions').count() == 0
    assert campus.locator('.r24120-campus-side.r251032-section-layout').count() == 0
    assert campus.locator('.r24121-facilities .r24120-campus-object > button').count() == 4
    for action in ('projects', 'staff'):
        control = campus.locator(f'.mfw-campus-action[data-campus-action="{action}"]')
        assert control.count() == 1
        assert campus.locator(f'[data-r259-open="{action}"]').count() == 1
        assert control.get_attribute('data-r259-open') == action
        h.in_view(h.geometry(control), action+' campus action')
        assert h.geometry(control)['height'] >= 43.9
    rail=campus.locator('[data-mfw-campus-rail]')
    if rail.count():
        assert rail.locator('[data-mfw-campus-info]').count()==1
        assert rail.evaluate("""e=>{const r=e.getBoundingClientRect(),map=e.parentElement.querySelector('.r24120-campus').getBoundingClientRect(),items=[...e.querySelectorAll('.mfw-campus-action,.mfw-cx3-campus-row')].filter(n=>n.getClientRects().length&&!n.closest('dialog:not([open])'));return e.scrollHeight<=e.clientHeight+2&&r.right<=map.left+1&&items.length===7&&items.every(n=>{const q=n.getBoundingClientRect();return q.height>=20&&q.left>=r.left-1&&q.right<=r.right+1&&q.top>=r.top-1&&q.bottom<=r.bottom+1;});}"""),'Campus rail scrolls or clips'
    assert page.evaluate('()=>document.scrollingElement.scrollWidth<=innerWidth+2 && document.scrollingElement.scrollTop===0')
    return {'image': dimensions, 'scene': h.geometry(scene), 'markers': rectangles}


def campus_layout_diagnostics(page):
    return page.evaluate('''() => {
      const read=e=>{if(!e)return null;const r=e.getBoundingClientRect(),s=getComputedStyle(e);
        return {tag:e.tagName,class:e.className,data:Object.fromEntries([...e.attributes].filter(a=>a.name.startsWith('data-')).map(a=>[a.name,a.value])),
          rect:{left:r.left,top:r.top,width:r.width,height:r.height,right:r.right,bottom:r.bottom},
          clientWidth:e.clientWidth,clientHeight:e.clientHeight,scrollWidth:e.scrollWidth,scrollHeight:e.scrollHeight,scrollLeft:e.scrollLeft,scrollTop:e.scrollTop,
          style:Object.fromEntries(['display','position','width','height','minWidth','maxWidth','minHeight','maxHeight','left','top','transform','overflow','containerType','padding','gap'].map(k=>[k,s[k]]))};};
      const scene=document.querySelector('.r24121-campus-scene'),image=scene?.querySelector('img');
      return {viewport:read(document.querySelector('.mfw-campus-viewport')),scene:read(scene),
        image:image?{...read(image),complete:image.complete,naturalWidth:image.naturalWidth,naturalHeight:image.naturalHeight,src:image.getAttribute('src')}:null,
        markers:[...document.querySelectorAll('.mfw-campus-marker')].map(read),
        density:window.MFWUiDensityPass3?.status()};
    }''')


def return_to_origin(page, detail, origin, escape=False):
    key = detail.get_attribute('data-r24112-key')
    launcher = origin.get_attribute('data-campus-launcher')
    checkpoint(f'Close {key} via {"Escape" if escape else "Back"}; restore {launcher}')
    if escape:
        page.keyboard.press('Escape')
    else:
        detail.locator(':scope > .r24112-dialog-head button').first.click()
    detail.wait_for(state='hidden')
    # HTML dialog close dispatches a queued event. Await the same focus contract
    # instead of observing the intermediate native focus-restoration step.
    try:
        expect(origin).to_be_focused(timeout=2000)
    except Exception as error:
        diagnostics = page.evaluate('''() => {
          const describe=e=>e?{tag:e.tagName,id:e.id,launcher:e.dataset.campusLauncher,
            facility:e.dataset.facility,action:e.dataset.campusAction,
            text:e.tagName==='BUTTON'?e.textContent.trim().slice(0,120):null,
            dialog:e.closest('dialog')?.dataset.r24112Key}:null;
          return {active:describe(document.activeElement),
            dialogs:[...document.querySelectorAll('dialog[open]')].map(e=>({key:e.dataset.r24112Key,visible:!!e.getClientRects().length})),
            pages:[...document.querySelectorAll('[data-r251032-page]')].map(e=>({id:e.id,page:e.dataset.r251032Page,hidden:e.hidden}))};
        }''')
        diagnostics['expected'] = origin.evaluate('''e=>({launcher:e.dataset.campusLauncher,text:e.textContent.trim().slice(0,120),visible:!!e.getClientRects().length,dialog:e.closest('dialog')?.dataset.r24112Key,ownerOpen:e.closest('dialog')?.open})''')
        diagnostics['closed'] = key
        report.setdefault('focusFailures', []).append(diagnostics)
        raise AssertionError('Focus did not return to the actual campus launcher: '+json.dumps(diagnostics,ensure_ascii=False)) from error


def facility_navigation(page, campus, method):
    for index, target in enumerate(('stadium', 'academy', 'training', 'medical')):
        marker = campus.locator(f'.mfw-campus-marker[data-facility="{target}"]')
        assert marker.get_attribute('data-tier') == '1' and marker.get_attribute('data-state') == 'idle'
        assert 'Basic' in marker.inner_text()
        if method == 'click' and index == 0:
            marker.focus()
            page.keyboard.press('Enter')
        else:
            getattr(marker, method)()
        detail = page.locator(f'dialog[data-r24112-key="club:facility:{target}"][open]')
        detail.wait_for(state='visible')
        assert detail.locator(f'[data-r24121-facility="{target}"]').is_visible()
        comparison = detail.locator(f'[data-ax09-facility="{target}"]')
        assert comparison.locator('[data-ax09-current]').get_attribute('data-ax09-current') == '1'
        assert comparison.locator('[data-ax09-next]').get_attribute('data-ax09-next') == '3'
        if target == 'stadium':
            assert comparison.locator('[data-ax09-occupancy] progress').get_attribute('max') == '500'
            assert '500' in comparison.locator('[data-ax09-current]').inner_text()
            assert '2000' in comparison.locator('[data-ax09-next]').inner_text()
        return_to_origin(page, detail, marker, escape=index % 2 == 1)
    # The alternative list opens the same native dialog and restores focus.
    fallback = campus.locator('.r24120-campus-stadium > button')
    getattr(fallback, method)()
    detail = page.locator('dialog[data-r24112-key="club:facility:stadium"][open]')
    detail.wait_for(state='visible')
    return_to_origin(page, detail, fallback)
    # A single native launcher opens each real register without cloning forms.
    for action in ('staff', 'projects'):
        origin = campus.locator(f'.mfw-campus-action[data-campus-action="{action}"]')
        getattr(origin, method)()
        detail = page.locator(f'dialog[data-r24112-key="club:r259:{action}"][open]')
        detail.wait_for(state='visible')
        assert detail.locator('[data-r259-'+action+']').is_visible()
        return_to_origin(page, detail, origin, escape=action == 'staff')
    # A map facility remains reachable after closing the staff register.
    origin = campus.locator('.mfw-campus-marker[data-facility="training"]')
    getattr(origin, method)()
    detail = page.locator('dialog[data-r24112-key="club:facility:training"][open]')
    detail.wait_for(state='visible')
    return_to_origin(page, detail, origin)


def detail_crosslink(page, campus, target, action, method, escape=False, expected_name=None):
    checkpoint(f'Facility {target} to {action}')
    marker = campus.locator(f'.mfw-campus-marker[data-facility="{target}"]')
    getattr(marker, method)()
    facility = page.locator(f'dialog[data-r24112-key="club:facility:{target}"][open]')
    facility.wait_for(state='visible')
    source = facility.locator(f'[data-campus-{"staff" if action=="staff" else "project"}="{target}"]')
    if expected_name:
        assert expected_name in source.inner_text(), 'Facility shows stale core staff name'
    link = source.locator('button')
    getattr(link, method)()
    destination = page.locator(f'dialog[data-r24112-key="club:r259:{action}"][open]')
    destination.wait_for(state='visible')
    return_to_origin(page, destination, link, escape=escape)
    assert facility.is_visible(), 'Return from '+action+' hid the originating facility'
    assert facility.evaluate('e=>!e.closest("[data-r251032-page]")?.hidden'), 'Originating campus section stayed hidden'
    return_to_origin(page, facility, marker)


def unavailable_image(page, campus, method, name):
    checkpoint('Image unavailable: preserve geometry and facility navigation')
    before = raw(page)
    campus.locator('img.mfw-campus-image').evaluate("e=>{e.src='assets/mfw-campus-missing.webp'}")
    page.wait_for_function("()=>document.querySelector('.r24121-campus-scene')?.hasAttribute('data-image-unavailable')")
    geometry_check(page, campus, decode_image=False)
    assert campus.locator('figcaption').inner_text().strip()
    marker = campus.locator('.mfw-campus-marker[data-facility="medical"]')
    getattr(marker, method)()
    detail = page.locator('dialog[data-r24112-key="club:facility:medical"][open]')
    detail.wait_for(state='visible')
    return_to_origin(page, detail, marker, escape=True)
    assert raw(page) == before
    page.screenshot(path=str(output.parent / (name+'-image-unavailable.png')), animations='disabled')


def project_states(page, method, language, fixture, name):
    checkpoint('Pending project geometry and crosslink')
    before = raw(page)
    campus = open_campus(page, 2, method)
    stadium = campus.locator('.mfw-campus-marker[data-facility="stadium"]')
    assert stadium.get_attribute('data-tier') == '1'
    assert stadium.get_attribute('data-state') == 'building'
    pending = next(p for p in fixture['pending'] if p['target'] == 'stadium')
    assert str(pending['remaining']) in stadium.inner_text()
    geometry_check(page, campus)
    page.screenshot(path=str(output.parent / (name+'-building.png')), animations='disabled')
    detail_crosslink(page, campus, 'stadium', 'projects', method)
    close_slot(page, method)
    assert raw(page) == before

    checkpoint('Ready project geometry and crosslink')
    campus = open_campus(page, 3, method)
    stadium = campus.locator('.mfw-campus-marker[data-facility="stadium"]')
    assert stadium.get_attribute('data-tier') == '1' and stadium.get_attribute('data-state') == 'ready'
    assert ('gata' if language == 'ro' else 'ready') in stadium.inner_text().lower()
    geometry_check(page, campus)
    page.screenshot(path=str(output.parent / (name+'-ready.png')), animations='disabled')
    detail_crosslink(page, campus, 'stadium', 'projects', method, escape=True)
    assert raw(page) == before
    projects = campus.locator('.mfw-campus-action[data-campus-action="projects"]')
    getattr(projects, method)()
    detail = page.locator('dialog[data-r24112-key="club:r259:projects"][open]')
    stadium_project = next(p for p in fixture['ready'] if p['target'] == 'stadium')
    coach_project = next(p for p in fixture['ready'] if p['target'] == 'coach')
    for project in (stadium_project, coach_project):
        facts=detail.locator(f'[data-ax08-project="{project["id"]}"]')
        assert facts.get_attribute('data-progress')=='100'
        assert facts.locator('progress').get_attribute('value')==str(project['dueDay']-project['day'])
    finance_before = page.evaluate('key=>{const s=MFR23Career.unpack(localStorage.getItem(key));return {cash:s.finance.balance,entries:s.finance.entries.length}}', h.SLOT_KEYS[2])
    for project in (stadium_project, coach_project):
        checkpoint('Native completion '+project['target'])
        action = detail.locator(f'[data-r23-act="club-complete"][data-r259-id="{project["id"]}"]')
        assert action.is_enabled()
        getattr(action, method)()
        if page.locator('dialog[data-mfw-decision][open]').count():decide(page,True,method)
        page.wait_for_function('''({key,id})=>MFR23Career.unpack(localStorage.getItem(key)).clubBasic.events.some(e=>e.kind==='completion'&&e.project===id)''', arg={'key':h.SLOT_KEYS[2],'id':project['id']})
    assert raw(page)[:2] == before[:2], 'Completion changed another career slot'
    result = page.evaluate('key=>{const s=MFR23Career.unpack(localStorage.getItem(key)),v=MFR23Career.clubBasic(s);return {cash:s.finance.balance,entries:s.finance.entries.length,capacity:v.capacity,coach:v.advanced.staff.find(x=>x.target==="coach"),projects:v.advanced.projects}}', h.SLOT_KEYS[2])
    assert result['cash'] == finance_before['cash'] and result['entries'] == finance_before['entries'], 'Project completion charged twice'
    assert result['capacity'] == 2000 and result['coach']['level'] == 1 and not result['projects']
    # A command re-rendered the entire panel. Return uses the new map button,
    # rather than a detached reference to the original DOM node.
    checkpoint('Return to map after native completions and panel rebuild')
    return_to_origin(page, detail, projects)
    assert stadium.get_attribute('data-tier') == '2' and stadium.get_attribute('data-state') == 'idle'
    assert 'Medium' in stadium.inner_text()
    assert campus.locator('.mfw-ax09-overlay[data-facility="stadium"]').get_attribute('data-physical') == '3'
    geometry_check(page, campus)
    page.screenshot(path=str(output.parent / (name+'-completed.png')), animations='disabled')
    staff = campus.locator('.mfw-campus-action[data-campus-action="staff"]')
    getattr(staff, method)()
    personnel = page.locator('dialog[data-r24112-key="club:r259:staff"][open]')
    row = personnel.locator('[data-mfw-cx3-staff-role="coach"]')
    assert row.get_attribute('data-occupied') == 'true' and result['coach']['name'] in row.inner_text()
    assert row.get_attribute('data-ax08-level')=='1' and row.get_attribute('data-ax08-base')=='25'
    return_to_origin(page, personnel, staff)
    detail_crosslink(page, campus, 'training', 'staff', method, expected_name=result['coach']['name'])
    after = raw(page)
    close_slot(page, method)
    assert raw(page) == after
    return result


persist()
try:
    with sync_playwright() as pw:
        options = {'headless':True, 'args':['--no-sandbox']}
        if args.chromium:
            options['executable_path'] = args.chromium
        elif Path('/usr/lib/chromium/chromium').is_file():
            options['executable_path'] = '/usr/lib/chromium/chromium'
        browser = pw.chromium.launch(**options)
        report.update(status='RUNNING', browser=browser.version)
        themes = h.THEMES[:2] if args.smoke else h.THEMES
        dimensions = [(732,292),(1366,768),(812,369)]
        for index, theme in enumerate(themes):
            width, height = dimensions[index % len(dimensions)]
            language = 'ro' if index % 2 == 0 else 'en'
            method = 'tap' if width < 1000 else 'click'
            name = f'{theme}-{language}-{width}x{height}'
            case = {'theme':theme,'language':language,'viewport':[width,height],'method':method,'status':'RUNNING'}
            active_case = case
            report['profiles'].append(case)
            context = browser.new_context(viewport={'width':width,'height':height}, has_touch=method=='tap', is_mobile=method=='tap', service_workers='block', reduced_motion='reduce')
            page = None
            try:
                page = boot(context, language, theme)
                checkpoint('Seed native fixtures')
                fixture = seed(page)
                before = raw(page)
                campus = open_campus(page, 1, method)
                checkpoint('Fresh campus geometry')
                case['geometry'] = geometry_check(page, campus)
                page.screenshot(path=str(output.parent / (name+'.png')), animations='disabled')
                checkpoint('Four facility markers and map actions')
                facility_navigation(page, campus, method)
                if index < 2:
                    detail_crosslink(page, campus, 'training', 'staff', method)
                    detail_crosslink(page, campus, 'medical', 'staff', method, escape=True)
                    unavailable_image(page, campus, method, name)
                    passed(name+': facility-to-staff return routes and interactive image-error fallback')
                assert raw(page) == before, 'Map navigation wrote career bytes'
                close_slot(page, method)
                assert raw(page) == before
                if index < 2:
                    case['nativeCompletions'] = project_states(page, method, language, fixture, name)
                    passed(name+': real pending and ready projects, completion refresh, staff and no second debit')
                case['status'] = 'PASS'
                passed(name+': decoded full image, four non-overlapping touch controls, dialogs and focus, unchanged navigation saves')
            except Exception as error:
                case['status'] = 'FAIL'
                case['failure'] = str(error)
                case['traceback'] = traceback.format_exc()
                if page:
                    case['layoutAtFailure'] = campus_layout_diagnostics(page)
                print('FAIL', name, str(error), flush=True)
                if page:
                    page.screenshot(path=str(output.parent / ('FAIL-'+name+'.png')), animations='disabled')
            finally:
                context.close()
                persist()
        browser.close()
    assert not report['pageErrors'], report['pageErrors']
    assert all(c['status']=='PASS' for c in report['profiles']), [(c['theme'],c.get('failure')) for c in report['profiles'] if c['status']!='PASS']
    report['status'] = 'PASS'
except Exception as error:
    report['status'] = 'BLOCKED' if browser is None else 'FAIL'
    report['failure'] = str(error)
    persist()
    raise
finally:
    persist()
