"""G07 rollback rehearsal: HF6 -> FA1 -> temporary, coherently versioned HF6 revert.
Adapted from exact FA1 native harness; same profile and origin throughout.
Not deployable, does not certify Android, and does not restore an older .33 schema.
"""
import argparse, hashlib, http.client, http.server, json, os, re, shutil, socket, subprocess, tempfile, threading, time, urllib.request, urllib.parse
from pathlib import Path
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(description=__doc__)
ap.add_argument('root', type=Path)
ap.add_argument('baseline', type=Path)
ap.add_argument('report', type=Path)
ap.add_argument('--chromium', default=os.environ.get('MF_CHROMIUM', '/usr/bin/chromium'))
ap.add_argument('--baseline-release', default='3.1-seven-worlds-rc8-master-integration-r11-3-r25.10.35')
ap.add_argument('--candidate-release', default='3.1-seven-worlds-rc8-master-integration-r11-3-r25.10.36')
ap.add_argument('--rollback-release', required=True)
a = ap.parse_args()
if len({a.baseline_release,a.candidate_release,a.rollback_release})!=3:
    ap.error('All three release identifiers must differ')
if not re.fullmatch(r'[a-z0-9.-]+-rollback-rehearsal',a.rollback_release):
    ap.error('Temporary rollback release identifier required')
if a.baseline_release == a.candidate_release:
    ap.error('baseline and candidate release must differ')
root = a.root.resolve()
out = a.report.resolve()
out.parent.mkdir(parents=True, exist_ok=True)
r = {'status': 'RUNNING', 'checks': [], 'errors': [], 'limits': 'Disposable local Chromium, real loopback HTTP and native APIs; no public origin, no Android/PWA install UI acceptance.', 'physicalReleaseGate': 'HOLD'}
r['expectedReleases'] = {'baseline': a.baseline_release, 'candidate': a.candidate_release, 'rollback': a.rollback_release}
r['exports'] = []
r['updateDiagnostics'] = []
r['httpRequests'] = []
r['phase'] = 'initial'
r['workerResponses'] = []
r['workerEvents'] = []
r['inPlaceReconnect'] = 'NOT_RUN'
r['restartOnlineRollback'] = 'NOT_RUN'
r['scope'] = 'Native HTTP loopback rollback rehearsal; restore HF6 content with fresh version, known original focus defect is NOT waived; no deploy'
keys = ['mf.r23.1.preview.career', 'mf.r23.1.preview.career.2', 'mf.r23.1.preview.career.3']
sha = lambda b: hashlib.sha256(b).hexdigest()

def persist():
    out.write_text(json.dumps(r, ensure_ascii=False, indent=2) + '\n')

def ok(s):
    r['checks'].append(s)
    persist()
    print('PASS ' + s, flush=True)

def close_panel(p):
    for _ in range(10):
        if not p.locator('dialog[open]').count():
            break
        p.keyboard.press('Escape')
    loc = p.locator('.r251032-career-rail [data-r23-act="close"]')
    if not loc.count():
        loc = p.locator('#r23-panel .r23-top [data-r23-act="close"]')
    loc.click()
    p.locator('#r23-entry').wait_for(state='visible')

def ready(p, suffix, db=False, allow_waiting=False):
    probes = [('release', 's=>document.querySelector(\'meta[name="mf-release"]\')?.content===s', suffix), ('writer and slot', '()=>window.mfCanPlay2915?.() && document.querySelector(\'#r23-entry [data-r23-manage-slot="1"]\')', None)]
    if db:
        probes.append(('native storage', '()=>window.MFWCareerStorageStatus?.mode()==="indexeddb" && !MFWCareerStorageStatus.pending()', None))
    allowed_states = ['ready','waiting'] if allow_waiting else ['ready']
    probes.append(('offline cache', 'states=>!!navigator.serviceWorker.controller && states.includes(MFWRelease.status().state)', allowed_states))
    for label, check, arg in probes:
        try:
            p.wait_for_function(check, arg=arg, timeout=60000)
        except Exception as error:
            diagnostic = p.evaluate("() => ({release:window.MFWRelease?.status(),writer:window.mfCanPlay2915?.(),mode:window.MFWCareerStorageStatus?.mode(),controller:!!navigator.serviceWorker?.controller,block:document.querySelector('#mfw-writer-message')?.textContent})")
            raise RuntimeError(f'{label} for {suffix}: {diagnostic}') from error

