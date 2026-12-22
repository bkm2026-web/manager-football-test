"""TRX-03: real visible transfer controls, synthetic saves, actual engine writes.
Invoked by the existing practical Market CI. No production or physical-device claim.
"""
from mfw_cx_navigation import decide, navigate

def run_transfer_journeys(browser, root, h, report, ok):
    for lang,w,he,touch in [('en',732,292,True),('ro',1366,768,False)]:
        method='tap' if touch else 'click'
        ctx=browser.new_context(viewport={'width':w,'height':he},has_touch=touch,is_mobile=touch,service_workers='block',reduced_motion='reduce')
        ctx.route('**/*',lambda route:route.abort())
        p=h.boot(ctx,root,report['errors'],{'mf.global.language.v1':lang,'mf.interface.theme.v1':'compact'})
        p.set_default_timeout(12000)
        decision={'accept':True,'events':[]}
        def click(loc):
            loc.wait_for(state='visible')
            assert loc.is_enabled()
            getattr(loc,method)()
            if p.locator('dialog[data-mfw-decision][open]').count():
                decide(p,decision['accept'],method)
                decision['events'].append(('confirm',decision['accept']))
        def raw():
            return p.evaluate('keys=>keys.map(k=>localStorage.getItem(k))',h.SLOT_KEYS)
        def snap(slot):
            return p.evaluate("""k=>{const C=MFR23Career,s=C.unpack(localStorage.getItem(k)),v=C.market(s),f=C.finance(s);return {rev:s.rev,season:C.seasonNumber(s),players:C.user(s).players.map(p=>p.id).sort(),contracts:s.squad.players,cash:f.balance,wages:f.periodWages,dealCount:v.dealCount,deals:v.deals,threads:v.evolution.threads,outbound:v.outboundCount};}""",h.SLOT_KEYS[slot])
        def advance(slot,old):
            p.wait_for_function("a=>MFR23Career.unpack(localStorage.getItem(a.key)).rev>a.rev",arg={'key':h.SLOT_KEYS[slot],'rev':old['rev']})
            n=snap(slot)
            assert n['rev']==old['rev']+1,(old['rev'],n['rev'])
            return n
        def destination(group):
            b=p.locator(f'[data-mfw-trx-primary="{group}"]:visible')
            click(b)
            assert b.get_attribute('aria-pressed')=='true'
            assert p.locator('[data-mfw-trx-primary]:visible').count()==3
        def enter(slot):
            click(p.locator(f'#r23-entry [data-r23-slot="{slot+1}"]'))
            navigate(p,'market',method)
            destination('buy')
        def profile(row):
            click(row.locator(':scope > .r24114-player-line'))
            if not p.locator('dialog.r24114-profile-dialog[open]').count():
                click(p.locator('.mfw-adaptive-player-pane:visible .mfw-adaptive-open'))
            d=p.locator('dialog.r24114-profile-dialog[open]')
            d.wait_for(state='visible')
            assert d.count()==1
            return d
        def no_deal_change(old,new):
            assert (new['players'],new['contracts'],new['cash'],new['wages'],new['dealCount'])==(old['players'],old['contracts'],old['cash'],old['wages'],old['dealCount'])
        def refuse(button):
            saved=raw();n=len(decision['events'])
            decision['accept']=False
            try:click(button)
            finally:decision['accept']=True
            assert len(decision['events'])==n+1 and decision['events'][-1]==('confirm',False)
            assert raw()==saved,'Dismissed transaction changed a career'
        def negotiate(slot,before,button):
            other=raw()
            click(button)
            pending=advance(slot,before)
            no_deal_change(before,pending)
            assert len(pending['threads'])==1
            desk=p.locator('[data-mfw112-desk]:visible')
            desk.wait_for(state='visible')
            assert p.locator('[data-mfw-trx-primary="activity"][aria-pressed="true"]:visible').count()==1
            for _ in range(4):
                if pending['threads'][0]['agreed']:break
                click(desk.locator('[data-r23-act="market-counter"]:visible'))
                pending=advance(slot,pending)
                no_deal_change(before,pending)
            t=pending['threads'][0]
            assert t['agreed']
            action=desk.locator('[data-r23-act="market-confirm"]:visible')
            refuse(action)
            click(action)
            done=advance(slot,pending)
            assert not done['threads'] and done['dealCount']==before['dealCount']+1
            assert all(raw()[i]==other[i] for i in range(len(other)) if i!=slot),'Other save slot changed'
            return done,t
        try:
            # Slot 1 starts fresh. Slot 2 has one real engine purchase as fixture,
            # so outbound loan can be exercised independently of slot 1 sale.
            fixture=p.evaluate("""keys=>{const C=MFR23Career,s=C.createCurrent({country:'ROU',manager:'QA',name:'Transfer QA',seed:42,color:'#15803d'}),v=C.market(s),o=v.offers.find(o=>o.clubId&&o.canBuy&&o.cost<=v.budget&&o.player.role==='MID');if(!o||!v.open||!v.canExpand)throw Error('Missing purchase fixture');let b=C.commandCurrent(s,{type:'market-propose',proposal:{type:'market-buy',mode:'expand',id:o.player.id,out:null,quote:o.quote,years:2,negotiation:{version:1,feePercent:100,wagePercent:100}}});let t=C.market(b).evolution.threads[0];for(let i=0;i<4&&!t.agreed;i++){b=C.commandCurrent(b,{type:'market-counter',threadId:t.id});t=C.market(b).evolution.threads[0];}if(!t.agreed)throw Error('Missing agreed purchase');b=C.commandCurrent(b,{type:'market-confirm',threadId:t.id});if(!C.market(b).sales.some(o=>o.canReduce)||!C.market(b).outboundOffers.length)throw Error('Missing sale/loan fixture');localStorage.setItem(keys[0],C.pack(s));localStorage.setItem(keys[1],C.pack(b));window.dispatchEvent(new StorageEvent('storage',{key:null}));return {buy:o.player.id};}""",h.SLOT_KEYS)
            enter(0)
            before=snap(0);initial=raw()
            destination('sell')
            assert p.locator('[data-mfw-trx-own]').evaluate_all('es=>es.map(e=>e.dataset.mfwTrxOwn).sort()')==before['players']
            # FREE-03.2a: the senior floor is 13, so a founding squad above it may reduce; no reduce sale is disabled.
            assert p.locator('[data-r23-act="market-sell"][data-r247d2-mode="reduce"]:disabled').count()==0
            destination('buy')
            d=profile(p.locator('[data-r24-target="'+fixture['buy']+'"]'))
            click(d.locator('[data-r251032-page-button="2"]'))
            assert raw()==initial
            done,t=negotiate(0,before,d.locator('[data-r23-act="market-buy"][data-r247d2-mode="expand"]:visible'))
            ident=fixture['buy'];deal=done['deals'][0]
            assert set(done['players'])==set(before['players'])|{ident}
            assert deal['kind']=='purchase' and deal['mode']=='expand' and deal['in']['id']==ident and deal['out'] is None
            assert done['cash']==before['cash']-t['fee'] and deal['amount']==-t['fee']
            assert done['wages']==before['wages']+t['wage'] and done['contracts'][ident]['wage']==t['wage']
            assert done['contracts'][ident]['expires']==before['season']+t['years']-1
            ok(lang+' TRX-03 actual Buy, proposal, dismiss, confirm; contract and cash',fee=t['fee'],cashBefore=before['cash'],cashAfter=done['cash'],viewport=[w,he])
            destination('sell')
            sale=p.evaluate("""k=>{const C=MFR23Career,s=C.unpack(localStorage.getItem(k)),o=C.market(s).sales.find(o=>o.canReduce);return o&&o.player.id;}""",h.SLOT_KEYS[0])
            assert sale
            d=profile(p.locator('[data-mfw-trx-own="'+sale+'"]'))
            sold,t=negotiate(0,done,d.locator('[data-r23-act="market-sell"][data-r247d2-mode="reduce"]:visible'))
            deal=sold['deals'][0]
            assert set(sold['players'])==set(done['players'])-{sale}
            assert sale not in sold['contracts'] and sold['wages']==done['wages']-done['contracts'][sale]['wage']
            assert deal['kind']=='sale' and deal['mode']=='reduce' and deal['out']['id']==sale and deal['in'] is None
            assert sold['cash']==done['cash']+t['fee'] and deal['amount']==t['fee']
            destination('sell')
            assert p.locator('[data-mfw-trx-own="'+sale+'"]').count()==0
            assert snap(0)==sold
            ok(lang+' TRX-03 actual Sell without forced replacement; roster and cash',fee=t['fee'],cashBefore=done['cash'],cashAfter=sold['cash'],viewport=[w,he])
            navigate(p,'close',method)
            enter(1)
            before=snap(1);other=raw()
            destination('sell')
            loan=p.evaluate("""k=>{const C=MFR23Career,s=C.unpack(localStorage.getItem(k)),o=C.market(s).outboundOffers[0];return o&&{id:o.player.id,fee:o.fee,club:o.clubId};}""",h.SLOT_KEYS[1])
            assert loan
            d=profile(p.locator('[data-mfw-trx-own="'+loan['id']+'"]'))
            button=d.locator('[data-r23-act="loan-out"]:visible')
            refuse(button)
            click(button)
            done=advance(1,before);deal=done['deals'][0];ident=loan['id']
            assert set(done['players'])==set(before['players'])-{ident}
            assert done['cash']==before['cash']+loan['fee'] and deal['amount']==loan['fee']
            assert done['wages']==before['wages']-before['contracts'][ident]['wage']
            assert deal['kind']=='loan' and deal['mode']=='outbound' and deal['out']['id']==ident and deal['clubId']==loan['club']
            assert deal['ownerContract']=={k:before['contracts'][ident][k] for k in ('expires','wage')}
            assert deal['terms']['contractEnd']==before['season'] and done['outbound']==before['outbound']+1
            assert done['dealCount']==before['dealCount']+1 and raw()[0]==other[0] and raw()[2]==other[2]
            ok(lang+' TRX-03 actual outbound Loan; retained owner contract, exact fee and other slots',fee=loan['fee'],cashBefore=before['cash'],cashAfter=done['cash'],viewport=[w,he])
        finally:
            ctx.close()
