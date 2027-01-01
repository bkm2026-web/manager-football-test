"""TRX-04: listing persistence and real AI demand through actual visible controls."""
from mfw_cx_navigation import decide, navigate

def run_listing_journeys(browser, root, h, report, ok):
    for lang,w,he,touch in [('en',732,292,True),('ro',1366,768,False)]:
        method='tap' if touch else 'click'
        ctx=browser.new_context(viewport={'width':w,'height':he},has_touch=touch,is_mobile=touch,service_workers='block',reduced_motion='reduce')
        ctx.route('**/*',lambda route:route.abort())
        p=h.boot(ctx,root,report['errors'],{'mf.global.language.v1':lang,'mf.interface.theme.v1':'compact'})
        p.set_default_timeout(12000)
        decisions=[]
        def click(loc):
            loc.wait_for(state='visible')
            assert loc.is_enabled()
            getattr(loc,method)()
            if p.locator('dialog[data-mfw-decision][open]').count():
                decide(p,True,method)
                decisions.append('confirm')
        def raw():
            return p.evaluate('keys=>keys.map(k=>localStorage.getItem(k))',h.SLOT_KEYS)
        def snap():
            return p.evaluate("""k=>{const C=MFR23Career,s=C.unpack(localStorage.getItem(k)),v=C.market(s);return {rev:s.rev,players:C.user(s).players.map(p=>p.id).sort(),cash:v.finance.balance,wages:v.finance.periodWages,deals:v.dealCount,listed:v.saleList,bid:v.sales.some(o=>o.player.id==='r23:club:p7')};}""",h.SLOT_KEYS[0])
        def advance(old):
            p.wait_for_function('a=>MFR23Career.unpack(localStorage.getItem(a.key)).rev>a.rev',arg={'key':h.SLOT_KEYS[0],'rev':old['rev']})
            n=snap()
            assert n['rev']==old['rev']+1
            assert (n['players'],n['cash'],n['wages'],n['deals'])==(old['players'],old['cash'],old['wages'],old['deals'])
            return n
        def enter():
            click(p.locator('#r23-entry [data-r23-slot="1"]'))
            navigate(p,'market',method)
            click(p.locator('[data-mfw-trx-primary="sell"]:visible'))
        def row():
            return p.locator('[data-mfw-trx-own="r23:club:p7"]')
        def profile():
            d=p.locator('dialog.r24114-profile-dialog[open]')
            if not d.count():
                click(row().locator(':scope > .r24114-player-line'))
                if not d.count():
                    click(p.locator('.mfw-adaptive-player-pane:visible .mfw-adaptive-open'))
            d.wait_for(state='visible')
            return d
        try:
            p.evaluate("""keys=>{const C=MFR23Career,make=()=>C.createCurrent({country:'ROU',manager:'QA',name:'Transfer QA',seed:2,color:'#15803d'});localStorage.setItem(keys[0],C.pack(make()));localStorage.setItem(keys[1],C.pack(make()));window.dispatchEvent(new StorageEvent('storage',{key:null}));}""",h.SLOT_KEYS)
            enter()
            old=snap();original=raw()
            assert old['listed']==[] and not old['bid']
            assert row().get_attribute('data-mfw-trx-listed')=='false'
            d=profile()
            click(d.locator('[data-r23-act="market-list-sale"][data-mfw-trx-set-listed="true"]:visible'))
            n=advance(old)
            assert decisions==['confirm']
            assert n['listed']==['r23:club:p7'] and n['bid']
            assert row().get_attribute('data-mfw-trx-listed')=='true'
            assert raw()[1:]==original[1:]
            d=p.locator('dialog.r24114-profile-dialog[open]')
            if d.count():click(d.locator(':scope > header > button'))
            saved=raw()
            navigate(p,'close',method)
            enter()
            assert raw()==saved and snap()==n
            assert row().get_attribute('data-mfw-trx-listed')=='true'
            d=profile()
            click(d.locator('[data-r23-act="market-list-sale"][data-mfw-trx-set-listed="false"]:visible'))
            final=advance(n)
            assert final['listed']==[] and not final['bid']
            assert row().get_attribute('data-mfw-trx-listed')=='false'
            assert raw()[1:]==original[1:]
            ok(lang+' TRX-04 list, generated eligible bid, reopen, withdraw; exact cash and roster unchanged',viewport=[w,he])
        finally:
            ctx.close()