def records(p):
    return p.evaluate("ks=>new Promise((resolve,reject)=>{const q=indexedDB.open(MFWCareerStorage.DB,1);q.onerror=()=>reject(q.error);q.onupgradeneeded=()=>q.transaction.abort();q.onsuccess=()=>{const db=q.result,tx=db.transaction(MFWCareerStorage.STORE,'readonly'),os=tx.objectStore(MFWCareerStorage.STORE),rows=[];for(const k of ks){const x=os.get(k);x.onsuccess=()=>rows.push([k,x.result]);}tx.oncomplete=()=>{db.close();resolve(ks.map(k=>rows.find(x=>x[0]===k)?.[1]));};tx.onabort=()=>{db.close();reject(tx.error);};};})", keys)

def check_portable(p, rows, expected):
    actual = p.evaluate("async rows=>Promise.all(rows.map(async x=>x?.raw==null?null:Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(MFR23Slots.portable(x.raw))))).map(b=>b.toString(16).padStart(2,'0')).join('')))", rows)
    assert actual == expected, (actual, expected)

def export_all(p, rows, phase):
    # Actual UI downloads, not a reconstruction of files from IndexedDB.
    for i, row in enumerate(rows,1):
        p.locator(f'#r23-entry [data-r23-manage-slot="{i}"]').click()
        p.locator('[data-r251032-page-button="overview"]').click()
        expected_hash=p.evaluate("async raw=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(MFR23Slots.portable(raw))))).map(b=>b.toString(16).padStart(2,'0')).join('')",row['raw'])
        with p.expect_download(timeout=60000) as ev:
            p.locator('[data-r251032-page="overview"] [data-r23-act="export"]:visible').click()
        exported=Path(ev.value.path()).read_bytes()
        assert sha(exported)==expected_hash
        target=out.parent/'exports'/f'{phase}-slot-{i}.json'
        target.parent.mkdir(parents=True,exist_ok=True)
        target.write_bytes(exported)
        r['exports'].append({'phase':phase,'slot':i,'sha256':expected_hash,'bytes':len(exported)})
        close_panel(p)
        assert records(p)==rows, 'Export mutated native records'
        persist()

def setup_page(ctx):
    p = ctx.new_page()
    p.set_default_timeout(60000)
    p.on('pageerror', lambda e: r['errors'].append(str(e)))
    p.on('dialog', lambda d: d.accept())
    try:
        # Diagnostic only: observe Chromium worker state/errors without forcing
        # an update, changing its lifecycle, or modifying network policy.
        cdp=ctx.new_cdp_session(p)
        for event in ('workerVersionUpdated','workerRegistrationUpdated','workerErrorReported'):
            def receive(params, event=event):
                if len(r['workerEvents'])<400:
                    r['workerEvents'].append({'phase':r['phase'],'event':event,'data':params,'at':time.time()})
            cdp.on('ServiceWorker.'+event,receive)
        cdp.send('ServiceWorker.enable')
    except Exception as e:
        r.setdefault('diagnosticErrors',[]).append('CDP observation: '+str(e))
    return p

def update_snapshot(p, phase, suffix):
    # Read-only diagnostics: inspect registrations/markers, never repair, delete,
    # unregister or skipWaiting outside the application's normal update path.
    data = p.evaluate("""async () => {
      const reg=await navigator.serviceWorker.getRegistration();
      const worker=w=>w?{state:w.state,scriptURL:w.scriptURL}:null;
      const cacheNames=await caches.keys();
      const entries=[];
      for(const name of cacheNames){
        if(!name.startsWith('mf-cache-'))continue;
        const cache=await caches.open(name), keys=await cache.keys();
        const marker=keys.find(k=>new URL(k.url).pathname.endsWith('/.mf-release-cache'));
        const response=marker?await cache.match(marker):null;
        entries.push({name,resources:keys.length,signature:response?await response.text():null});
      }
      return {online:navigator.onLine,status:window.MFWRelease?.status(),
        registration:reg?{scope:reg.scope,active:worker(reg.active),
          installing:worker(reg.installing),waiting:worker(reg.waiting)}:null,
        controller:worker(navigator.serviceWorker.controller),caches:entries,
        release:document.querySelector('meta[name="mf-release"]')?.content};
    }""")
    item={'phase':phase,'expected':suffix,'at':time.time(),'browser':data,
          'httpRequests':len(r['httpRequests'])}
    r['updateDiagnostics'].append(item)
    persist()
    print('UPDATE_DIAGNOSTIC '+json.dumps(item,ensure_ascii=False),flush=True)
    return data

