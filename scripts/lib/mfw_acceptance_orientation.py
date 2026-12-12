"""Landscape-only gate acceptance in the isolated career harness.

No native storage, OS rotation or physical-device acceptance is claimed here.
"""
def rotation_gate(page, portrait, landscape, lang, route, slots, expected, out):
    page.set_viewport_size(dict(width=landscape[0], height=landscape[1]))
    screen = page.locator(f'.r251032-shell > [data-r2482-screen="{route}"]')
    screen.wait_for(state='visible')
    rail = page.locator('.r251032-career-rail')
    button = rail.locator(f'[data-r23-tab="{route}"]')
    button.focus()
    assert button.evaluate('e=>document.activeElement===e'), 'initial focus not established'
    page.evaluate('window.__mfwQaPriorFocus=document.activeElement')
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
    assert page.evaluate('document.activeElement===window.__mfwQaPriorFocus'), 'focus was not restored'
    assert slots(page) == expected, 'save bytes changed after rotation'
    page.evaluate('delete window.__mfwQaPriorFocus')
    return dict(lang=lang, route=route, portrait=list(portrait), landscape=list(landscape),
                status='PASS', checks=['modal gate', 'workspace hidden', 'focus trapped on entry',
                'language', 'Escape blocked', 'same route', 'focus restored', 'save bytes unchanged'])
