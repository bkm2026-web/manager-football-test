"""Native .35 update or direct .33 legacy migration on a disposable Chromium profile.
The direct .33 path is additional coverage, not the historical .33 to .34 to .35 gate in check-r25-10-35-native.py.
Usage: python3 scripts/check-r25-10-36-native.py ROOT BASELINE REPORT
"""
import argparse, hashlib, http.server, json, os, re, subprocess, tempfile, threading, time, traceback
from pathlib import Path
from playwright.sync_api import Error as PlaywrightError, sync_playwright
ap = argparse.ArgumentParser(description=__doc__)
ap.add_argument('root', type=Path)
ap.add_argument('baseline', type=Path)
ap.add_argument('report', type=Path)
ap.add_argument('--chromium', default=os.environ.get('MF_CHROMIUM', '/usr/bin/chromium'))
ap.add_argument('--candidate-release', help='Exact full release identifier for a newer candidate; historical .36 default retained')
ap.add_argument('--baseline-release', choices=['r25.10.33', 'r25.10.35'], default='r25.10.35')
a = ap.parse_args()
legacy = a.baseline_release == 'r25.10.33'
root = a.root.resolve()
candidate = a.candidate_release or 'r25.10.36'
if a.candidate_release and not re.fullmatch(r'[a-z0-9.-]+', candidate):
    ap.error('--candidate-release must be a full lowercase release identifier')
out = a.report.resolve()
out.parent.mkdir(parents=True, exist_ok=True)
r = {'status': 'RUNNING', 'checks': [], 'errors': [], 'limits': 'Disposable local Chromium, real loopback HTTP and native APIs; no public origin, no Android/PWA install UI acceptance.', 'physicalReleaseGate': 'HOLD', 'baselineExpected': a.baseline_release, 'migrationPath': 'direct legacy to candidate' if legacy else 'native to candidate', 'candidateExpected': candidate, 'candidateMatch': 'exact' if a.candidate_release else 'historical suffix'}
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

def wait_condition(p, predicate, *, arg=None, timeout=60000):
    """Poll the original predicate via CDP evaluation, without page-side string eval.
    Keep the deployed CSP intact. Do not retry arbitrary JS exceptions.
    """
    deadline = time.monotonic() + timeout / 1000
    last_navigation_error = None
    while True:
        try:
            if p.evaluate(predicate, arg):
                return
        except PlaywrightError as error:
            message = str(error)
            # controllerchange triggers a real location.replace. Only an old
            # execution context disappearing during navigation is retryable.
            if not any(marker in message for marker in (
                "Execution context was destroyed",
                "Cannot find context with specified id",
                "Cannot find execution context",
            )):
                raise
            last_navigation_error = message
            r.setdefault("navigationRetries", []).append(message)
        if time.monotonic() >= deadline:
            raise TimeoutError(f"Condition not satisfied within {timeout}ms: {predicate}; last navigation error: {last_navigation_error}")
        time.sleep(0.1)

def ready(p, suffix, db=False):
    release_check = 's=>document.querySelector(\'meta[name="mf-release"]\')?.content===s' if a.candidate_release is not None and suffix == candidate else 's=>document.querySelector(\'meta[name="mf-release"]\')?.content.endsWith(s)'
    probes = [('release', release_check, suffix), ('writer and slot', '()=>window.mfCanPlay2915?.() && document.querySelector(\'#r23-entry [data-r23-manage-slot="1"]\')', None)]
    if db:
        probes.append(('native storage', '()=>window.MFWCareerStorageStatus?.mode()==="indexeddb" && !MFWCareerStorageStatus.pending()', None))
    probes.append(('offline cache', '()=>!!navigator.serviceWorker?.controller && window.MFWRelease?.status()?.state==="ready"', None))
    for label, check, arg in probes:
        try:
            wait_condition(p, check, arg=arg, timeout=60000)
        except Exception as error:
            try:
                diagnostic = p.evaluate("() => ({url:location.href,readyState:document.readyState,meta:document.querySelector('meta[name=mf-release]')?.content,release:window.MFWRelease?.status(),writer:window.mfCanPlay2915?.(),mode:window.MFWCareerStorageStatus?.mode(),controller:!!navigator.serviceWorker?.controller,block:document.querySelector('#mfw-writer-message')?.textContent})")
            except Exception as diagnostic_error:
                diagnostic = {"diagnosticError": str(diagnostic_error)}
            raise RuntimeError(f'{label} for {suffix}: {type(error).__name__}: {error}; state={diagnostic}') from error

