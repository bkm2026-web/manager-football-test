"""TRX-05 visible sorting and one-step standard acceptance on touch and desktop."""
from mfw_cx_navigation import navigate, section

def run_sort_journeys(browser, root, h, report, ok):
    for lang,w,he,touch in [('en',732,292,True),('ro',1366,768,False)]:
        method='tap' if touch else 'click'
        ctx=browser.new_context(viewport={'width':w,'height':he},has_touch=touch,is_mobile=touch,service_workers='block',reduced_motion='reduce')
        ctx.route('**/*',lambda route:route.abort())
        p=h.boot(ctx,root,report['errors'],{'mf.global.language.v1':lang,'mf.interface.theme.v1':'compact'})
        p.set_default_timeout(12000)
        decision={'accept':False,'count':0}
        def confirm(d):
            decision['count']+=1
            if decision['accept']:d.accept()
            else:d.dismiss()
        p.on('dialog',confirm)
        def click(loc):
            loc.wait_for(state='visible')
            getattr(loc,method)()
        def raw():
            return p.evaluate('keys=>keys.map(k=>localStorage.getItem(k))',h.SLOT_KEYS)
        def state():
            return p.evaluate("""k=>{const C=MFR23Career,s=C.unpack(localStorage.getItem(k)),v=C.market(s);return {rev:s.rev,cash:C.finance(s).balance,players:C.user(s).players.map(p=>p.id),deals:v.deals,threads:v.evolution.threads};}""",h.SLOT_KEYS[0])
        def route(key):
            section(p,p.locator(f'.r251032-market-nav [data-r24-view="{key}"]'),method)
        def sort(kind,field,numeric=True):
            head=p.locator(f'[data-mfw-trx-sort-heading="{kind}"]:visible')
            head.wait_for()
            target=head.locator(f'[data-mfw-trx-sort="{field}"]')
            parent=head.locator('xpath=..')
            before=raw()
            def verify(direction):
                assert target.get_attribute('data-mfw-trx-direction')==direction
                values=parent.evaluate("""(e,key)=>[...e.children].filter(n=>n.dataset.r24121Row||n.dataset.mfwTrxSortRow).map(n=>JSON.parse(n.dataset.r24121Row||n.dataset.mfwTrxSortRow)[key]??null)""",field)
                assert len(values)>1
                present=[v for v in values if v is not None and v!='']
                assert values[:len(present)]==present,'Missing value not last'
                if numeric:assert present==sorted(present,reverse=direction=='desc'),(kind,field,direction,values)
                else:
                    assert parent.evaluate("""(e,args)=>{const a=[...e.children].filter(n=>n.dataset.r24121Row||n.dataset.mfwTrxSortRow).map(n=>JSON.parse(n.dataset.r24121Row||n.dataset.mfwTrxSortRow)[args.field]).filter(v=>v!=null&&v!=='');const c=new Intl.Collator(args.lang,{sensitivity:'base',numeric:true});return a.slice(1).every((v,i)=>(args.dir==='desc'?-1:1)*c.compare(a[i],v)<=0);}""",{'field':field,'lang':lang,'dir':direction})
            first='desc' if target.get_attribute('data-mfw-trx-direction')=='asc' else 'asc'
            click(target);verify(first)
            click(target);verify('asc' if first=='desc' else 'desc')
            assert raw()==before,'Sorting wrote career data'
        def profile(row):
            click(row.locator(':scope > .r24114-player-line'))
            d=p.locator('dialog.r24114-profile-dialog[open]')
            if not d.count():click(p.locator('.mfw-adaptive-player-pane:visible .mfw-adaptive-open'))
            d.wait_for()
            return d
        def accept(row,before):
            d=profile(row);button=d.locator('[data-r23-act="market-accept"]:visible')
            saved=raw();n=decision['count'];decision['accept']=False
            click(button);assert decision['count']==n+1 and raw()==saved
            decision['accept']=True;click(button)
            p.wait_for_function('a=>MFR23Career.unpack(localStorage.getItem(a.key)).rev>a.rev',arg={'key':h.SLOT_KEYS[0],'rev':before['rev']})
            after=state();assert after['rev']==before['rev']+1 and not after['threads']
            assert raw()[1:]==saved[1:]
            return after
        try:
            fixture=p.evaluate("""keys=>{const C=MFR23Career,make=()=>C.createCurrent({country:'ROU',manager:'QA',name:'TRX Sort QA',seed:42,color:'#15803d'}),s=make(),v=C.market(s),o=v.offers.find(x=>x.clubId&&x.canBuy&&x.cost<=v.budget&&x.player.role==='MID');localStorage.setItem(keys[0],C.pack(s));localStorage.setItem(keys[1],C.pack(make()));window.dispatchEvent(new StorageEvent('storage',{key:null}));return {id:o.player.id,cost:o.cost};}""",h.SLOT_KEYS)
            click(p.locator('#r23-entry [data-r23-slot="1"]'))
            navigate(p,'market',method)
            assert p.locator('[data-mfw-trx-sort-heading="offer"] [data-mfw-trx-sort]').count()==7
            for field in ('age','ovr','gain','fee','club','role','name'):
                sort('offer',field,field in ('age','ovr','gain','fee'))
            # Fee and Club are separate non-overlapping tracks.
            assert p.locator('[data-mfw-trx-sort-heading="offer"]').evaluate("""e=>{const a=e.querySelector('[data-field=fee]').getBoundingClientRect(),b=e.querySelector('[data-field=club]').getBoundingClientRect();return a.right<=b.left+1&&a.width>0&&b.width>0;}""")
            route('sell');sort('sale','age');sort('sale','fee')
            route('scouting');sort('discovery','age');sort('discovery','estimate')
            route('all')
            before=state()
            bought=accept(p.locator('[data-r24-target="'+fixture['id']+'"]'),before)
            assert bought['cash']==before['cash']-fixture['cost'] and fixture['id'] in bought['players']
            assert bought['deals'][0]['evolution']['rounds']==1
            route('sell')
            sale=p.evaluate("""k=>{const C=MFR23Career,s=C.unpack(localStorage.getItem(k)),o=C.market(s).sales.find(x=>x.canReduce);return {id:o.player.id,fee:o.price};}""",h.SLOT_KEYS[0])
            sold=accept(p.locator('[data-mfw-trx-own="'+sale['id']+'"]'),bought)
            assert sold['cash']==bought['cash']+sale['fee'] and sale['id'] not in sold['players']
            route('history');sort('history','amount')
            ok(lang+' TRX-05 actual column toggles, separate Age/Fee/Club, quick buy/sell, cancel, exact writes',viewport=[w,he])
        finally:
            ctx.close()
