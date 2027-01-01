"""Focused R25.10.3.2 presentation regression, using isolated synthetic saves.

Run: python3 scripts/check-r25-10-3-2-ui-browser.py . /tmp/mfw-1032/report.json
Optional: --chromium /path/to/chrome --smoke (one theme, language and viewport).
No gameplay command, network request, production profile or existing save is used.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse
import base64
import json
import mimetypes
import os
import re
import sys

THEMES = ['classic', 'modern', 'mobile', 'elite', 'minimal', 'retro', 'stadium', 'compact']
SLOT_KEYS = ['mf.r23.1.preview.career', 'mf.r23.1.preview.career.2', 'mf.r23.1.preview.career.3']
PREFERENCE_KEY = 'mf.interface.sidebar.v1'


def injected_app(root):
    """Use exactly the runtime inventory in index.html, in its declared order."""
    html = (root / 'index.html').read_text()
    scripts = re.findall(r'<script[^>]+src="\./([^"?]+)\?[^"\n]*"', html)
    html = re.sub(r'<script\b[^>]*>.*?</script>', '', html, flags=re.S)
    html = re.sub(r'<meta\b[^>]*http-equiv="Content-Security-Policy"[^>]*>', '', html, flags=re.I)

    def css_link(match):
        source = root / match[1]

        def asset(resource):
            path = (source.parent / resource[1]).resolve()
            if root not in path.parents or not path.is_file():
                return resource[0]
            mime = mimetypes.guess_type(path.name)[0] or 'application/octet-stream'
            return 'url("data:' + mime + ';base64,' + base64.b64encode(path.read_bytes()).decode() + '")'

        css = re.sub(r"url\(\s*['\"]?([^)\'\"]+)['\"]?\s*\)", asset, source.read_text())
        return '<style data-source="' + match[1] + '">' + css + '</style>'

    html = re.sub(r'<link rel="stylesheet" href="\./([^"?]+)\?[^"\n]*">', css_link, html)
    html = re.sub(r'<link\b[^>]*>', '', html)
    return html + '<script type="application/json" id="mf-engine" src="./js/engine.js"></script>', scripts


def boot(context, root, errors, initial=None):
    page = context.new_page()
    page.set_default_timeout(7000)
    page.on('pageerror', lambda error: errors.append(str(error)))
    html, scripts = injected_app(root)
    page.set_content(html)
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
    }''', initial or {'mf.global.language.v1': 'ro', 'mf.interface.theme.v1': 'compact'})
    for script in scripts:
        if script not in ('js/stability.js', 'js/cloud-save.js', 'js/drive-config.js'):
            page.add_script_tag(content=(root / script).read_text())
    page.evaluate('() => {noSave=true;state=null;resetNavigation172();render();}')
    return page


def geometry(locator):
    return locator.evaluate('''e => {
      const r=e.getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom,
      width:r.width,height:r.height,viewportWidth:innerWidth,viewportHeight:innerHeight,
      overflowX:e.scrollWidth-e.clientWidth,overflowY:e.scrollHeight-e.clientHeight};
    }''')


def in_view(g, name):
    assert g['width'] > 0 and g['height'] > 0, (name, 'invisible', g)
    assert g['left'] >= -1 and g['top'] >= -1, (name, 'above/left of viewport', g)
    assert g['right'] <= g['viewportWidth'] + 2, (name, 'right clipped', g)
    assert g['bottom'] <= g['viewportHeight'] + 2, (name, 'bottom clipped', g)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('root', type=Path)
    parser.add_argument('report', type=Path)
    parser.add_argument('--chromium', default=os.environ.get('MF_CHROMIUM'))
    parser.add_argument('--smoke', action='store_true')
    parser.add_argument('--navigation-only', action='store_true', help='Skip the already recorded Start/Manage theme matrix')
    parser.add_argument('--touch', action='store_true', help='Use a touch-enabled mobile context and exercise actual touch taps')
    args = parser.parse_args()
    root, output = args.root.resolve(), args.report.resolve()
    output.parent.mkdir(parents=True, exist_ok=True)
    report = {'release': 'R25.10.3.2', 'status': 'NOT_RUN', 'checks': [], 'layout': [], 'navigationFrames': [], 'pageErrors': [],
              'limits': ['Isolated HTML/CSS and local assets, synthetic localStorage; all network blocked.',
                         'CSP removed for injection; stability, Drive and cloud-save excluded.',
                         'No HTTP/PWA/offline installation, physical device, real storage quota or accessibility-conformance claim.',
                         'Only presentation/navigation and cancellation of existing destructive commands are exercised.']}

    def persist():
        output.write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')

    def passed(name):
        report['checks'].append(name)
        persist()
        print('PASS', name, flush=True)

    persist()
    try:
        with sync_playwright() as playwright:
            options = {'headless': True, 'args': ['--no-sandbox']}
            if args.chromium:
                options['executable_path'] = args.chromium
            elif Path('/usr/lib/chromium/chromium').is_file():
                options['executable_path'] = '/usr/lib/chromium/chromium'
            browser = playwright.chromium.launch(**options)
            report.update(browser=browser.version, status='RUNNING')
            context = browser.new_context(viewport={'width': 732, 'height': 292}, locale='ro-RO',
                                          service_workers='block', accept_downloads=True,
                                          has_touch=args.touch, is_mobile=args.touch,
                                          device_scale_factor=2 if args.touch else 1)
            report['touchContext'] = args.touch
            context.route('**/*', lambda route: route.abort())
            page = boot(context, root, report['pageErrors'])
            fixture = page.evaluate('''keys => {
              const o={country:'ROU',manager:'QA Manager',name:'BKM QA',seed:42,color:'#b6f34c',
                clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,
                registrationVersion:1,balanceVersion:1,basicEdition:1,advancedDefaults:true};
              const a=MFR23Career.create(o),b=MFR23Career.create({...o,name:'FC Second QA',seed:73});
              localStorage.setItem(keys[0],MFR23Career.pack(a));localStorage.setItem(keys[1],MFR23Career.pack(b));
              window.dispatchEvent(new StorageEvent('storage',{key:null}));
              return keys.map(k=>localStorage.getItem(k));
            }''', SLOT_KEYS)

            def no_writes():
                assert page.evaluate('ks=>ks.map(k=>localStorage.getItem(k))', SLOT_KEYS) == fixture, 'Career bytes changed during navigation'

            def dismiss():
                for _ in range(12):
                    if not page.locator('dialog[open]').count():
                        return
                    page.keyboard.press('Escape')
                raise AssertionError('Dialog stack did not close')

            def visit(section):
                dismiss()
                page.locator(f'.r251032-career-rail [data-r23-tab="{section}"]').click()
                page.locator(f'[data-r2482-screen="{section}"]').wait_for(state='visible')
                frames = page.evaluate('''() => new Promise(resolve => {
                  const measure = phase => {
                    const scroller = document.scrollingElement;
                    const header = document.querySelector('.r251032-shell > .r24120-header').getBoundingClientRect();
                    return {phase,scrollElement:scroller.tagName,scrollTop:scroller.scrollTop,
                      scrollHeight:scroller.scrollHeight,clientHeight:scroller.clientHeight,
                      bodyScrollTop:document.body.scrollTop,viewportHeight:innerHeight,
                      headerTop:header.top,headerBottom:header.bottom};
                  };
                  const frames=[measure('after-click')];
                  requestAnimationFrame(()=>{frames.push(measure('first-frame'));
                    requestAnimationFrame(()=>{frames.push(measure('second-frame'));resolve(frames);});});
                })''')
                report['navigationFrames'].append({'section': section, 'frames': frames})
                settled = frames[-1]
                assert settled['scrollTop'] == 0 and settled['bodyScrollTop'] == 0, (section, 'outer page scrolled', frames)
                assert settled['scrollHeight'] <= settled['viewportHeight'] + 2, (section, 'outer page overflow', frames)
                assert settled['headerTop'] >= 0 and settled['headerBottom'] <= settled['viewportHeight'], (section, 'header clipped', frames)

            def close():
                dismiss()
                rail = page.locator('.r251032-career-rail [data-r23-act="close"]')
                if rail.count():
                    rail.click()
                else:
                    page.locator('#r23-panel .r23-top [data-r23-act="close"]').click()
                page.locator('#r23-entry').wait_for(state='visible')

            def snap(name):
                page.screenshot(path=str(output.parent / (name + '.png')), animations='disabled')

            def global_pick(select_id, value, expected):
                trigger = page.locator('[data-r251032-global-select="' + select_id + '"]')
                trigger.click()
                dialog = page.locator('dialog.r251032-global-picker[open]')
                assert dialog.is_visible()
                assert dialog.locator('.r251032-global-option').count() == expected
                in_view(geometry(dialog), 'global ' + select_id)
                dialog.locator('[data-r251032-value="' + value + '"]').click()
                assert not page.locator('dialog.r251032-global-picker[open]').count()
                assert trigger.evaluate('e=>document.activeElement===e'), 'Picker focus not restored'

            # Actual global UI interactions, not just direct preference API calls.
            global_pick('mf-language', 'en', 2)
            assert page.locator('#mf-language').input_value() == 'en'
            global_pick('mf-currency', 'GBP', 6)
            assert page.locator('#mf-currency').input_value() == 'GBP'
            global_pick('mf-interface-theme', 'classic', 8)
            assert page.evaluate('MFInterface.get()') == 'classic'
            trigger = page.locator('[data-r251032-global-select="mf-interface-theme"]')
            trigger.click()
            page.keyboard.press('Escape')
            assert trigger.evaluate('e=>document.activeElement===e')
            no_writes()
            passed('Global language, currency and theme pickers: actual selection, option inventory, Escape, focus and save isolation')

            languages = ['ro'] if args.smoke else ['ro', 'en']
            viewports = [] if args.navigation_only else ([(732, 292)] if args.smoke else [(732, 292), (844, 390), (1366, 768)])
            themes = ['compact'] if args.smoke else THEMES
            for language in languages:
                global_pick('mf-language', language, 2)
                for width, height in viewports:
                    page.set_viewport_size({'width': width, 'height': height})
                    for theme in themes:
                        page.evaluate('t=>MFInterface.set(t)', theme)
                        page.evaluate('() => window.MFWStartWorkspace?.refresh()')
                        for item in page.locator('#r23-entry .r23-slot-card').all():
                            in_view(geometry(item), 'career slot')
                        for control in page.locator('#r23-entry [data-r23-slot],#r23-entry [data-r23-manage-slot],[data-r251032-global-select]').all():
                            if control.is_visible():
                                g = geometry(control)
                                in_view(g, 'entry action')
                                min_height = 31 if control.get_attribute('data-r251032-global-select') else 43
                                assert g['height'] >= min_height, ('entry target too short', g)
                        entry = geometry(page.locator('#r23-entry'))
                        in_view(entry, 'entry')
                        assert entry['overflowX'] <= 2, ('entry horizontal scroll', entry)
                        assert page.evaluate('document.documentElement.scrollHeight<=innerHeight+2'), 'Start outer vertical scroll'
                        report['layout'].append({'kind': 'start', 'language': language, 'theme': theme, 'viewport': [width, height], **entry})
                        page.locator('#r23-entry [data-r23-manage-slot="1"]').click()
                        manage = page.locator('[data-r251032-pages="manage"]')
                        manage.wait_for(state='visible')
                        g = geometry(manage)
                        in_view(g, 'manage')
                        assert g['overflowX'] <= 2, ('manage horizontal scroll', g)
                        overview = manage.locator('[data-r251032-page]:visible').first
                        assert overview.count() == 1
                        assert overview.evaluate('e=>e.scrollHeight<=e.clientHeight+2'), 'Manage overview requires vertical scroll'
                        report['layout'].append({'kind': 'manage', 'language': language, 'theme': theme, 'viewport': [width, height], **g})
                        if theme == 'compact':
                            snap(f'manage-{language}-{width}')
                        no_writes()
                        close()
                        if theme == 'compact':
                            snap(f'start-{language}-{width}')
                    passed(f'{language} {width}x{height}: start and management fit in all {len(themes)} themes')

            page.set_viewport_size({'width': 732, 'height': 292})
            page.evaluate("MFInterface.set('compact')")
            page.locator('#r23-entry [data-r23-manage-slot="1"]').click()
            manage = page.locator('[data-r251032-pages="manage"]')
            for i in range(manage.locator('[data-r251032-page-button]').count()):
                manage.locator('[data-r251032-page-button]').nth(i).click()
                assert manage.locator('[data-r251032-page]:visible').count() == 1
                no_writes()
            # Test cancellation through the real handler, only for an available action page.
            for action in ['restart', 'delete']:
                for control in manage.locator('[data-r251032-page-button]').all():
                    if manage.locator('[data-r23-act="' + action + '"]:visible').count():
                        break
                    control.click()
                button = manage.locator('[data-r23-act="' + action + '"]:visible').first
                if button.count():
                    page.once('dialog', lambda d: d.dismiss())
                    button.click()
                    no_writes()
            passed('Management section navigation and cancellation of restart/delete preserve all slot bytes')
            close()
            page.locator('#r23-entry [data-r23-slot="1"]').click()
            visit('squad')
            rail = page.locator('.r251032-career-rail')
            toggle = rail.locator('[data-r251032-toggle]')
            if not toggle.count():
                toggle = page.locator('[data-r24120-menu]')
            before = geometry(page.locator('[data-r2482-screen="squad"]'))['width']
            toggle.click()
            after = geometry(page.locator('[data-r2482-screen="squad"]'))['width']
            assert abs(before-after) >= 30, ('Collapsing the rail did not reallocate content width', before, after)
            saved = page.evaluate('k=>localStorage.getItem(k)', PREFERENCE_KEY)
            assert saved in ['collapsed', 'expanded'], saved
            visit('market')
            assert page.evaluate('k=>localStorage.getItem(k)', PREFERENCE_KEY) == saved
            no_writes()
            snap('market-rail-732')
            passed('Main rail collapse changes content width and survives section render without career writes')

            for section in ['home', 'squad', 'market', 'finance', 'table', 'club', 'messages', 'match']:
                visit(section)
                screen = page.locator('[data-r2482-screen="' + section + '"]')
                g = geometry(screen)
                in_view(g, section)
                assert g['overflowX'] <= 2, (section, 'horizontal overflow', g)
                assert page.evaluate('document.documentElement.scrollHeight<=innerHeight+2'), (section, 'outer vertical scroll')
                active_nav = page.locator('.r251032-career-rail [data-r23-tab="' + section + '"]')
                nav_bounds = geometry(active_nav)
                in_view(nav_bounds, 'selected ' + section + ' navigation')
                assert 31 <= nav_bounds['height'] <= 60, (section, 'navigation control height', nav_bounds)
                report['layout'].append({'kind': section, 'language': languages[-1], 'theme': 'compact', 'viewport': [732, 292], **g})
                no_writes()
            passed('All eight career sections reachable with the side rail; no viewport clipping or horizontal overflow')

            visit('squad')
            page.locator('.r24114-player-line').first.click()
            profile = page.locator('dialog[open]').last
            profile_buttons = profile.locator('[data-r251032-page-button]')
            assert profile_buttons.count() >= 3, 'Player profile must expose hierarchical side pages'
            for i in range(profile_buttons.count()):
                profile_buttons.nth(i).click()
                assert profile.locator('[data-r251032-page]:visible').count() >= 1
                no_writes()
            profile_buttons.first.focus()
            profile_buttons.first.press('ArrowDown')
            assert profile_buttons.nth(1).get_attribute('aria-pressed') == 'true'
            snap('player-profile-732')
            dismiss()
            passed('Player profile pages support clicking and arrow-key navigation through the shared section rail without save writes')

            visit('market')
            page.locator('.r24114-player-line').first.click()
            offer = page.locator('dialog.r24114-profile-dialog[open]').last
            offer_key = offer.get_attribute('data-r24112-key')
            offer.locator('[data-r251032-page-button]').nth(2).click()
            for option_index in [1, 0]:
                # This existing temporary replacement draft redraws the whole career
                # panel. Exercise the real picker while its parent dialog is open.
                release = offer.locator('[data-r24-market-release]')
                selected_value = release.locator('option').nth(option_index).get_attribute('value')
                release.locator('xpath=following-sibling::button[1]').click()
                page.locator('dialog.r251031-picker[open] .r251031-option').nth(option_index).click()
                offer = page.locator('dialog[data-r24112-key="' + offer_key + '"][open]')
                offer.wait_for(state='visible')
                assert offer.locator('[data-r251032-page-button]').nth(2).get_attribute('aria-pressed') == 'true'
                assert offer.locator('[data-r24-market-release]').input_value() == selected_value
                assert not page.locator('dialog.r251031-picker[open]').count(), 'Selector dialog remained open after redraw'
                in_view(geometry(offer), 'reopened offer profile')
                no_writes()
            snap('offer-redraw-732')
            passed('Offer replacement picker redraws and restores the open profile and active section with unchanged career bytes')
            dismiss()
            scouting = page.locator('[data-r23-act="market-view"][data-r24-view="scouting"]:visible')
            if scouting.count():
                scouting.first.click()
            else:
                source = page.locator('select.r24114-market-select')
                source.locator('xpath=following-sibling::button[1]').click()
                picker = page.locator('dialog.r251031-picker[open]')
                picker.locator('.r251031-option').filter(has_text=re.compile('^Scouting$')).click()
            assert page.locator('[data-r257-discovery], [data-r257-network]').count() > 0
            no_writes()
            passed('Scouting navigation retains original discovery and network content')
            visit('club')
            page.locator('[data-r246-club] > .r24112-open').click()
            campus = page.locator('dialog[open]').last
            assert campus.locator('.r24120-campus').is_visible()
            campus_sections = campus.locator('[data-r251032-pages="campus:sections"]')
            assert campus_sections.is_visible()
            in_view(geometry(campus_sections), 'campus sections')
            campus_rail = campus_sections.locator(':scope > .r251032-section-rail')
            campus_width = geometry(campus_rail)['width']
            campus_toggle = campus_rail.locator('[data-r251032-toggle]')
            campus_toggle.tap() if args.touch else campus_toggle.click()
            collapsed_width = geometry(campus_rail)['width']
            assert campus_width - collapsed_width >= 60, ('Campus rail did not retract', campus_width, collapsed_width)
            snap('campus-collapsed-732')
            campus_toggle.tap() if args.touch else campus_toggle.click()
            assert abs(geometry(campus_rail)['width'] - campus_width) <= 1, 'Campus rail width not restored'
            report['campusRailWidths'] = {'expanded': campus_width, 'collapsed': collapsed_width}
            campus_sections.locator('[data-r251032-page-button]').first.click()
            facility = campus.locator('.r24120-campus-object > .r24112-open').first
            facility.click()
            facility_dialog = page.locator('dialog[open]').last
            in_view(geometry(facility_dialog), 'facility dialog')
            page.keyboard.press('Escape')
            assert campus.is_visible()
            campus_sections.locator('[data-r251032-page-button]').nth(1).click()
            campus.locator('[data-r259-open="staff"]').click()
            staff_dialog = page.locator('dialog[open]').last
            in_view(geometry(staff_dialog), 'staff dialog')
            page.keyboard.press('Escape')
            campus_sections.locator('[data-r251032-page-button]').first.click()
            snap('campus-732')
            no_writes()
            passed('Campus illustration, retractable section rail, facility and staff nested dialogs remain reachable without save writes')

            visit('finance')
            finance = page.locator('[data-r251032-pages="finance:main"]')
            if finance.count():
                for control in finance.locator('[data-r251032-page-button]').all():
                    control.click()
                    body = finance.locator('.r251032-pages-body').first
                    in_view(geometry(body), 'finance content')
                    assert body.evaluate('e=>e.scrollWidth<=e.clientWidth+2'), 'Finance horizontal overflow'
                    no_writes()
                snap('finance-732')
                passed('Finance summary and transactions are readable through the section rail without horizontal overflow')

            if args.touch:
                visit('squad')
                initial = geometry(page.locator('[data-r2482-screen="squad"]'))['width']
                page.locator('[data-r24120-menu]').tap()
                changed = geometry(page.locator('[data-r2482-screen="squad"]'))['width']
                assert abs(initial-changed) >= 30, 'Touch tap did not collapse/expand the main rail'
                page.locator('[data-r24120-menu]').tap()
                page.locator('.r24114-player-line').first.tap()
                touch_profile = page.locator('dialog[open]').last
                touch_profile.locator('[data-r251032-page-button]').nth(2).tap()
                assert touch_profile.locator('[data-r251032-page-button]').nth(2).get_attribute('aria-pressed') == 'true'
                touch_profile.locator('.r24112-dialog-head button').first.tap()
                no_writes()
                passed('Actual touch taps expand/collapse the rail and open/navigate/close the player profile; save bytes unchanged')

            # Recreate document with saved preference (equivalent to a fresh app boot).
            close()
            if args.touch:
                page.locator('[data-r251032-global-select="mf-currency"]').tap()
                page.locator('dialog.r251032-global-picker[open] [data-r251032-value="EUR"]').tap()
                assert page.locator('#mf-currency').input_value() == 'EUR'
                no_writes()
                passed('Actual touch taps select a global currency without changing a career')
            stored = page.evaluate('() => Object.fromEntries(Array.from({length:localStorage.length},(_,i)=>localStorage.key(i)).map(k=>[k,localStorage.getItem(k)]))')
            fresh = boot(context, root, report['pageErrors'], stored)
            fresh.locator('#r23-entry [data-r23-slot="1"]').click()
            assert fresh.evaluate('k=>localStorage.getItem(k)', PREFERENCE_KEY) == saved
            assert fresh.evaluate('ks=>ks.map(k=>localStorage.getItem(k))', SLOT_KEYS) == fixture
            passed('Sidebar preference restored on fresh document boot independently of career saves')
            assert not report['pageErrors'], report['pageErrors']
            report['status'] = 'PASS'
            persist()
            context.close()
            browser.close()
    except Exception as error:
        report['status'] = 'FAIL'
        report['error'] = str(error)
        persist()
        print('FAIL', str(error), file=sys.stderr)
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
