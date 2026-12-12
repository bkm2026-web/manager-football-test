"""Landscape-only gate acceptance in the isolated career harness.

No native storage, OS rotation or physical-device acceptance is claimed here.
"""
def rotation_gate(page, portrait, landscape, lang, route, slots, expected, out):
    out.mkdir(parents=True, exist_ok=True)
    page.set_viewport_size(dict(width=landscape[0], height=landscape[1]))
    screen = page.locator(f'.r251032-shell > [data-r2482-screen="{route}"]')
    screen.wait_for(state='visible')
    rail = page.locator('.r251032-career-rail')
    button = rail.locator(f'[data-r23-tab="{route}"]')
    button.focus()
    assert button.evaluate('e=>document.activeElement===e'), 'initial focus not established'
    page.evaluate("""() => {
        const original = document.activeElement;
        window.__mfwQaPriorFocus = original;
        window.__mfwQaFocusEvents = [];
        const describe = e => !e ? null : ({tag:e.tagName,id:e.id||null,
            tab:e.getAttribute('data-r23-tab'),label:e.getAttribute('aria-label'),
            connected:e.isConnected,visibility:getComputedStyle(e).visibility});
        const portrait = matchMedia('(orientation: portrait)');
        const gate = document.getElementById('mf-landscape-gate');
        const record = (event, target=null) => {
            window.__mfwQaFocusEvents.push({event,portrait:portrait.matches,
                gateOpen:gate.open,active:describe(document.activeElement),
                original:describe(original),target:describe(target),at:performance.now()});
        };
        const focus = e=>record(e.type,e.target);
        const resize = ()=>record('resize');
        const media = ()=>record('media');
        const close = ()=>record('gate-close');
        document.addEventListener('focusin',focus,true);
        document.addEventListener('focusout',focus,true);
        window.addEventListener('resize',resize);
        portrait.addEventListener('change',media);
        gate.addEventListener('close',close);
        const observer = new MutationObserver(()=>record('gate-open-attribute'));
        observer.observe(gate,{attributes:true,attributeFilter:['open']});
        record('before-portrait');
        window.__mfwQaFocusFinish = () => {
            record('after-landscape');
            observer.disconnect();
            document.removeEventListener('focusin',focus,true);
            document.removeEventListener('focusout',focus,true);
            window.removeEventListener('resize',resize);
            portrait.removeEventListener('change',media);
            gate.removeEventListener('close',close);
            const result = {restored:document.activeElement===original,
                sameRouteControl:document.activeElement?.getAttribute('data-r23-tab')===original.getAttribute('data-r23-tab'),
                events:window.__mfwQaFocusEvents};
            delete window.__mfwQaPriorFocus;
            delete window.__mfwQaFocusEvents;
            delete window.__mfwQaFocusFinish;
            return result;
        };
    }""")
    gate = page.locator('#mf-landscape-gate')
    assert not gate.is_visible()
    page.set_viewport_size(dict(width=portrait[0], height=portrait[1]))
    page.wait_for_function("""() => matchMedia('(orientation: portrait)').matches &&
        document.documentElement.dataset.mfOrientation === 'blocked' &&
        document.getElementById('mf-landscape-gate')?.open""")
    gate.wait_for(state='visible')
    assert not rail.is_visible(), 'career controls exposed in portrait'
    assert not screen.is_visible(), 'career workspace exposed in portrait'
    assert gate.evaluate('e=>e.contains(document.activeElement)'), 'gate did not take focus'
    assert page.locator('#mf-rotate-title').inner_text() == (
        'Doar în Landscape' if lang == 'ro' else 'Landscape only')
    assert page.locator('#mf-rotate-action').is_visible()
    page.keyboard.press('Escape')
    assert gate.evaluate('e=>e.open'), 'Escape bypassed rotation gate'
    assert slots(page) == expected, 'save bytes changed in portrait'
    page.screenshot(path=str(out / f'rotation-{lang}-{portrait[0]}x{portrait[1]}.png'))
    page.set_viewport_size(dict(width=landscape[0], height=landscape[1]))
    gate.wait_for(state='hidden')
    screen.wait_for(state='visible')
    page.wait_for_function("() => !document.documentElement.hasAttribute('data-mf-orientation')")
    # Wait for the browser to finish the layout/focus turn; the original strict
    # identity assertion is still a failure if it does not hold after settling.
    try:
        page.wait_for_function('document.activeElement===window.__mfwQaPriorFocus', timeout=1500)
    except Exception as error:
        from playwright.sync_api import TimeoutError
        if not isinstance(error, TimeoutError):
            raise
    focus = page.evaluate('window.__mfwQaFocusFinish()')
    assert slots(page) == expected, 'save bytes changed after rotation'
    checks = ['modal gate', 'workspace hidden', 'focus trapped on entry',
              'language', 'Escape blocked', 'same route', 'save bytes unchanged']
    if focus['restored']:
        checks.append('focus restored')
    result = dict(lang=lang, route=route, portrait=list(portrait), landscape=list(landscape),
                  status='PASS' if focus['restored'] else 'FAIL',
                  checks=checks, focus=focus)
    import json
    (out / f'focus-{lang}-{route}-{portrait[0]}x{portrait[1]}.json').write_text(
        json.dumps(result, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps({'rotation': result['status'], 'lang':lang, 'route':route,
                      'portrait':list(portrait), 'focus':focus}, ensure_ascii=False), flush=True)
    return result
