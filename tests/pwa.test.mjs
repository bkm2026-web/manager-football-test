import assert from 'node:assert/strict';
import { createHash, X509Certificate } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { createSecureServer } from 'node:http2';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { formatPwaWorkerBlock, pwaAssets, readPwaRelease } from '../scripts/pwa-release.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const previousCommit = '9143a6f6851238de1677364fad900bc2dd813fc6';
const previousRelease = '2.9.17-preview1-menu1';
const release = readPwaRelease(root);
const successorRelease = release + '-next';
const prefix = '/manager-football/';
const files = [...pwaAssets, 'sw.js', 'start2917p1.html'];
const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
  '.ttf': 'font/ttf',
};

let browser;
let releases;
let tls;

before(async () => {
  const legacyFiles = new Set(execFileSync('git', ['ls-tree', '-r', '--name-only', previousCommit], {
    cwd: root, encoding: 'utf8',
  }).trim().split('\n'));
  releases = {
    previous: new Map(files.filter(file => legacyFiles.has(file)).map(file => [
      file, execFileSync('git', ['show', `${previousCommit}:${file}`], { cwd: root, maxBuffer: 8 * 1024 * 1024 }),
    ])),
    current: new Map(await Promise.all(files.map(async file => [file, await readFile(path.join(root, file))]))),
  };
  // Start with the real production HTML and worker behavior of a previously cached install.
  // Fill that worker's cache sequentially in the fixture so unread response bodies cannot stall preloading.
  const legacyWorker = releases.previous.get('sw.js').toString();
  const parallelFill = 'const responses=await Promise.all(ASSETS.map(async p=>[url(p),await release(url(p))]));await Promise.all(responses.map(([path,res])=>c.put(path,res)));';
  assert.ok(legacyWorker.includes(parallelFill));
  const sequentialFill = 'for(const p of ASSETS){const path=url(p);await c.put(path,await release(path));}';
  releases.previous.set('sw.js', Buffer.from(legacyWorker.replace(parallelFill, sequentialFill)));
  releases.successor = new Map(releases.current);
  for (const file of ['index.html', 'start.html', 'manifest.webmanifest']) {
    releases.successor.set(file, Buffer.from(releases.current.get(file).toString().replaceAll(release, successorRelease)));
  }
  const worker = releases.current.get('sw.js').toString();
  const workerBlock = /\/\/ BEGIN GENERATED PWA RELEASE\n[\s\S]*?\/\/ END GENERATED PWA RELEASE/;
  releases.successor.set('sw.js', Buffer.from(worker.replace(workerBlock,
    formatPwaWorkerBlock(successorRelease, file => releases.successor.get(file)),
  )));
  // Match the secure origin and project subpath used by GitHub Pages.
  const certificate = await mkdtemp(path.join(tmpdir(), 'mf-pwa-tls-'));
  const keyFile = path.join(certificate, 'key.pem');
  const certFile = path.join(certificate, 'cert.pem');
  try {
    execFileSync('openssl', [
      'req', '-x509', '-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:prime256v1',
      '-nodes', '-days', '1', '-subj', '/CN=localhost',
      '-addext', 'subjectAltName=IP:127.0.0.1', '-keyout', keyFile, '-out', certFile,
    ], { stdio: 'ignore' });
    tls = { key: await readFile(keyFile), cert: await readFile(certFile) };
  } finally {
    await rm(certificate, { recursive: true, force: true });
  }
  const publicKey = new X509Certificate(tls.cert).publicKey.export({ type: 'spki', format: 'der' });
  const fingerprint = createHash('sha256').update(publicKey).digest('base64');
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_EXECUTABLE,
    args: [`--ignore-certificate-errors-spki-list=${fingerprint}`],
  });
});

after(async () => {
  await browser?.close();
});