def activate(p, suffix):
    r['phase']='check-'+suffix
    p.wait_for_function('()=>navigator.onLine',timeout=15000)
    update_snapshot(p,'before-check',suffix)
    try:
        # check() explicitly awaits registration.update(); any auto check
        # triggered by reconnect now sees the new server stage too.
        p.evaluate('()=>MFWRelease.check()')
        update_snapshot(p,'after-check',suffix)
        p.wait_for_function('()=>MFWRelease.status().waiting', timeout=90000)
        update_snapshot(p,'waiting',suffix)
        assert p.evaluate('()=>MFWRelease.apply()') is True
        ready(p, suffix, True)
        update_snapshot(p,'ready',suffix)
    except Exception:
        try:update_snapshot(p,'failed',suffix)
        except Exception as diagnostic:r['updateDiagnostics'].append({'phase':'diagnostic-error','error':str(diagnostic)})
        persist()
        raise
try:
    with tempfile.TemporaryDirectory(prefix='mfw-native-ui-') as tmp:
        work = Path(tmp)
        stages = [work / f'r{i}' for i in [35, 36]]
        r['staging'] = []
        for source, dest, suffix in zip([a.baseline.resolve(), root], stages, [a.baseline_release, a.candidate_release]):
            build = subprocess.run(['node', str(source / 'scripts/build-r25-10-27-staging.mjs'), str(source), str(dest)], check=True, capture_output=True, text=True)
            meta = json.loads(build.stdout)
            assert meta['release'] == suffix, (suffix, meta)
            r['staging'].append({'release': meta['release'], 'files': meta['files']})
        # Derive rollback runtime ONLY from the already verified HF6 allowlisted stage.
        # Keep the new release temporary; do not mutate a checkout or publish it.
        rollback_source=work/'rollback-source'
        shutil.copytree(stages[0],rollback_source)
        (rollback_source/'scripts').mkdir()
        for name in ['pwa-release.mjs','build-r25-10-27-staging.mjs']:
            shutil.copyfile(a.baseline.resolve()/'scripts'/name,rollback_source/'scripts'/name)
        for name in ['index.html','start.html','manifest.webmanifest']:
            f=rollback_source/name
            original=f.read_text(encoding='utf-8')
            assert a.baseline_release in original,name
            assert a.rollback_release not in original,name
            f.write_text(original.replace(a.baseline_release,a.rollback_release),encoding='utf-8')
        subprocess.run(['node',str(rollback_source/'scripts/pwa-release.mjs')],cwd=rollback_source,check=True)
        rollback_stage=work/'rollback-stage'
        build=subprocess.run(['node',str(rollback_source/'scripts/build-r25-10-27-staging.mjs'),str(rollback_source),str(rollback_stage)],check=True,capture_output=True,text=True)
        meta=json.loads(build.stdout)
        assert meta['release']==a.rollback_release and meta['files']==82
        before_files={str(f.relative_to(stages[0])):sha(f.read_bytes()) for f in stages[0].rglob('*') if f.is_file()}
        rollback_files={str(f.relative_to(rollback_stage)):sha(f.read_bytes()) for f in rollback_stage.rglob('*') if f.is_file()}
        assert before_files.keys()==rollback_files.keys()
        changed=sorted(k for k in before_files if before_files[k]!=rollback_files[k])
        assert changed==sorted(['index.html','start.html','manifest.webmanifest','sw.js']),changed
        r['staging'].append({'release':meta['release'],'files':meta['files'],'changedFromHF6':changed,'sha256':meta['sha256']})
        stage_workers={p.name:sha((p/'sw.js').read_bytes()) for p in [*stages,rollback_stage]}
        assert len(set(stage_workers.values()))==3,stage_workers
        for stage,release in zip([*stages,rollback_stage],[a.baseline_release,a.candidate_release,a.rollback_release]):
            assert ('const RELEASE = '+json.dumps(release)+';') in (stage/'sw.js').read_text(encoding='utf-8')
        r['workerSHA256']=stage_workers
        ok('Temporary rollback stage is exact HF6 content except regenerated release entries')
        fixtures = [root / f'docs/r25-10-33-qa/fixtures/season-{i}.json' for i in [10, 25, 50]]
        expected = [sha(x.read_bytes()) for x in fixtures]
        compact = []
        for f in fixtures:
            c = subprocess.run(['node', '-e', "const fs=require('fs'),Z=require(process.argv[1]);process.stdout.write(Z.compress(fs.readFileSync(process.argv[2],'utf8')));", str(root / 'js/r24-save-codec.js'), str(f)], check=True, capture_output=True, text=True).stdout
            compact.append(c)
        current = [stages[0]]
        accepted = threading.Event()

        class Handler(http.server.SimpleHTTPRequestHandler):

            def __init__(self, *args, **kwargs):
                self.accepted_stage=current[0]
                self.stage=self.accepted_stage
                super().__init__(*args, directory=str(self.stage), **kwargs)

            def setup(self):
                super().setup()
                accepted.set()

            def send_head(self):
                # Chromium may preconnect before the stage switch and only
                # later send GET /sw.js. Resolve the immutable stage for THIS
                # request, not the TCP connection. Keep that stage for the body.
                self.stage=current[0]
                self.directory=str(self.stage)
                return super().send_head()

            def copyfile(self, source, outputfile):
                if urllib.parse.urlsplit(self.path).path!='/sw.js':
                    return super().copyfile(source,outputfile)
                data=source.read()
                entry={'phase':r['phase'],'stage':self.stage.name,'acceptedStage':self.accepted_stage.name,'path':self.path,
                       'sha256':sha(data),'bytes':len(data),
                       'expected':stage_workers[self.stage.name],'written':False,'at':time.time(),
                       'userAgent':self.headers.get('User-Agent'),'serviceWorker':self.headers.get('Service-Worker'),
                       'cacheControl':self.headers.get('Cache-Control'),'ifModifiedSince':self.headers.get('If-Modified-Since')}
                r['workerResponses'].append(entry)
                assert entry['sha256']==entry['expected'],entry
                outputfile.write(data)
                outputfile.flush()
                entry['written']=True

            def log_message(self, fmt, *args):
                # Record actual origin requests including SW update and its
                # versioned fetches. Keep the report bounded; no credentials.
                if len(r['httpRequests'])<2000:
                    r['httpRequests'].append({'phase':r['phase'],'stage':self.stage.name,
                        'path':self.path,'message':fmt % args,'at':time.time()})

            def end_headers(self):
                self.send_header('Cache-Control', 'no-store')
                super().end_headers()
        server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Handler)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        origin = f'http://127.0.0.1:{server.server_port}'
        r['origin'] = origin
        try:
            # Deterministic regression of the proven stale-server-body hazard:
            # connect while HF6 is selected, wait for the handler to accept,
            # switch to FA1, and only then send the first HTTP request.
            # No browser cache or application behavior is involved.
            r['phase']='server-preconnect-regression'
            accepted.clear()
            with socket.create_connection(('127.0.0.1',server.server_port),timeout=10) as conn:
                assert accepted.wait(10),'Server did not accept preconnection'
                current[0]=stages[1]
                conn.sendall(b'GET /sw.js HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\nUser-Agent: MFW-QA-preconnect\r\n\r\n')
                response=http.client.HTTPResponse(conn)
                response.begin()
                assert response.status==200
                assert sha(response.read())==stage_workers[stages[1].name]
                response.close()
            assert r['workerResponses'][-1]['acceptedStage']==stages[0].name
            assert r['workerResponses'][-1]['stage']==stages[1].name
            current[0]=stages[0]
            r['phase']='initial'
            ok('Preconnected HTTP socket serves stage selected at request time, not connection time')
            with sync_playwright() as pw:

                def launch():
                    ctx = pw.chromium.launch_persistent_context(str(work / 'profile'), headless=True, executable_path=a.chromium, viewport={'width': 1366, 'height': 768}, accept_downloads=True, service_workers='allow', args=['--no-sandbox', '--disable-background-networking'])
                    ctx.route('**/*', lambda route: route.continue_() if route.request.url.startswith(origin + '/') else route.abort())
                    return ctx
                ctx = launch()
                p = setup_page(ctx)
                r['browser'] = p.evaluate('navigator.userAgent')
                persist()
                p.goto(origin + '/privacy.html', wait_until='domcontentloaded', timeout=15000)
                t = time.perf_counter()
                seeded = p.evaluate('([ks,raws])=>{let n=0;for(let i=0;i<ks.length;i++){try{localStorage.setItem(ks[i],raws[i]);n++;}catch(e){if(i!==2||e.name!=="QuotaExceededError")throw e;break;}}return n;}', [keys, compact])
                assert seeded in [2, 3]
                r['seededLegacySlots'] = seeded
                p.goto(origin + '/index.html', wait_until='domcontentloaded', timeout=30000)
                ready(p, a.baseline_release, True)
                native = records(p)
                assert [x['raw'] for x in native] == compact[:seeded] + [None] * (3 - seeded)
                ok(f'Exact {a.baseline_release} boots real IndexedDB and Service Worker from a disposable profile')
                if seeded == 2:
                    p.locator('#r23-entry [data-r23-manage-slot="3"]').click()
                    p.locator('[data-r23-import]').set_input_files(str(fixtures[2]))
                    p.wait_for_function('()=>!MFWCareerStorageStatus.pending() && MFWCareerBackup.available()')
                    close_panel(p)
                check_portable(p, records(p), expected)
                ok('Three mature careers confirmed in native IndexedDB (10/25/50 seasons)')
                before = records(p)
                current[0] = stages[1]
                activate(p, a.candidate_release)
                assert records(p) == before
                r['update36Ms'] = round((time.perf_counter() - t) * 1000)
                ok(f'Actual {a.baseline_release} to {a.candidate_release} explicit PWA update retains all active and prior records')
                other = setup_page(ctx)
                other.goto(origin + '/index.html', wait_until='domcontentloaded')
                other.locator('#mfw-writer-block[open]').wait_for(state='visible')
                assert not other.evaluate('()=>mfCanPlay2915()')
                assert records(p) == before
                other.close()
                ok('Native second-tab writer exclusion')
                p.locator('#r23-entry [data-r23-slot="3"]').click()
                p.locator('.r2482-screen').wait_for(state='visible')
                p.locator('.r251032-career-rail [data-r23-tab="table"]').click()
                p.locator('[data-r2482-screen="table"]').wait_for(state='visible')
                close_panel(p)
                assert records(p) == before
                ok('Mature 50-season navigation is read-only')
                ctx.set_offline(True)
                p.reload(wait_until='domcontentloaded', timeout=60000)
                ready(p, a.candidate_release, True)
                assert records(p) == before
                ok('Real offline reload via native Service Worker and IndexedDB')
                p.locator('#r23-entry [data-r23-slot="1"]').click()
                p.locator('.r251032-career-rail [data-r23-tab="match"]').click()
                p.locator('[data-r23-act="bye"]:visible').first.wait_for(state='visible')
                expected_next = p.evaluate('r=>MFR23Career.pack(MFR23Career.commandCurrent(MFR23Slots.decode(r),{type:"bye"}))', before[0]['raw'])
                p.locator('[data-r23-act="bye"]:visible').first.click()
                p.wait_for_function('()=>!MFWCareerStorageStatus.pending()')
                after = records(p)
                assert after[0]['previous'] == before[0]['raw']
                assert after[1:] == before[1:]
                check_portable(p, after, [sha(expected_next.encode()), *expected[1:]])
                close_panel(p)
                ok('Offline sporting command committed, previous copy retained and other slots untouched')
                ctx.close()
                ctx = launch()
                ctx.set_offline(True)
                for restored_page in ctx.pages:
                    restored_page.close()
                p = setup_page(ctx)
                p.goto(origin + '/index.html', wait_until='domcontentloaded', timeout=60000)
                ready(p, a.candidate_release, True)
                assert records(p) == after
                ok('Native browser process/profile restart retains offline progress')
                # Preserve actual portable exports of confirmed new progress before reverting.
                export_all(p,after,'before-rollback')
                ok('All three active careers exported independently before rollback')
                # Publish the already verified rollback stage to this temporary
                # loopback server BEFORE the online event can trigger auto-check.
                # Previously the network was re-enabled first; that could
                # coalesce the explicit check with a check of the old worker.
                current[0]=rollback_stage
                r['phase']='rollback-server-ready-before-reconnect'
                # A separate HTTP client verifies the exact response body on
                # this disposable origin, while the browser is still offline.
                request=urllib.request.Request(origin+'/sw.js',headers={'Cache-Control':'no-cache','User-Agent':'MFW-QA-HTTP-probe'})
                with urllib.request.urlopen(request,timeout=10) as response:
                    body=response.read()
                    assert response.status==200 and sha(body)==stage_workers[rollback_stage.name]
                    r['rollbackHttpProbe']={'status':response.status,'sha256':sha(body),'bytes':len(body),'headers':dict(response.headers)}
                ok('Independent HTTP response body matches exact rollback worker bytes')
                update_snapshot(p,'offline-before-reconnect',a.rollback_release)
                ctx.set_offline(False)
                p.wait_for_function('()=>navigator.onLine',timeout=15000)
                update_snapshot(p,'online-after-server-switch',a.rollback_release)
                try:
                    activate(p,a.rollback_release)
                    r['inPlaceReconnect']='PASS'
                except Exception as first:
                    # Preserve the failed path. Only attempt the ordinary user
                    # recovery of reopening the same profile online if the old
                    # confirmed release remains active and no update is pending.
                    state=update_snapshot(p,'in-place-failed-before-restart',a.rollback_release)
                    r['inPlaceReconnect']='FAIL'
                    r['inPlaceFailure']=str(first)
                    persist()
                    assert state['release']==a.candidate_release and state['status']['state']=='ready',state
                    assert not state['registration']['waiting'] and not state['registration']['installing'],state
                    assert records(p)==after,'Records changed during failed update'
                    ok('Failed in-place rollback leaves FA1 and all confirmed native records intact')
                    ctx.close()
                    r['phase']='rollback-restart-online'
                    ctx=launch()
                    for restored_page in ctx.pages:
                        restored_page.close()
                    p=setup_page(ctx)
                    p.goto(origin+'/index.html',wait_until='domcontentloaded',timeout=60000)
                    ready(p,a.candidate_release,True,allow_waiting=True)
                    assert records(p)==after
                    update_snapshot(p,'reopened-online',a.rollback_release)
                    try:
                        activate(p,a.rollback_release)
                        r['restartOnlineRollback']='PASS'
                    except Exception as second:
                        r['restartOnlineRollback']='FAIL'
                        r['restartFailure']=str(second)
                        raise
                assert records(p)==after
                check_portable(p,after,[sha(expected_next.encode()),*expected[1:]])
                ok('Explicit new-release rollback preserves exact active and previous records, including progress made in FA1')
                ctx.set_offline(True)
                p.reload(wait_until='domcontentloaded',timeout=60000)
                ready(p,a.rollback_release,True)
                assert records(p)==after
                ok('Rollback release boots offline with same native records')
                ctx.close()
                ctx=launch()
                ctx.set_offline(True)
                for restored_page in ctx.pages:
                    restored_page.close()
                p=setup_page(ctx)
                p.goto(origin+'/index.html',wait_until='domcontentloaded',timeout=60000)
                ready(p,a.rollback_release,True)
                assert records(p)==after
                export_all(p,after,'after-rollback')
                assert [x['sha256'] for x in r['exports'][:3]]==[x['sha256'] for x in r['exports'][3:]]
                ok('Rollback profile restart and three actual exports match pre-rollback hashes')
                p.locator('#r23-entry [data-r23-manage-slot="1"]').click()
                p.locator('[data-r251032-page-button="restore"]').click()
                with p.expect_download(timeout=60000) as ev:
                    p.locator('[data-r23-act="backup-previous"]:visible').click()
                assert sha(Path(ev.value.path()).read_bytes()) == expected[0]
                ok('Actual download of prior confirmed portable JSON')
                p.locator('[data-r23-act="recover-previous"]:visible').click()
                p.wait_for_function('()=>!MFWCareerStorageStatus.pending()')
                restored = records(p)
                assert restored[0] == {'raw': before[0]['raw'], 'previous': after[0]['raw']}
                assert restored[1:] == before[1:]
                check_portable(p, restored, expected)
                ok('Confirmed native recovery preserves all three careers')
                assert not r['errors'], r['errors']
                r['estimate'] = p.evaluate('()=>navigator.storage.estimate()')
                ctx.close()
                r['status'] = 'PASS' if r['inPlaceReconnect']=='PASS' else 'FAIL'
                r['rollbackPostActivationChecks']='PASS'
        finally:
            server.shutdown()
            server.server_close()
except Exception as e:
    r['status'] = 'BLOCKED' if 'ERR_BLOCKED_BY_ADMINISTRATOR' in str(e) else 'FAIL'
    r['failure'] = str(e)
    print(str(e), flush=True)
    print('UPDATE_HTTP_TAIL '+json.dumps(r['httpRequests'][-30:],ensure_ascii=False),flush=True)
finally:
    persist()
    print('ROLLBACK_SUMMARY '+json.dumps({k:r.get(k) for k in ('status','inPlaceReconnect','restartOnlineRollback','rollbackPostActivationChecks','workerSHA256','workerResponses','diagnosticErrors','failure')},ensure_ascii=False),flush=True)
    print('WORKER_ERROR_EVENTS '+json.dumps([e for e in r['workerEvents'] if e['event']=='workerErrorReported'],ensure_ascii=False),flush=True)
raise SystemExit({'PASS': 0, 'BLOCKED': 2}.get(r['status'], 1))
