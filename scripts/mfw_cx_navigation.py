"""Exercise the actual visible menu on mobile, or the original rail on desktop.
Never invoke hidden DOM controls, game commands, or direct page state."""
def navigate(p, key, method='tap'):
    attr='data-r23-act' if key in ('close','export','settings') else 'data-r23-tab'
    source=p.locator(f'.r251032-career-rail [{attr}="{key}"]')
    if source.is_visible():
        getattr(source,method)()
    else:
        getattr(p.locator('[data-mfw128-shortcut="main"]'),method)()
        menu=p.locator('dialog[data-mfw-cx1-menu="main"][open]')
        menu.wait_for()
        getattr(menu.locator(f'[data-mfw128-option="{key}"]'),method)()
        menu.wait_for(state='hidden')

def section(p, source, method='tap'):
    if source.is_visible():
        getattr(source,method)()
        return
    # TRX-01: use the real three-button destination before its contextual filter.
    route=source.get_attribute('data-r24-view')
    if route and p.locator('[data-mfw-trx]').count():
        group='sell' if route in ('sell','loans') else 'activity' if route in ('negotiations','history','reports') else 'buy'
        primary=p.locator(f'[data-mfw-trx-primary="{group}"]')
        if primary.get_attribute('aria-pressed')!='true':
            getattr(primary,method)()
        if source.get_attribute('aria-pressed')=='true':
            return
        direct=p.locator(f'[data-mfw-trx-route="{route}"]:visible')
        if direct.count():
            getattr(direct.first,method)()
            return
    key=source.get_attribute('data-mfw-cx1-option')
    assert key, 'Hidden section has no labelled menu route'
    rail=source.locator('xpath=ancestor::aside[contains(@class,"r251032-section-rail")][1]')
    getattr(rail.locator(':scope > .mfw128-shortcut'),method)()
    menu=p.locator('dialog[data-mfw-cx1-menu="sections"][open]')
    menu.wait_for()
    getattr(menu.locator(f'[data-mfw128-option="{key}"]'),method)()
    menu.wait_for(state='hidden')


def decide(p, accept, method='tap', screenshot=None):
    """Use the actual MFW modal above the active screen, including nested forms."""
    d=p.locator('dialog[data-mfw-decision][open]')
    d.wait_for()
    assert d.count()==1
    assert d.locator('h2').inner_text().strip()
    copy=d.locator('#mfw-decision-copy').inner_text()
    assert copy.strip()
    assert d.evaluate("""el=>el.matches(':modal') && el.scrollWidth<=el.clientWidth+1 &&
      [...el.querySelectorAll('button')].every(b=>{
        const r=b.getBoundingClientRect();
        return r.height>=44 && r.left>=0 && r.right<=innerWidth+1 &&
          r.top>=0 && r.bottom<=innerHeight+1 && document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===b;
      })""")
    if screenshot:p.screenshot(path=str(screenshot))
    if method=='escape':
        assert not accept
        p.keyboard.press('Escape')
    else:
        getattr(d.locator('[data-decision-accept]' if accept else '[data-decision-cancel]'),method)()
    d.wait_for(state='detached')
    return copy
