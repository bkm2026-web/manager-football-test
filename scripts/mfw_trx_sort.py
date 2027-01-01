"""TRX-05 visible sorting and one-step standard acceptance on touch and desktop."""
from mfw_cx_navigation import decide, navigate, section

def run_sort_journeys(browser, root, h, report, ok):
    for lang,w,he,touch in [('en',732,292,True),('ro',1366,768,False)]:
        method='tap' if touch else 'click'
        ctx=browser.new_context(viewport={'width':w,'height':he},has_touch=touch,is_mobile=touch,service_workers='block',reduced_motion='reduce')
        ctx.route('**/*',lambda route:route.abort())
        p=h.boot(ctx,root,report['errors'],{'mf.global.language.v1':lang,'mf.interface.theme.v1':'compact'})
        p.set_default_timeout(12000)
        decision={'accept':False,'count':0}
        def click(loc):
            loc.wait_for(state='visible')
            getattr(loc,method)()
            if p.locator('dialog[data-mfw-decision][open]').count():
                decide(p,decision['accept'],method)
                decision['count']+=1
        def raw():
            return p.evaluate('keys=>keys.map(k=>localStorage.getItem(k))',h.SLOT_KEYS)
        def state():
            return p.evaluate("""k=>{const C=MFR23Career,s=C.unpack(localStorage.getItem(k)),v=C.market(s);return {rev:s.rev,cash:C.finance(s).balance,players:C.user(s).players.map(p=>p.id),deals:v.deals,threads:v.evolution.threads};}""",h.SLOT_KEYS[0])
        def route(key):
            section(p,p.locator(f'.r251032-market-nav [data-r24-view="{key}"]'),method)
            rail=p.locator('.r251032-market-rail')
            assert rail.evaluate("""e=>{const r=e.getBoundingClientRect(),bs=[...e.querySelectorAll('.mfw-trx-primary>button,.mfw-trx-context')].filter(x=>x.getClientRects().length);return e.scrollHeight<=e.clientHeight+2&&bs.every(b=>{const q=b.getBoundingClientRect();return q.height>=20&&q.top>=r.top-1&&q.bottom<=r.bottom+1&&q.right<=r.right+1;});}"""),key
            assert p.locator('.r251032-market-body>.r24112-market-head:visible').count()==0
        def sort(kind,field,numeric=True):
            head=p.locator(f'[data-mfw-trx-sort-heading="{kind}"]:visible')
            head.wait_for()
            target=head.locator(f'[data-mfw-trx-sort="{field}"]')
            parent=head.locator('xpath=..')
            before=raw()
            def verify(direction):
                assert target.get_attribute('data-mfw-trx-direction')==direction
                if kind=='offer':verify_picker(field,direction)
                values=parent.evaluate("""(e,key)=>[...e.children].filter(n=>n.dataset.r24121Row||n.dataset.mfwTrxSortRow).map(n=>{const r=JSON.parse(n.dataset.r24121Row||n.dataset.mfwTrxSortRow);return (key==='club'&&Object.hasOwn(r,'sortClub')?r.sortClub:r[key])??null;})""",field)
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
        def verify_geometry(kind):
            header=p.locator(f'[data-mfw-trx-sort-heading="{kind}"]:visible')
            header.wait_for()
            metrics=header.evaluate("""h=>{
             const list=h.parentElement,screen=list.closest('.r2482-screen'),a=list.getBoundingClientRect(),s=screen.getBoundingClientRect();
             const fields=[...h.querySelectorAll('[data-mfw-trx-sort]')].map(b=>b.dataset.mfwTrxSort);
             const rows=[...list.querySelectorAll(':scope > .r24114-list-row > .r24114-player-line')];
             const rect=e=>e.getBoundingClientRect(),issues=[];
             for(const f of fields){
              const cell=h.querySelector('[data-field="'+f+'"]'),q=rect(cell),button=rect(cell.querySelector('button'));
              // UX-04: short landscape has compact data headers. Keep the desktop target.
              const compact=matchMedia('(orientation:landscape) and (max-height:500px)').matches;
              if(button.width<24||button.height<(compact?24:43.9))issues.push([f,'header',q.width,button.height]);
              for(const row of [rows[0],rows.at(-1)].filter(Boolean)){
               const el=row.querySelector('[data-field="'+f+'"]'),r=el&&rect(el);
               if(!r||r.width<=0||Math.abs(r.left-q.left)>2||Math.abs(r.right-q.right)>2)issues.push([f,'alignment',q.left,r?.left,q.right,r?.right]);
              }
             }
             const visibleWidth=Math.max(0,Math.min(a.right,s.right,innerWidth)-Math.max(a.left,s.left,0)),visibleHeight=Math.max(0,Math.min(a.bottom,s.bottom,innerHeight)-Math.max(a.top,s.top,0));
             return {fields,issues,listArea:Math.round(1000*visibleWidth*visibleHeight/(s.width*s.height))/1000,width:list.clientWidth,scrollWidth:list.scrollWidth,outerOverflow:document.scrollingElement.scrollWidth-innerWidth,rows:rows.length};
            }""")
            assert not metrics['issues'],metrics
            assert metrics['outerOverflow']<=2,metrics
            assert metrics['scrollWidth']<=metrics['width']+2,metrics
            assert metrics['listArea']>=.65,metrics
            return metrics
        def verify_picker(field,direction):
            values={('gain','desc'):'gain',('ovr','desc'):'quality',('fee','asc'):'cost',('age','asc'):'age'}
            expected=values.get((field,direction),field+':'+direction)
            selector=p.locator('[data-r24104-market-sort]')
            assert selector.input_value()==expected,(field,direction,selector.input_value())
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
            first_geometry=verify_geometry('offer')
            assert first_geometry['fields']==['name','role','age','ovr','gain','fee','club']
            # Only the visible table header owns sorting; hidden legacy select tracks it.
            assert p.locator('[data-mfw128-shortcut="filters"]:visible,.r251032-filter-trigger:visible').count()==0
            target=p.locator('[data-mfw-trx-sort-heading="offer"] [data-mfw-trx-sort="ovr"]')
            if target.get_attribute('data-mfw-trx-direction')=='desc':click(target)
            if target.get_attribute('data-mfw-trx-direction')!='asc':click(target)
            click(target)
            assert p.locator('[data-r24104-market-sort]').input_value()=='quality'
            assert target.get_attribute('data-mfw-trx-direction')=='desc'
            geometry=[first_geometry,verify_geometry('offer')]
            if touch:
                p.set_viewport_size({'width':812,'height':369})
                p.wait_for_function("()=>MFWAdaptive.profile()==='mobile-extended'")
                geometry.append(verify_geometry('offer'))
                p.set_viewport_size({'width':w,'height':he})
                p.wait_for_function("()=>MFWAdaptive.profile()==='mobile-compact'")
            route('club');geometry.append(verify_geometry('offer'));sort('offer','age')
            route('free');geometry.append(verify_geometry('offer'));sort('offer','age')
            route('all')
            assert p.locator('[data-mfw-trx-sort-heading="offer"] [data-mfw-trx-sort="ovr"]').get_attribute('data-mfw-trx-direction')=='desc'
            route('sell');sort('sale','age');sort('sale','fee')
            geometry.append(verify_geometry('sale'))
            ok(lang+' TRX-06 aligned columns, real filter-picker synchronization, responsive list share',viewport=[w,he],geometry=geometry)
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
            route('history');sort('history','amount');sort('history','date')
            assert p.locator('[data-r24-deal]').evaluate_all("""(es,args)=>{const C=MFR23Career,s=C.unpack(localStorage.getItem(args.key)),deals=new Map(C.market(s).deals.map(d=>[String(d.id),d])),span=MFWCalendar.SEASON_DAYS;return es.length>=2&&es.every(e=>{const actual=deals.get(e.dataset.r24Deal),data=JSON.parse(e.dataset.mfwTrxSortRow),cell=e.querySelector('.mfw-trx-history-line [data-field=date]');if(!actual||!Number.isSafeInteger(actual.day)||actual.day<1)return false;const season=Math.floor((actual.day-1)/span)+1,day=(actual.day-1)%span+1,expected='S'+season+' · '+(args.lang==='ro'?'Ziua':'Day')+' '+day;return cell&&cell.getClientRects().length&&data.date===actual.day&&cell.textContent===expected;});}""",{'key':h.SLOT_KEYS[0],'lang':lang}),'Visible date must match stored sporting day, not just row metadata'
            summary=p.locator('[data-r24-deal] .mfw-trx-history-line').first
            saved=raw()
            click(summary)
            assert p.locator('[data-r24-deal] .mfw-trx-history-details[open] .mfw-trx-history-extra:visible').count()==1
            click(summary)
            assert p.locator('[data-r24-deal] .mfw-trx-history-details[open]').count()==0 and raw()==saved
            assert p.locator('[data-mfw-trx-sort-heading="history"]').evaluate("""h=>{const r=h.parentElement.querySelector('.mfw-trx-history-line');return [...h.children].every(c=>{const q=r.querySelector('[data-field='+c.dataset.field+']');if(!q)return false;const a=c.getBoundingClientRect(),b=q.getBoundingClientRect();return Math.abs(a.left-b.left)<=3&&Math.abs(a.right-b.right)<=3;});}"""),'History columns not aligned'
            ok(lang+' TRX-05 actual column toggles, separate Age/Fee/Club, quick buy/sell, cancel, exact writes',viewport=[w,he])
        finally:
            ctx.close()
