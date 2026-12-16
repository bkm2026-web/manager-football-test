"""CX-01: verify touch targets and opened disclosures on synthetic careers."""
import importlib.util
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from mfw_cx_navigation import navigate, section
from mfw_responsive_audit import attach_responsive_audit, capture_responsive

root = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('helpers', root/'scripts/check-r25-10-3-2-ui-browser.py')
h = importlib.util.module_from_spec(spec)
spec.loader.exec_module(h)


def check_controls(p, selector):
    groups = p.locator(selector).all()
    assert groups, selector
    for i, group in enumerate(groups):
        summary = group.locator(':scope > summary')
        summary.tap()
        assert group.evaluate('e=>e.open')
        observation = capture_responsive(p, f'{selector}-{i}')
        assert not observation['clipping'], observation['clipping']
        targets = group.locator('button:enabled:visible,select:enabled:visible,input:enabled:visible').all()
        assert targets, selector
        for button in targets:
            button.scroll_into_view_if_needed()
            assert button.evaluate("""e=>{
                const r=e.getBoundingClientRect();
                return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
            }"""), button.evaluate('e=>e.outerHTML.slice(0,120)')
        summary.tap()


def check_page(p, mode):
    p.evaluate("""keys=>{
        const C=MFR23Career;
        let s=C.createCurrent({country:'ROU',manager:'QA Manager',name:'QA Route Club',seed:42,color:'#15803d'});
        while(!C.fixture(s))s=C.commandCurrent(C.commandCurrent(s,{type:'bye'}),{type:'next'});
        localStorage.setItem(keys[0],C.pack(s));
        window.dispatchEvent(new StorageEvent('storage',{key:null}));
    }""", h.SLOT_KEYS)
    if mode == 'manage':
        p.locator('[data-r23-manage-slot="1"]').tap()
        rail = p.locator('.r251032-manage-pages .r251032-section-rail')
        rail.wait_for()
        assert rail.evaluate("""e=>{
            const r=e.getBoundingClientRect(), controls=e.querySelectorAll('button');
            return controls.length>=3 && [...controls].every(b=>{
                const q=b.getBoundingClientRect();
                return q.width>=44 && q.height>=44 && q.left>=r.left && q.right<=r.right &&
                       q.top>=r.top && q.bottom<=r.bottom;
            });
        }""")
        check_controls(p, '.mfw-cx4-recovery-guide')
        return
    p.locator('#r23-entry [data-r23-slot="1"]').tap()
    if mode == 'calendar':
        navigate(p, 'table')
        for action, value in [('section','calendar'), ('view','deadlines'), ('view','registration')]:
            p.locator(f'[data-mfw129-action="{action}"][data-mfw129-value="{value}"]:visible').tap()
        check_controls(p, '.mfw-cc2-deadlines details')
    if mode == 'match':
        navigate(p, 'match')
        p.locator('[data-mfw126-command="prepare"]:visible').tap()
        d = p.locator('dialog[data-r24112-key="match:more"][open]')
        section(p, d.locator('[data-r251032-page-button="match:section:ax02-opponent"]'))
        check_controls(p, 'dialog[open] .mfw-prep-context')
        d.locator(':scope > header > button').first.tap()
    navigate(p, 'squad')
    section(p, p.locator('dialog[data-r24112-key="squad:team-actions"]').locator('xpath=preceding-sibling::button[1]'))
    section(p, p.locator('[data-r251032-page-button="squad:section:r24101-training"]'))
    for group in ('.mfw-rule3-custom', '.mfw-ax04-review'):
        check_controls(p, 'dialog[open] '+group)


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'), args=['--no-sandbox'])
    for mode, lang, w, height, theme in [
        ('manage','ro',800,360,'classic'), ('manage','en',732,292,'compact'),
        ('calendar','ro',800,360,'classic'), ('match','en',1366,768,'classic'),
        ('training','en',732,292,'compact')
    ]:
        report = {'errors': []}
        ctx = browser.new_context(viewport={'width': w, 'height': height}, has_touch=True,
                                  is_mobile=w<1000, service_workers='block', reduced_motion='reduce')
        ctx.route('**/*', lambda route: route.abort())
        p = h.boot(ctx, root, report['errors'], {'mf.global.language.v1':lang,'mf.interface.theme.v1':theme})
        attach_responsive_audit(p, root, report)
        check_page(p, mode)
        assert not report['errors'] and not report['responsiveObserverErrors'], report['errors']
        print('PASS', mode, w, height, flush=True)
        ctx.close()
    browser.close()