async function fixture(t, startingVersion) {
  const deployment = { version: startingVersion, override: null, requests: [] };
  const server = createSecureServer(tls, async (request, response) => {
    const target = new URL(request.url, 'http://localhost');
    if (target.pathname === '/neighbor.txt') {
      response.writeHead(200, { 'Content-Type': 'text/plain' }).end('outside PWA');
      return;
    }
    const asset = target.pathname === prefix ? 'index.html' : target.pathname.slice(prefix.length);
    if (!target.pathname.startsWith(prefix) || !releases[deployment.version].has(asset)) {
      response.writeHead(404).end();
      return;
    }
    deployment.requests.push(target.pathname + target.search);
    const override = deployment.override?.(asset, target);
    if (override?.delay) await delay(override.delay);
    const body = releases[override?.version ?? deployment.version].get(asset);
    response.writeHead(override?.status ?? 200, {
      'Content-Type': mimeTypes[path.extname(asset)],
      'Content-Length': body.length,
      'Cache-Control': 'no-store',
    }).end(body);
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const origin = `https://127.0.0.1:${server.address().port}`;
  const base = origin + prefix;

  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'allow', locale: 'ro-RO' });
  t.after(async () => {
    await context.close();
    await new Promise(resolve => server.close(resolve));
  });
  await context.route('**/*', route =>
    new URL(route.request().url()).origin === origin ? route.continue() : route.abort(),
  );
  const page = await context.newPage();
  page.setDefaultTimeout(20_000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  return { base, context, page, deployment, errors };
}

async function currentRelease(page, version) {
  assert.equal(await page.locator('meta[name="mf-release"]').getAttribute('content'), version);
  const scriptVersions = await page.locator('script[src]').evaluateAll(nodes =>
    nodes.filter(node => new URL(node.src).origin === location.origin).map(node => new URL(node.src).searchParams.get('v')),
  );
  assert.ok(scriptVersions.length >= 5);
  assert.ok(scriptVersions.every(value => value === version));
}

async function waitForController(page) {
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller), null, { timeout: 25_000 });
}

async function updateWorker(page) {
  return page.evaluate(async () => {
    const registration = await navigator.serviceWorker.getRegistration();
    if (registration.waiting) return 'installed';
    let observeCurrent;
    const outcome = new Promise(resolve => {
      observeCurrent = () => {
        const worker = registration.installing;
        if (!worker) return;
        const check = () => {
          if (worker.state === 'installed' || worker.state === 'redundant') resolve(worker.state);
        };
        worker.addEventListener('statechange', check);
        check();
      };
      registration.addEventListener('updatefound', observeCurrent, { once: true });
    });
    if (registration.installing) observeCurrent();
    else await registration.update();
    return outcome;
  });
}

async function fingerprints(page) {
  return page.evaluate(() => [1, 2, 3].map(n => {
    const career = load(n);
    return {
      club: career.teams[0].name, country: career.country, season: career.season,
      week: career.week, budget: career.club.budget, player: career.squad[0].id,
    };
  }));
}

test('installs cleanly and opens the legacy entry offline under the Pages scope', { timeout: 60_000 }, async t => {
  const { base, context, page, errors } = await fixture(t, 'current');
  await page.goto(base + '?error=isolated-test');
  await waitForController(page);
  await currentRelease(page, release);
  assert.equal(await page.evaluate(async () => (await navigator.serviceWorker.getRegistration()).scope), base);
  assert.equal(await page.evaluate(async () => (await fetch('/neighbor.txt')).text()), 'outside PWA');

  await context.setOffline(true);
  await page.goto(base + 'start2917p1.html?error=isolated-test');
  await page.locator('#r23-entry [data-r23-slot]').first().waitFor();
  assert.equal(await page.locator('#r23-entry [data-r23-slot]').count(), 3);
  assert.equal(await page.locator('#view').isVisible(), false);
  await currentRelease(page, release);
  await page.locator('html.hq-theme').waitFor({ state: 'attached' });
  assert.ok(await page.evaluate(async () =>
    (await fetch('./manifest.webmanifest?v=' + document.querySelector('meta[name="mf-release"]').content)).ok,
  ));
  const fontStatus = await page.evaluate(async () => {
    const expected = [
      ['600 18px "Big Shoulders"', 'Primul 11'],
      ['400 14px "Barlow"', 'Meci'],
      ['500 14px "Barlow"', 'Meci'],
      ['600 14px "Barlow"', 'Meci'],
      ['700 14px "Barlow"', 'Meci'],
    ];
    return Promise.all(expected.map(async ([font, sample]) =>
      (await document.fonts.load(font, sample)).map(face => face.status),
    ));
  });
  assert.deepEqual(fontStatus, Array.from({ length: 5 }, () => ['loaded']));
  await page.locator('#r23-entry a[href^="./privacy.html"]').click();
  await page.waitForURL(base + 'privacy.html');
  await page.getByRole('heading', { name: /Privacy Policy/ }).waitFor();
  await page.getByRole('link', { name: 'Terms', exact: true }).click();
  await page.waitForURL(base + 'terms.html');
  await page.getByRole('heading', { name: /Terms of Service/ }).waitFor();
  assert.deepEqual(errors, []);
});

