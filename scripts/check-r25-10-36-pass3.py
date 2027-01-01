"""Check the Pass 3 overlay on the real career workspace in Chromium."""
import argparse
import importlib.util
import json
import os
from pathlib import Path

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('root', type=Path)
parser.add_argument('output', type=Path)
parser.add_argument('--quick', action='store_true')
args = parser.parse_args()
root = args.root.resolve()
args.output.mkdir(parents=True, exist_ok=True)
spec = importlib.util.spec_from_file_location('helpers', root / 'scripts/check-r25-10-3-2-ui-browser.py')
helpers = importlib.util.module_from_spec(spec)
spec.loader.exec_module(helpers)

routes = {
    'club': ':scope > .r251032-section-rail > .r251032-page-nav',
    'finance': '[data-r251032-pages="finance:main"] > .r251032-section-rail .r251032-page-nav',
    'market': '.r251032-market-rail > .r251032-market-nav',
}
report = {'cases': [], 'pageErrors': []}
geometry = """elements => elements.map(el => {
    const r = el.getBoundingClientRect();
    return [r.width, r.height];
})"""


def open_route(page, route):
    page.locator(f'.r251032-career-rail [data-r23-tab="{route}"]').click()
    return page.locator(f'.r251032-shell > [data-r2482-screen="{route}"]')


def slots(page):
    return page.evaluate('keys => keys.map(key => localStorage.getItem(key))', helpers.SLOT_KEYS)


def items(group):
    selected = group.locator('[data-mfw-dp-item]')
    selected.first.wait_for()
    sizes = selected.evaluate_all(geometry)
    assert all(min(size) >= 43.9 for size in sizes), sizes
    return sizes


try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('MF_CHROMIUM', '/usr/bin/chromium'), args=['--no-sandbox'])
        report['browser'] = browser.version
        themes = ['compact'] if args.quick else helpers.THEMES
        for lang in ('ro', 'en'):
            for theme in themes:
                context = browser.new_context(viewport={'width': 732, 'height': 292}, is_mobile=True,
                                              has_touch=True, service_workers='block', reduced_motion='reduce')
                context.route('**/*', lambda route: route.abort())
                page = helpers.boot(context, root, report['pageErrors'],
                                    {'mf.global.language.v1': lang, 'mf.interface.theme.v1': theme})
                page.evaluate("""key => {
                    const career=MFR23Career.createCurrent({country:'ROU',manager:'QA Manager',name:'Q',seed:42,color:'#b6f34c'});
                    localStorage.setItem(key,MFR23Career.pack(career));
                    window.dispatchEvent(new StorageEvent('storage',{key:null}));
                }""", helpers.SLOT_KEYS[0])
                before = slots(page)
                page.locator('#r23-entry [data-r23-slot="1"]').click()
                for width, height in ((732, 292), (390, 844), (1366, 768)):
                    page.set_viewport_size({'width': width, 'height': height})
                    for route, selector in routes.items():
                        screen = open_route(page, route)
                        group = screen.locator(selector).first
                        sizes = items(group)
                        id_attr = 'data-r24-view' if route == 'market' else 'data-r251032-page-button'
                        alternate = group.locator(f'[{id_attr}]:not([aria-pressed="true"])').first
                        target = alternate.get_attribute(id_attr)
                        alternate.click()
                        group.locator(f'[{id_attr}="{target}"][data-mfw-dp-selected="true"]').wait_for()
                        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1')
                        if width == 732:
                            shortcut = screen.locator('[data-mfw128-shortcut="sections"]')
                            shortcut.click()
                            dialog = page.locator('dialog.mfw128-menu[open]')
                            choices = dialog.locator('.mfw128-menu-grid')
                            dialog_sizes = items(choices)
                            choice = choices.locator('[data-mfw128-option]:not([aria-current]):not(:disabled)').first
                            if theme == 'compact':
                                page.screenshot(path=str(args.output / f'{lang}-{route}-{width}x{height}.png'))
                            choice.click()
                            dialog.wait_for(state='hidden')
                            screen.wait_for()
                            assert dialog_sizes
                        assert slots(page) == before
                        report['cases'].append(dict(lang=lang, theme=theme, viewport=[width,height], route=route,
                                                    items=len(sizes), minWidth=min(w for w,h in sizes),
                                                    minHeight=min(h for w,h in sizes)))
                page.set_viewport_size({'width': 390, 'height': 844})
                table = open_route(page, 'table')
                table.locator('[data-mfw-dp-table]').wait_for()
                assert table.locator('[data-mfw-dp-table] th').count() == 10
                page.evaluate('MFWUiDensityPass3.disable()')
                assert table.locator('[data-mfw-dp-table]').count() == 0
                page.evaluate('MFWUiDensityPass3.enable()')
                table.locator('[data-mfw-dp-table]').wait_for()
                assert slots(page) == before
                assert not page.evaluate('MFWUiDensityPass3.status().unmatchedSections')
                context.close()
                print(f'{lang}/{theme}: {len(report["cases"])} real workspace cases', flush=True)
        assert not report['pageErrors'], report['pageErrors']
        report['status'] = 'PASS'
except Exception as error:
    report['status'] = 'FAIL'
    report['error'] = str(error)
    raise
finally:
    (args.output / 'pass3.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
