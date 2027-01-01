"""SQX-01: visible Squad navigation and column sorting, no career writes."""
def check_squad_center(p,method,raw):
    screen=p.locator('.r2482-screen[data-mfw-sqx]')
    saved=raw(p)
    def tap(loc):
        loc.wait_for(state='visible')
        getattr(loc,method)()
    def geometry(view):
        assert screen.get_attribute('data-mfw-sqx')==view
        rail=screen.locator('.mfw-sqx-rail')
        assert rail.evaluate("""e=>{const r=e.getBoundingClientRect(),items=[...e.querySelectorAll('[data-mfw-sqx-view],[data-mfw-sqx-tool],[data-mfw-sqx-selection]')].filter(b=>b.getClientRects().length);return items.length>=4&&e.scrollHeight<=e.clientHeight+2&&items.every(b=>{const q=b.getBoundingClientRect();return q.height>=24&&q.top>=r.top-1&&q.bottom<=r.bottom+1&&q.left>=r.left-1&&q.right<=r.right+1;});}"""),'Squad rail scrolls or clips'
        assert screen.locator('.r24114-list-toolbar:visible,[data-mfw128-shortcut="filters"]:visible').count()==0
        head=screen.locator('[data-mfw-trx-sort-heading="squad"]')
        fields=['name','role','age','ovr','energy','status'] if view=='players' else ['name','role','age','ovr','expires','wage','status']
        assert head.locator('[data-mfw-trx-sort]').evaluate_all('es=>es.map(e=>e.dataset.mfwTrxSort)')==fields
        metrics=head.evaluate("""h=>{const l=h.parentElement,s=h.closest('.r2482-screen'),a=l.getBoundingClientRect(),b=s.getBoundingClientRect(),r=l.querySelector(':scope>.r24114-list-row>.r24114-player-line'),cells=[...h.querySelectorAll('[data-field]:has(button)')],aligned=cells.every(c=>{const cell=r.querySelector('[data-field='+c.dataset.field+']'),x=c.getBoundingClientRect(),y=cell?.getBoundingClientRect();return y&&Math.abs(x.left-y.left)<=2&&Math.abs(x.right-y.right)<=2;});return {aligned,area:Math.max(0,Math.min(a.right,b.right,innerWidth)-Math.max(a.left,b.left,0))*Math.max(0,Math.min(a.bottom,b.bottom,innerHeight)-Math.max(a.top,b.top,0))/(b.width*b.height),overflow:l.scrollWidth-l.clientWidth};}""")
        assert metrics['aligned'] and metrics['overflow']<=2,metrics
        assert metrics['area']>=(.68 if method=='click' else .70),metrics
        return metrics
    def sort(field):
        head=screen.locator('[data-mfw-trx-sort-heading="squad"]')
        b=head.locator('[data-mfw-trx-sort="'+field+'"]')
        for _ in range(2):
            tap(b)
            direction=b.get_attribute('data-mfw-trx-direction')
            result=head.evaluate("""(h,args)=>{const a=[...h.parentElement.querySelectorAll(':scope>.r24114-list-row')].map(e=>JSON.parse(e.dataset.r24121Row)[args.field]??null),known=a.filter(v=>v!==null&&v!==''),coll=new Intl.Collator(document.documentElement.lang||'en',{numeric:true,sensitivity:'base'}),sign=args.dir==='asc'?1:-1;return a.slice(0,known.length).every((v,i)=>v===known[i])&&known.slice(1).every((v,i)=>sign*(typeof v==='number'&&typeof known[i]==='number'?known[i]-v:coll.compare(String(known[i]),String(v)))<=0);}""",{'field':field,'dir':direction})
            assert result,(field,direction)
        assert raw(p)==saved,'Sort changed career'
    tap(screen.locator('[data-mfw-sqx-view="players"]'))
    results={'players':geometry('players')}
    for field in ('name','role','age','ovr','energy','status'):sort(field)
    last=screen.locator('[data-mfw-trx-sort-heading="squad"] [data-mfw-trx-sort="status"]').get_attribute('data-mfw-trx-direction')
    tap(screen.locator('[data-mfw-sqx-view="contracts"]'))
    results['contracts']=geometry('contracts')
    for field in ('name','role','age','ovr','expires','wage','status'):sort(field)
    tap(screen.locator('[data-mfw-sqx-view="players"]'))
    assert screen.locator('[data-mfw-trx-sort-heading="squad"] [data-mfw-trx-sort="status"]').get_attribute('data-mfw-trx-direction')==last
    # The actual optional position/situation picker moved to the side, not duplicated.
    selection=screen.locator('[data-mfw-sqx-selection]')
    tap(selection)
    picker=p.locator('dialog.r251031-picker[open]')
    options=picker.locator('button.r251031-option')
    assert options.count()>=5
    # First role after All (native select order, both languages).
    tap(options.nth(1))
    value=screen.locator('[data-r24104-squad-filter]').input_value()
    assert value in ('GK','DEF','MID','FWD')
    assert screen.locator('.r24114-list-row').evaluate_all('(es,r)=>es.length>0&&es.every(e=>JSON.parse(e.dataset.r24121Row).role===r)',value)
    tap(screen.locator('[data-mfw-sqx-selection]'))
    tap(p.locator('dialog.r251031-picker[open] button.r251031-option').first)
    assert screen.locator('[data-r24104-squad-filter]').input_value()=='all'
    assert raw(p)==saved
    return results