test('rejects mixed and incomplete updates, retries slowly and preserves three slots on activation', { timeout: 150_000 }, async t => {
  const { base, context, page, deployment, errors } = await fixture(t, 'previous');
  await page.goto(base + '?error=isolated-test');
  try { await waitForController(page); } catch (error) {
    const status = await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.getRegistration();
      return { active: reg?.active?.state, waiting: reg?.waiting?.state, installing: reg?.installing?.state, caches: await caches.keys() };
    });
    throw new Error(JSON.stringify({ status, requests: deployment.requests, errors }), { cause: error });
  }
  await page.locator('#view').getByRole('button', { name: 'Carieră nouă', exact: true }).first().waitFor();
  await currentRelease(page, previousRelease);

  await page.evaluate(async () => {
    const clubs=wizardWorld2917().find(row=>row[1]==='CAN')[4];
    const original=Math.random;
    let seed=2917;
    Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    try {
      for (let n=1;n<=3;n++) {
        slot=n;
        newGame(clubs[n-1],true,'Canada','accesibil');
        state.club.budget+=n*1700;
        save();
        await window.mfAwaitLocal2915();
      }
    } finally { Math.random=original; }
  });
  const expected = await fingerprints(page);
  assert.equal(new Set(expected.map(item => item.club)).size, 3);

  deployment.version = 'current';
  deployment.override = asset => asset === 'js/engine.js' ? { version: 'previous' } : null;
  assert.equal(await updateWorker(page), 'redundant');
  assert.equal(await page.evaluate(async () => Boolean((await navigator.serviceWorker.getRegistration()).waiting)), false);
  await currentRelease(page, previousRelease);

  deployment.override = asset => asset === 'manifest.webmanifest' ? { status: 404 } : null;
  assert.equal(await updateWorker(page), 'redundant');
  await context.setOffline(true);
  await page.reload();
  await page.locator('#clubName').waitFor();
  await currentRelease(page, previousRelease);
  assert.deepEqual(await fingerprints(page), expected);
  deployment.override = asset => asset === 'js/engine.js' ? { delay: 600 } : null;
  await context.setOffline(false);
  assert.equal(await updateWorker(page), 'installed');
  await page.getByRole('button', { name: 'Actualizează', exact: true }).waitFor();
  await currentRelease(page, previousRelease);

  await page.evaluate(() => window.mfAwaitLocal2915());
  page.on('dialog', dialog => dialog.accept());
  await page.getByRole('button', { name: 'Actualizează', exact: true }).click();
  await page.waitForFunction(version => document.querySelector('meta[name="mf-release"]')?.content === version, release);
  // The historical worker redirected to the standard home; archived careers now require the explicit recovery URL.
  await page.goto(base + '?recovery=1');
  await page.locator('#clubName').waitFor();
  await currentRelease(page, release);
  assert.deepEqual(await fingerprints(page), expected);
  const compatibility = await page.evaluate(async old => {
    const oldScript = await fetch('./js/engine.js?v=' + old);
    const oldHtml = await caches.match(new URL('./index.html', location.href), {
      cacheName: 'mf-cache-' + encodeURIComponent(new URL('./', location.href).href) + '-' + old,
    });
    return {
      previousServed: oldScript.ok,
      previousEngine: !(await oldScript.text()).includes('data-pwa-check'),
      previousHtml: (await oldHtml.text()).includes(old),
    };
  }, previousRelease);
  assert.deepEqual(compatibility, { previousServed: true, previousEngine: true, previousHtml: true });

  await page.evaluate(async version => {
    await window.mfAwaitLocal2915();
    const cache = await caches.open('mf-cache-' + encodeURIComponent(new URL('./', location.href).href) + '-' + version);
    if (!await cache.delete(new URL('./fonts/Barlow/Barlow-Regular.ttf', location.href))) throw Error('Missing test font');
  }, release);
  await context.setOffline(true);
  await page.reload();
  await page.locator('#clubName').waitFor();
  await currentRelease(page, previousRelease);
  assert.deepEqual(await fingerprints(page), expected);
  const oldIcon = await page.evaluate(async () =>
    (await (await fetch('./manifest.webmanifest')).json()).icons[0].src,
  );
  assert.equal(oldIcon, 'icon-192.png');
  await page.evaluate(() => window.mfAwaitLocal2915());

  await context.setOffline(false);
  await page.reload();
  await page.waitForFunction(async version => Boolean(await caches.match(new URL('./fonts/Barlow/Barlow-Regular.ttf', location.href), {
    cacheName: 'mf-cache-' + encodeURIComponent(new URL('./', location.href).href) + '-' + version,
  })), release);
  await page.reload();
  await page.locator('#clubName').waitFor();
  await currentRelease(page, release);

  deployment.version = 'successor';
  deployment.override = null;
  await page.getByRole('button', { name: 'Meniu complet Club HQ' }).click();
  await page.locator('#hq-menu-dialog [data-hq-key="joc/home"]').click();
  await page.getByRole('link', { name: /Salvări și sloturi/ }).click();
  await page.getByRole('button', { name: 'Verifică actualizările', exact: true }).click();
  await page.getByRole('button', { name: 'Actualizează', exact: true }).waitFor();
  await page.evaluate(async () => {
    await window.mfAwaitLocal2915();
    window.testFlush = window.mfAwaitLocal2915;
    window.mfAwaitLocal2915 = async () => { throw Error('Simulated storage error'); };
  });
  await page.getByRole('button', { name: 'Actualizează', exact: true }).click();
  await page.getByText('Actualizarea a fost oprită. Verifică salvările locale și reîncearcă.').waitFor();
  await currentRelease(page, release);
  assert.equal(await page.evaluate(async () => Boolean((await navigator.serviceWorker.getRegistration()).waiting)), true);

  await page.evaluate(() => { window.mfAwaitLocal2915=window.testFlush; });
  await page.getByRole('button', { name: 'Actualizează', exact: true }).click();
  await page.waitForFunction(version => document.querySelector('meta[name="mf-release"]')?.content === version, successorRelease);
  await page.locator('#clubName').waitFor();
  await currentRelease(page, successorRelease);
  assert.deepEqual(await fingerprints(page), expected);
  assert.deepEqual(errors, []);
});