def records(p):
    return p.evaluate("ks=>new Promise((resolve,reject)=>{const q=indexedDB.open(MFWCareerStorage.DB,1);q.onerror=()=>reject(q.error);q.onupgradeneeded=()=>q.transaction.abort();q.onsuccess=()=>{const db=q.result,tx=db.transaction(MFWCareerStorage.STORE,'readonly'),os=tx.objectStore(MFWCareerStorage.STORE),rows=[];for(const k of ks){const x=os.get(k);x.onsuccess=()=>rows.push([k,x.result]);}tx.oncomplete=()=>{db.close();resolve(ks.map(k=>rows.find(x=>x[0]===k)?.[1]));};tx.onabort=()=>{db.close();reject(tx.error);};};})", keys)

def check_portable(p, rows, expected):
    actual = p.evaluate("async rows=>Promise.all(rows.map(async x=>x?.raw==null?null:Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(MFR23Slots.portable(x.raw))))).map(b=>b.toString(16).padStart(2,'0')).join('')))", rows)
    assert actual == expected, (actual, expected)

def setup_page(ctx):
    p = ctx.new_page()
    p.set_default_timeout(60000)
    p.on('pageerror', lambda e: r['errors'].append(str(e)))
    p.on('dialog', lambda d: d.accept())
    return p

def activate(p, suffix):
    p.evaluate('()=>MFWRelease.check()')
    wait_condition(p, '()=>MFWRelease.status().waiting', timeout=90000)
    assert p.evaluate('()=>MFWRelease.apply()') is True
    ready(p, suffix, True)