// Release gate for the reconstructed careers, using real localStorage and SW.
// External requests remain blocked by the HTTPS test fixture. No Drive account.
test('R23: real browser storage, export restore, offline resume and update preserve separate slots', { timeout: 120_000 }, async t => {
  const { base, context, page, deployment, errors } = await fixture(t, 'current');
  await page.goto(base);
  await waitForController(page);
  await currentRelease(page, release);
  const slots = page.locator('#r23-entry [data-r23-slot]');
  await slots.first().waitFor();
  await page.waitForFunction(() => window.mfCanPlay2915?.() === true);
  assert.equal(await slots.count(), 3);
  assert.equal(await page.locator('#view').isVisible(), false);
  assert.equal(await page.locator('[data-r23-act=classic]').count(), 0);
  await page.locator('#mf-language').selectOption('en');
  await page.locator('#r23-entry [data-r23-slot="1"]').click();
  await page.locator('[name=manager]').fill('Manager R237 QA');
  await page.locator('[name=name]').fill('FC R237 QA');
  await page.locator('[name=country]').selectOption('AND');
  await page.locator('#r23-found button[type=submit]').click();
  await page.locator('.r23-identity').waitFor();
  const bytes = () => page.evaluate(() => MFR23Slots.ids.map(n => localStorage.getItem(MFR23Slots.key(n))));
  if (await page.locator('[data-r23-act=bye]').count()) {
    await page.locator('[data-r23-act=bye]').click();
    await page.locator('[data-r23-act=next]').click();
  }
  await page.locator('[data-r23-act=kickoff]').click();
  await page.locator('.r23-clock').waitFor();
  assert.equal(await page.locator('.r23-clock').getAttribute('aria-valuenow'), '15');
  const original = await bytes();
  assert.ok(original[0]?.includes('FC R237 QA'));
  assert.deepEqual(original.slice(1), [null, null]);
  // R24.1.2: all presentation preferences are main-menu-only, including during a match.
  const settings = page.locator('.mf-language-bar');
  assert.equal(await settings.isVisible(), false);
  await page.getByRole('button', { name: /Main menu/ }).click();
  assert.equal(await settings.isVisible(), true);
  await page.locator('#mf-language').selectOption('ro');
  await page.locator('#mf-currency').selectOption('RON');
  await settings.locator('[data-mf-interface-select]').selectOption('mobile');
  assert.deepEqual(await bytes(), original);
  await page.locator('#r23-entry [data-r23-slot="1"]').click();
  assert.equal(await settings.isVisible(), false);
  assert.equal(await page.locator('.r23-clock').getAttribute('aria-valuenow'), '15');
  assert.deepEqual(await bytes(), original);
  assert.equal(await page.locator('html').getAttribute('data-mf-interface'), 'mobile');
  await page.getByRole('button', { name: /Meniu principal/ }).click();
  await page.locator('#mf-language').selectOption('en');
  await page.locator('#mf-currency').selectOption('EUR');
  await settings.locator('[data-mf-interface-select]').selectOption('modern');
  await page.locator('#r23-entry [data-r23-manage-slot="1"]').click();
  assert.deepEqual(await bytes(), original);
  const [exported] = await Promise.all([page.waitForEvent('download'), page.locator('[data-r23-act=export]').click()]);
  const exportedRaw = await readFile(await exported.path(), 'utf8');
  assert.equal(exportedRaw, original[0]);
  await page.locator('[data-r23-act=close]').click();
  await page.locator('#r23-entry [data-r23-slot="2"]').click();
  await page.locator('[data-r23-import]').setInputFiles({ name: 'qa.json', mimeType: 'application/json', buffer: Buffer.from(exportedRaw) });
  await page.locator('.r23-clock').waitFor();
  assert.deepEqual(await bytes(), [original[0], original[0], null]);
  await page.locator('[data-r23-act=advance][data-r23-mode=step]').click();
  const expected = await bytes();
  assert.equal(expected[0], original[0]);
  assert.notEqual(expected[1], original[0]);
  await page.locator('[data-r23-act=close]').click();
  await context.setOffline(true);
  await page.reload();
  await page.locator('#r23-entry [data-r23-slot="1"]').click();
  assert.equal(await page.locator('.r23-clock').getAttribute('aria-valuenow'), '15');
  assert.deepEqual(await bytes(), expected);
  await page.locator('[data-r23-act=close]').click();
  await context.setOffline(false);
  deployment.version = 'successor';
  assert.equal(await updateWorker(page), 'installed');
  await currentRelease(page, release);
  // Use the existing update UI, not direct SW activation. R23 writes are synchronous.
  const update = page.getByRole('button', { name: /^(Update|Actualizează)$/ });
  await update.waitFor();
  page.on('dialog', dialog => dialog.accept());
  await update.click();
  await page.waitForFunction(v => document.querySelector('meta[name="mf-release"]')?.content === v, successorRelease);
  await currentRelease(page, successorRelease);
  assert.deepEqual(await bytes(), expected);
  await page.locator('#r23-entry [data-r23-slot="2"]').click();
  assert.equal(await page.locator('.r23-clock').getAttribute('aria-valuenow'), '30');
  // Exercise the new lifecycle controls on the copied career, not the original.
  await page.locator('.r23-tabs [data-r23-tab=club]').click();
  assert.deepEqual(await page.locator('.r23-tabs button').allTextContents(), ['Match','Squad','Market','Competition','Club']);
  assert.equal(await page.locator('.r241-career-controls').count(),0);
  assert.equal(await page.locator('.r23-journey').count(),0);
  await page.locator('[data-r23-act=close]').click();
  await page.locator('#r23-entry [data-r23-manage-slot="2"]').click();
  assert.equal(await page.locator('.r23-tabs').count(),0);
  await page.locator('[data-r23-act=restart]').click();
  const restarted=await bytes();
  assert.equal(restarted[0],expected[0]);
  const fresh=JSON.parse(JSON.parse(restarted[1]).payload);
  assert.equal(fresh.round,0); assert.equal(fresh.match,null); assert.equal(fresh.phase,'ready');
  await page.locator('[data-r23-act=close]').click();
  await page.locator('#r23-entry [data-r23-manage-slot="2"]').click();
  await page.locator('[data-r23-act=delete]').click();
  assert.deepEqual(await bytes(),[expected[0],null,null]);
  assert.deepEqual(errors, []);
});

test('UAT07 branding uses the full installed name and stable PWA identity', async () => {
  const name = 'MFW - Manager Football World';
  const manifest = JSON.parse(await readFile(path.join(root, 'manifest.webmanifest'), 'utf8'));
  assert.equal(manifest.name, name);
  assert.equal(manifest.short_name, name);
  assert.equal(manifest.id, './');
  for (const file of ['js/r23-manager-ui.js','js/mfw-cx-live.js','js/stability.js']) {
    assert.ok((await readFile(path.join(root, file), 'utf8')).includes(name), file);
  }
  for (const file of ['index.html', 'start.html']) {
    const html = await readFile(path.join(root, file), 'utf8');
    assert.ok(html.includes('<title>' + name + '</title>'));
    assert.ok(html.includes('name="application-name" content="' + name + '"'));
    assert.ok(html.includes('name="apple-mobile-web-app-title" content="' + name + '"'));
  }
});