try:
    with tempfile.TemporaryDirectory(prefix='mfw-native-ui-') as tmp:
        work = Path(tmp)
        stages = [work / f'r{i}' for i in [35, 36]]
        r['staging'] = []
        for source, dest, suffix in zip([a.baseline.resolve(), root], stages, [a.baseline_release, candidate]):
            build = subprocess.run(['node', str(source / 'scripts/build-r25-10-27-staging.mjs'), str(source), str(dest)], check=True, capture_output=True, text=True)
            meta = json.loads(build.stdout)
            expected_exact = source == root and a.candidate_release is not None
            assert (meta['release'] == suffix if expected_exact else meta['release'].endswith(suffix)), meta
            r['staging'].append({'release': meta['release'], 'files': meta['files']})
        fixtures = [root / f'docs/r25-10-33-qa/fixtures/season-{i}.json' for i in [10, 25, 50]]
        expected = [sha(x.read_bytes()) for x in fixtures]
        compact = []
        for f in fixtures:
            c = subprocess.run(['node', '-e', "const fs=require('fs'),Z=require(process.argv[1]);process.stdout.write(Z.compress(fs.readFileSync(process.argv[2],'utf8')));", str(root / 'js/r24-save-codec.js'), str(f)], check=True, capture_output=True, text=True).stdout
            compact.append(c)
        current = [stages[0]]

        class Handler(http.server.SimpleHTTPRequestHandler):

            def __init__(self, *args, **kwargs):
                super().__init__(*args, directory=str(current[0]), **kwargs)

            def log_message(self, *args):
                pass

            def end_headers(self):
                self.send_header('Cache-Control', 'no-store')
                super().end_headers()
        server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Handler)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        origin = f'http://127.0.0.1:{server.server_port}'
        r['origin'] = origin
        try:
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
                if legacy:
                    ready(p, a.baseline_release)
                    assert p.evaluate('ks=>ks.map(k=>localStorage.getItem(k))', keys) == compact[:seeded] + [None] * (3 - seeded)
                    assert p.evaluate("()=>localStorage.getItem('mf.r25.10.34.storage')") is None
                    ok('Exact .33 boots with original legacy bytes and native Service Worker')
                    current[0] = stages[1]
                    activate(p, candidate)
                    rows = records(p)
                    assert [x['raw'] for x in rows] == compact[:seeded] + [None] * (3 - seeded)
                    assert all(x['previous'] is None for x in rows)
                    assert p.evaluate('ks=>localStorage.getItem(MFWCareerStorage.MARK)===MFWCareerStorage.FINAL && ks.every(k=>localStorage.getItem(k)===MFWCareerStorage.POINTER)', keys)
                    r['directMigrationMs'] = round((time.perf_counter() - t) * 1000)
                    ok('Direct .33 to candidate migrates exact bytes, final marker and all slot pointers')
                    if seeded == 2:
                        p.locator('#r23-entry [data-r23-manage-slot="3"]').click()
                        p.locator('[data-r23-import]').set_input_files(str(fixtures[2]))
                        wait_condition(p, '()=>!MFWCareerStorageStatus.pending() && MFWCareerBackup.available()')
                        close_panel(p)
                    before = records(p)
                    check_portable(p, before, expected)
                    ok('Three mature careers confirmed in native IndexedDB (10/25/50 seasons)')
                else:
                    ready(p, 'r25.10.35', True)
                    native = records(p)
                    assert [x['raw'] for x in native] == compact[:seeded] + [None] * (3 - seeded)
                    ok('Exact .35 boots real IndexedDB and Service Worker from a disposable profile')
                    if seeded == 2:
                        p.locator('#r23-entry [data-r23-manage-slot="3"]').click()
                        p.locator('[data-r23-import]').set_input_files(str(fixtures[2]))
                        wait_condition(p, '()=>!MFWCareerStorageStatus.pending() && MFWCareerBackup.available()')
                        close_panel(p)
                    check_portable(p, records(p), expected)
                    ok('Three mature careers confirmed in native IndexedDB (10/25/50 seasons)')
                    before = records(p)
                    current[0] = stages[1]
                    activate(p, candidate)
                    assert records(p) == before
                    r['update36Ms'] = round((time.perf_counter() - t) * 1000)
                    ok('Actual .35 to candidate explicit PWA update retains all active and prior records')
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
                ready(p, candidate, True)
                assert records(p) == before
                ok('Real offline reload via native Service Worker and IndexedDB')
                p.locator('#r23-entry [data-r23-slot="1"]').click()
                p.locator('.r251032-career-rail [data-r23-tab="match"]').click()
                p.locator('[data-r23-act="bye"]:visible').first.wait_for(state='visible')
                expected_next = p.evaluate('r=>MFR23Career.pack(MFR23Career.commandCurrent(MFR23Slots.decode(r),{type:"bye"}))', before[0]['raw'])
                p.locator('[data-r23-act="bye"]:visible').first.click()
                wait_condition(p, '()=>!MFWCareerStorageStatus.pending()')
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
                ready(p, candidate, True)
                assert records(p) == after
                ok('Native browser process/profile restart retains offline progress')
                p.locator('#r23-entry [data-r23-manage-slot="1"]').click()
                p.locator('[data-r251032-page-button="restore"]').click()
                with p.expect_download(timeout=60000) as ev:
                    p.locator('[data-r23-act="backup-previous"]:visible').click()
                assert sha(Path(ev.value.path()).read_bytes()) == expected[0]
                ok('Actual download of prior confirmed portable JSON')
                p.locator('[data-r23-act="recover-previous"]:visible').click()
                wait_condition(p, '()=>!MFWCareerStorageStatus.pending()')
                restored = records(p)
                assert restored[0] == {'raw': before[0]['raw'], 'previous': after[0]['raw']}
                assert restored[1:] == before[1:]
                check_portable(p, restored, expected)
                ok('Confirmed native recovery preserves all three careers')
                assert not r['errors'], r['errors']
                r['estimate'] = p.evaluate('()=>navigator.storage.estimate()')
                ctx.close()
                r['status'] = 'PASS'
        finally:
            server.shutdown()
            server.server_close()
except Exception as e:
    r['status'] = 'BLOCKED' if 'ERR_BLOCKED_BY_ADMINISTRATOR' in str(e) else 'FAIL'
    r['failure'] = str(e)
    r['traceback'] = traceback.format_exc()
    print(r['traceback'], flush=True)
finally:
    persist()
raise SystemExit({'PASS': 0, 'BLOCKED': 2}.get(r['status'], 1))
