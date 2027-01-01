import assert from 'node:assert/strict';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { readPwaRelease } from '../scripts/pwa-release.mjs';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));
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
let server;
let origin;
const recoveryUrl = value => { const url = new URL(value); url.searchParams.set('recovery', '1'); return url.href; };

before(async () => {
  server = createServer(async (request, response) => {
    const pathname = new URL(request.url, 'http://localhost').pathname;
    const asset = pathname === '/' ? '/index.html' : pathname;
    const type = mimeTypes[path.extname(asset)];

    if (request.method !== 'GET' || !type || asset.split('/').some(part => part.startsWith('.'))) {
      response.writeHead(404).end();
      return;
    }

    try {
      const body = await readFile(path.join(projectRoot, asset));
      response.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' }).end(body);
    } catch (error) {
      response.writeHead(error.code === 'ENOENT' ? 404 : 500).end();
    }
  });

  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  origin = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE });
});

after(async () => {
  try {
    await browser?.close();
  } finally {
    if (server?.listening) await new Promise(resolve => server.close(resolve));
  }
});

async function isolatedPage(testContext, viewport, { serviceWorkers = 'block', demoActivations = false } = {}) {
  const context = await browser.newContext({ viewport, serviceWorkers, locale: 'ro-RO' });
  testContext.after(() => context.close());
  if (demoActivations) await context.addInitScript(() => {
    // Product tests exercise the demo catalogue in their isolated browser only.
    const querySelector = document.querySelector.bind(document);
    document.querySelector = selector => selector === 'meta[name="mf-store-mode"]'
      ? { content: 'demo' }
      : querySelector(selector);
  });
  await context.route('**/*', route =>
    new URL(route.request().url()).origin === origin ? route.continue() : route.abort(),
  );
  const page = await context.newPage();
  page.setDefaultTimeout(15_000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  return { page, errors, context };
}

test('opens the current game through the legacy preview alias on mobile', { timeout: 30_000 }, async t => {
  const { page, errors } = await isolatedPage(t, { width: 390, height: 844 });
  await page.goto(`${origin}/start2917p1.html`);
  await page.waitForURL(`${origin}/index.html`);
  await page.locator('#r23-entry [data-r23-slot]').first().waitFor();
  assert.equal(await page.locator('#r23-entry [data-r23-slot]').count(), 3);
  assert.equal(await page.locator('#view').isVisible(), false);
  assert.equal(await page.locator('[data-r23-act=classic]').count(), 0);
  await page.goto(recoveryUrl(`${origin}/index.html`));
  const slots = page.locator('#view').getByRole('button', { name: 'Carieră nouă', exact: true });
  await slots.first().waitFor();
  assert.equal(await slots.count(), 3);
  assert.equal(await page.title(), 'Manager Fotbal');
  const start = page.locator('.launch-start-actions');
  await start.getByText('V 1.0 Beta', { exact: true }).waitFor();
  await start.getByText('Fără plăți reale', { exact: true }).waitFor();
  await start.getByRole('link', { name: 'Politica de confidențialitate', exact: true }).waitFor();
  await page.locator('#mf-language').selectOption('en');
  await start.getByText('No real payments', { exact: true }).waitFor();
  await start.getByText('V 1.0 Beta', { exact: true }).waitFor();
  assert.ok(!(await start.textContent()).includes(readPwaRelease(projectRoot)));
  await start.getByRole('link', { name: 'Terms of Service', exact: true }).click();
  await page.waitForURL(`${origin}/terms.html#en`);
  await page.getByRole('link', { name: 'Privacy', exact: true }).click();
  await page.waitForURL(`${origin}/privacy.html`);
  await page.getByRole('heading', { name: /Privacy Policy/ }).waitFor();
  assert.deepEqual(errors, []);
});

// The compact mobile command centre exposes Joc via the full Club HQ menu.
async function openGameMenuUX01(page) {
  const button = page.locator('#top .gameMenuTrigger');
  if (await button.isVisible()) await button.click();
  else {
    await page.getByRole('button', { name: 'Meniu complet Club HQ' }).click();
    await page.locator('#hq-menu-dialog [data-hq-key="joc/home"]').click();
  }
}

async function selectStudioTab(dialog, term) {
  const button = dialog.locator(`[data-mf-tab="${term}"]`);
  const summary = dialog.locator(`details.mf-editor-group:not([open]):has([data-mf-tab="${term}"]) > summary`);
  if (await summary.count()) await summary.click();
  await button.click();
}

async function createCanadianCareer(page, { slotNumber = 2, navigate = true } = {}) {
  if (navigate) await page.goto(recoveryUrl(`${origin}/?error=isolated-test`));
  await page.locator(`[data-action="w171open"][data-slot="${slotNumber}"]`).click();
  for (let step = 1; step <= 5; step++) {
    await page.locator('.w171steps[aria-label="Pas ' + step + ' din 6"]').waitFor();
    if (step === 3) {
      const country = page.locator('#w171country');
      assert.equal(await country.locator('optgroup option').count(), 79);
      assert.equal(await country.locator('optgroup').count(), 6);
      assert.equal(await country.inputValue(), '');
      assert.ok(await page.getByRole('button', { name: 'Continuă', exact: true }).isDisabled());
      await country.selectOption('Canada');
    }
    await page.getByRole('button', { name: 'Continuă', exact: true }).click();
  }
  await page.getByRole('button', { name: 'Începe cariera', exact: true }).click();
  const club = page.locator('#clubName > span:not([aria-hidden])');
  await club.waitFor();
  const clubName = (await club.textContent()).trim();
  assert.equal(clubName, 'FC Port Hood');
  assert.equal(await page.evaluate(() => state.geographyVersion), 1);
  assert.notEqual(clubName, await page.evaluate(() => state.teams[0].name));
  assert.equal(await page.evaluate(() => { validateSave(state); return state.country; }), 'Canada');

  await page.evaluate(() => window.mfAwaitLocal2915());
  return clubName;
}

test('keeps the desktop sidebar below the header before and after scrolling', { timeout: 60_000 }, async t => {
  const { page, errors } = await isolatedPage(t, { width: 1440, height: 900 });
  await createCanadianCareer(page);
  const belowHeader = () => {
    const header = document.querySelector('#top').getBoundingClientRect();
    const dock = document.querySelector('#dock').getBoundingClientRect();
    return dock.top >= header.bottom && dock.top - header.bottom <= 10;
  };
  await page.evaluate(() => window.scrollTo(0, 0));
  assert.ok(await page.locator('#top').evaluate(header => header.getBoundingClientRect().top > 0));
  await page.waitForFunction(belowHeader);
  await page.evaluate(() => window.scrollTo(0, 240));
  await page.waitForFunction(() => window.scrollY > 0);
  await page.waitForFunction(belowHeader);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForFunction(belowHeader);
  assert.deepEqual(errors, []);
});

test('locks demo activations and World Studio while preserving existing grants', { timeout: 60_000 }, async t => {
  const { page, errors } = await isolatedPage(t, { width: 390, height: 844 });
  const saved = { schema: 1, mode: 'demo', edition: 'complete', products: ['editor', 'kits'] };
  await page.addInitScript(record => localStorage.setItem('mf.entitlements.demo.v1', JSON.stringify(record)), saved);
  await createCanadianCareer(page);
  await page.evaluate(() => mfOpenWorldStudio('finance'));
  const catalog = page.getByRole('dialog', { name: 'MF STORE' });
  await catalog.getByText('Activările demo sunt suspendate.', { exact: true }).waitFor();
  assert.equal(await page.locator('.mfwe-dialog').count(), 0);
  assert.equal(await catalog.locator('[data-mf-product="editor"]').isDisabled(), true);
  assert.equal(await catalog.locator('[data-mf-license-restore]').isDisabled(), true);
  await catalog.locator('[data-mf-store-tab="editions"]').click();
  assert.deepEqual(await catalog.locator('[data-mf-edition]').evaluateAll(buttons => buttons.map(button => button.disabled)), [true, true, true, true]);
  const result = await page.evaluate(() => {
    const calls = [() => MFStudio.setDemo('pro'), () => MFStudio.grant('themes'), () => MFStudio.restoreDemo('{"schema":1,"mode":"demo","edition":"complete","products":["themes"]}')];
    const locked = calls.map(call => { try { call(); return false; } catch { return true; } });
    return { locked, saved: JSON.parse(localStorage.getItem('mf.entitlements.demo.v1')), advanced: MFStudio.hasAdvanced(), editor: MFStudio.hasEditor() };
  });
  assert.deepEqual(result, { locked: [true, true, true], saved, advanced: true, editor: false });
  await catalog.getByRole('button', { name: 'Închide magazinul' }).click();
  await page.evaluate(() => mfOpenWorldStudio('tools'));
  await page.getByRole('dialog', { name: 'PRO Simulation Command Centre' }).waitFor();
  assert.deepEqual(errors, []);
});

test('opens, filters and compares the global rankings and shows staff effects', { timeout: 90_000 }, async t => {
  const { page, errors } = await isolatedPage(t, { width: 390, height: 844 });
  const own = await createCanadianCareer(page);
  const player = await page.evaluate(() => {
    const p = state.squad[0];
    p.fit = 83.55661515151516;
    p.mor = 75.164123;
    route173('lot', 'jucatori');
    render();
    return p.id;
  });
  await page.evaluate(id => { location.hash = '#mf/jucator/' + encodeURIComponent(id); }, player);
  const playerStats = page.locator('#view .stats');
  await playerStats.getByText('83,6%', { exact: true }).waitFor();
  await playerStats.getByText('75,2', { exact: true }).waitFor();
  assert.equal(await page.evaluate(() => state.squad[0].fit), 83.55661515151516);

  await page.evaluate(() => {
    route173('liga', 'world');
    render();
  });
  const rankings = page.locator('.mf-global-rankings');
  const disclosure = rankings.locator('.mf-rank-disclosure');
  assert.equal(await disclosure.getAttribute('open'), null);
  const before = await page.evaluate(() => JSON.stringify(state));
  await disclosure.locator('summary').first().click();
  const rows = rankings.locator('.mf-rank-row');
  await rows.nth(9).waitFor();
  assert.equal(await rows.count(), 10);
  const placement = await rows.first().locator('.mf-rank-line > span').first().textContent();
  const rival = await rows.first().locator('.mf-rank-name').textContent();
  const rivalName = rival.slice(0, rival.lastIndexOf(' · '));
  await rankings.getByPlaceholder('Caută clubul').fill(rivalName);
  await rankings.getByRole('button', { name: 'Caută', exact: true }).click();
  assert.ok((await rows.first().locator('.mf-rank-name').textContent()).includes(rivalName));
  assert.equal(await rows.first().locator('.mf-rank-line > span').first().textContent(), placement);
  await rows.first().locator('summary').click();
  await rows.first().getByRole('button', { name: 'Compară cu clubul meu' }).click();
  const comparison = rankings.locator('.mf-rank-compare');
  assert.equal(await comparison.getByRole('heading').textContent(), own + ' vs ' + rivalName);
  assert.equal(await page.evaluate(() => JSON.stringify(state)), before);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);

  await page.evaluate(() => { route173('club', 'staff'); render(); });
  const effects = page.locator('#view .club297next');
  await effects.first().waitFor({ state: 'attached' });
  assert.match(await effects.first().textContent(), /Beneficii active/);
  assert.ok((await effects.allTextContents()).some(value => /Nivel următor/.test(value)));
  await page.locator('#view').getByText('Director general', { exact: true }).first().waitFor();

  await page.evaluate(() => { route173('club', 'responsabilitati'); render(); });
  const progress = page.locator('#view section.panel').filter({ has: page.getByRole('heading', { name: 'Progresul clubului', exact: true }) });
  await progress.getByText('Indicele de progres', { exact: true }).waitFor();
  await progress.getByText('Ultimele 5 sezoane · indice de progres', { exact: true }).click();
  await progress.getByText('Nu există încă sezoane înregistrate.', { exact: true }).waitFor();
  await page.evaluate(() => { route173('club', 'facilitati'); render(); });
  await page.locator('#view summary').getByText('Planul de investiții și condițiile strategice', { exact: true }).click();
  await page.locator('#view').getByRole('heading', { name: 'Progresul clubului', exact: true }).waitFor();
  assert.deepEqual(errors, []);
});

test('filters and pages league history and searches the roster across layouts', { timeout: 90_000 }, async t => {
  const { page, errors } = await isolatedPage(t, { width: 390, height: 844 });
  await createCanadianCareer(page);
  const historyFingerprint = await page.evaluate(() => {
    state.honours = Array.from({ length: 12 }, (_, i) => ({
      season: i + 1, l1: i === 1 ? 'Șurdești Athletic' : 'Club Test ' + (i + 1),
    }));
    state.squad.at(-1).name = 'Ștefan Căutare';
    state.market.at(-1).name = 'Ștefan Piață';
    route173('liga', '1');
    render();
    return JSON.stringify(state.honours);
  });

  await page.getByRole('button', { name: 'Istoric', exact: true }).click();
  const history = page.locator('.mf-smart-history');
  const seasons = history.locator('.mf-smart-season');
  assert.equal(await seasons.count(), 5);
  assert.equal(await seasons.first().locator('.mf-smart-season-number').textContent(), 'S12');
  await history.locator('[data-action=ux173page]').last().click();
  assert.equal(await seasons.first().locator('.mf-smart-season-number').textContent(), 'S7');
  const clubSearch = history.locator('[data-mf-history-field=club]');
  await clubSearch.fill('surdesti');
  await clubSearch.blur();
  assert.equal(await seasons.count(), 1);
  assert.match(await seasons.first().textContent(), /S2.*Șurdești/);
  assert.equal(await page.evaluate(() => JSON.stringify(state.honours)), historyFingerprint);

  await page.evaluate(() => { route173('lot', 'jucatori'); render(); });
  const rosterSearch = page.locator('[data-mf-player-search=jucatori]');
  await rosterSearch.fill('stefan cautare');
  await rosterSearch.blur();
  await page.locator('#view .plist .pname').getByText('Ștefan Căutare', { exact: true }).waitFor();
  assert.equal(await page.locator('#view .plist .pname').count(), 1);
  await page.setViewportSize({ width: 1440, height: 900 });
  const table = page.locator('#view table.wide176');
  await table.getByText('Ștefan Căutare', { exact: true }).waitFor();
  assert.equal(await table.locator('tbody tr').count(), 1);
  await page.evaluate(() => { route173('piata', 'oferte'); render(); });
  const marketSearch = page.locator('[data-mf-player-search=market]');
  await marketSearch.fill('stefan piata');
  await marketSearch.blur();
  await table.locator('tbody .pname').filter({ hasText: 'Ștefan Piață' }).waitFor();
  assert.equal(await table.locator('tbody [data-action=buy]').count(), 1);
  assert.equal(await table.locator('tbody tr').count(), 1);
  assert.deepEqual(errors, []);
});

test('shows career data in the office, stadium, match centre and heritage', { timeout: 90_000 }, async t => {
  const { page, errors } = await isolatedPage(t, { width: 390, height: 844 });
  await createCanadianCareer(page);
  const navigate = hash => page.evaluate(value => { location.hash = value; }, hash);
  const office = page.locator('.mf-office');
  await office.waitFor();
  assert.equal(await office.locator('[data-mf-office-module]').count(), 8);
  const disclosure = office.locator('.mf-office-disclosure');
  assert.equal(await disclosure.getAttribute('open'), null);
  await disclosure.locator('summary').click();
  const stadium = office.locator('[data-mf-office-module=club] svg');
  await stadium.waitFor({ state: 'attached' });
  await office.getByText('Personalizează biroul', { exact: true }).click();
  await office.locator('[data-office-module=club]').uncheck();
  assert.equal(await office.locator('[data-mf-office-module=club]').count(), 0);
  await page.reload();
  await office.waitFor();
  assert.equal(await office.locator('[data-mf-office-module]').count(), 7);

  await navigate('#mf/club/facilitati');
  await page.locator('#dept297facility').selectOption('stadium');
  await page.locator('.st-stadium .mf-living-club').waitFor();
  await navigate('#mf/club/patrimoniu');
  await page.locator('.mf-legacy').getByRole('heading', { name: 'Patrimoniul carierei' }).waitFor();
  await navigate('#mf/liga/world');
  await page.locator('.mf-legacy').getByRole('heading', { name: 'Explorarea lumii' }).waitFor();
  const world = page.locator('.mf-legacy-group');
  await world.locator('summary').click();
  await world.locator('.mf-legacy-row').nth(4).waitFor();
  assert.equal(await world.locator('.mf-legacy-row').count(), 5);
  await world.getByRole('button', { name: 'Mai multe' }).click();
  assert.equal(await world.locator('.mf-legacy-row').count(), 10);

  const recorded = await page.evaluate(async () => {
    runStep();
    await window.mfAwaitLocal2915();
    return [state.last.mine.gh, state.last.mine.ga].join(' : ');
  });
  await navigate('#mf/meci/raport');
  const centre = page.locator('.mf-match-centre');
  await centre.waitFor();
  assert.equal(await centre.locator('.mf-mc-result').textContent(), recorded);
  assert.ok(await centre.locator('.mf-mc-metric').count() > 0);
  await page.evaluate(() => { startLive23(); render(); });
  const picker = page.locator('.mf-match-view-picker');
  await picker.getByRole('button', { name: 'Match Centre 2.0' }).click();
  assert.equal(await picker.getByRole('button', { name: 'Match Centre 2.0' }).getAttribute('aria-pressed'), 'true');
  await page.locator('.match294stage [data-action=live23advance]').first().click();
  await page.waitForFunction(() => state.live?.minute23 > 0);
  assert.equal(await picker.getByRole('button', { name: 'Match Centre 2.0' }).getAttribute('aria-pressed'), 'true');
  await picker.getByRole('button', { name: 'Teren 2D' }).click();
  assert.equal(await picker.getByRole('button', { name: 'Teren 2D' }).getAttribute('aria-pressed'), 'true');
  assert.deepEqual(errors, []);
});

test('switches all eight themes, synchronizes their controls and keeps career data', { timeout: 90_000 }, async t => {
  const { page, errors } = await isolatedPage(t, { width: 390, height: 844 });
  await createCanadianCareer(page);
  const preference = page.locator('.mf-language-bar [data-mf-interface-select]');
  assert.equal(await preference.inputValue(), 'modern');
  const fingerprint = () => page.evaluate(() => [state.country, state.club.budget, state.stepN, slot]);
  const before = await fingerprint();

  await page.getByRole('button', { name: 'Meniu complet Club HQ' }).click();
  const menu = page.locator('#hq-menu-dialog');
  const menuPicker = menu.getByLabel('Temă interfață', { exact: true });
  assert.equal(await menuPicker.inputValue(), 'modern');
  await menuPicker.selectOption('elite');
  assert.equal(await preference.inputValue(), 'elite');
  await menu.getByRole('button', { name: 'Închide', exact: true }).click();

  const themes = ['classic', 'modern', 'mobile', 'elite', 'minimal', 'retro', 'stadium', 'compact'];
  assert.deepEqual(await preference.locator('option').evaluateAll(options => options.map(option => option.value)), themes);
  const backgrounds = new Set();
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const theme of themes) {
      await preference.selectOption(theme);
      assert.equal(await page.locator('html').getAttribute('data-mf-interface'), theme);
      const layout = await page.evaluate(() => ({
        background: getComputedStyle(document.documentElement).getPropertyValue('--bg').trim(),
        pageFits: document.documentElement.scrollWidth <= innerWidth,
        dockAtBottom: Math.abs(document.getElementById('dock').getBoundingClientRect().bottom - innerHeight) <= 1,
      }));
      assert.ok(layout.pageFits, `${theme} at ${width}px`);
      if (theme === 'mobile') assert.ok(layout.dockAtBottom);
      backgrounds.add(layout.background);
    }
  }
  assert.equal(backgrounds.size, 7);
  assert.deepEqual(await fingerprint(), before);

  await page.reload();
  await page.locator('#clubName').waitFor();
  assert.equal(await preference.inputValue(), 'stadium');
  assert.deepEqual(await fingerprint(), before);
  await openGameMenuUX01(page);
  await page.locator('#view').getByRole('link', { name: /Afișare/ }).click();
  const settings = page.locator('.perf29panel').getByLabel('Temă interfață', { exact: true });
  assert.equal(await settings.inputValue(), 'stadium');
  await settings.selectOption('minimal');
  assert.equal(await preference.inputValue(), 'minimal');
  await page.locator('#mf-language').selectOption('en');
  await page.locator('.perf29panel').getByLabel('Interface theme', { exact: true }).waitFor();
  assert.deepEqual(errors, []);
});

test('persists a delegated economy policy and transfers demo activations between profiles', { timeout: 90_000 }, async t => {
  const { page, errors } = await isolatedPage(t, { width: 390, height: 844 }, { demoActivations: true });
  await createCanadianCareer(page);
  await page.goto(recoveryUrl(`${origin}/#mf/club/responsabilitati`));
  await page.locator('#d241tab').selectOption('limits');
  const policy = page.locator('#mf31economy');
  assert.equal(await policy.inputValue(), 'original');
  const budget = await page.evaluate(() => state.club.budget);
  await policy.selectOption('balanced');
  await page.locator('#mf31protectedcapital').fill('25000');
  await page.locator('#mf31protectedcapital').blur();
  await page.evaluate(() => window.mfAwaitLocal2915());
  await page.reload();
  await page.locator('#d241tab').selectOption('limits');
  assert.equal(await policy.inputValue(), 'balanced');
  assert.equal(await page.locator('#mf31protectedcapital').inputValue(), '25000');
  assert.equal(await page.evaluate(() => state.club.budget), budget);
  await page.evaluate(() => { location.hash = '#mf/club/finante-detaliate'; });
  await page.locator('[data-mf-economy-label]').getByText('Echilibrat', { exact: true }).waitFor();

  await page.evaluate(() => mfOpenStore('editions'));
  const store = page.getByRole('dialog', { name: 'MF STORE' });
  await store.locator('[data-mf-edition="pro"]').click();
  await page.evaluate(() => {
    MFStudio.grant('editor');
    MFStudio.grant('capital0');
  });
  const exporting = page.waitForEvent('download');
  await store.getByRole('button', { name: 'Export demo' }).click();
  const backup = await exporting;
  assert.equal(backup.suggestedFilename(), 'MF-demo-entitlements.json');
  assert.deepEqual(JSON.parse(await readFile(await backup.path(), 'utf8')), {
    schema: 1, mode: 'demo', edition: 'pro', products: ['editor'],
  });

  const other = await isolatedPage(t, { width: 1280, height: 800 }, { demoActivations: true });
  await other.page.goto(recoveryUrl(origin));
  await other.page.evaluate(() => mfOpenStore('editions'));
  assert.equal(await other.page.evaluate(() => MFStudio.edition()), 'free');
  const choosing = other.page.waitForEvent('filechooser');
  await other.page.getByRole('button', { name: 'Restaurare demo' }).click();
  other.page.once('dialog', dialog => dialog.accept());
  await (await choosing).setFiles(await backup.path());
  await other.page.waitForFunction(() => MFStudio.edition() === 'pro' && MFStudio.hasEditor());
  await other.page.reload();
  await other.page.waitForFunction(() => MFStudio.edition() === 'pro' && MFStudio.hasEditor());
  assert.equal(await other.page.evaluate(() => MFStudio.hasProduct('capital0')), false);
  assert.deepEqual(other.errors, []);
  assert.deepEqual(errors, []);
});

test('starts an English career in the lowest English tier and persists GBP display', { timeout: 90_000 }, async t => {
  const { page, errors } = await isolatedPage(t, { width: 390, height: 844 });
  await page.goto(recoveryUrl(`${origin}/?error=isolated-test`));
  await page.locator('#mf-language').selectOption('en');
  await page.waitForFunction(() => document.documentElement.lang === 'en');
  await page.locator('#mf-currency').selectOption('GBP');
  await page.locator('[data-action="w171open"][data-slot="1"]').click();
  await page.locator('[data-action="w171path"][data-v="zero"]').click();
  const next = page.getByRole('button', { name: 'Continue', exact: true });
  await next.click();
  await next.click();
  await page.locator('#w171country').selectOption('Anglia');
  await next.click();
  await next.click();
  await next.click();
  await page.locator('[data-action="w171start"]').click();
  await page.locator('#clubName').waitFor();
  await page.evaluate(() => window.mfAwaitLocal2915());
  const initialBudget = await page.evaluate(() => state.club.budget);
  assert.equal(await page.evaluate(() => myDiv()), 6);
  assert.match(await page.locator('#budget').textContent(), /GBP/);

  await page.reload();
  await page.locator('#clubName').waitFor();
  assert.equal(await page.locator('html').getAttribute('lang'), 'en');
  assert.equal(await page.locator('#mf-currency').inputValue(), 'GBP');
  assert.equal(await page.evaluate(() => state.club.budget), initialBudget);
  assert.deepEqual(errors, []);
});

test('creates a career in slot 2 and restores it from IndexedDB after a reload', { timeout: 90_000 }, async t => {
  const { page, errors } = await isolatedPage(t, { width: 1280, height: 800 });
  const clubName = await createCanadianCareer(page);
  const club = page.locator('#clubName > span:not([aria-hidden])');
  const occupiedSlots = await page.evaluate(async () => {
    const keys = await transaction176('readonly', store => store.getAllKeys());
    return keys.sort();
  });
  assert.deepEqual(occupiedSlots, [2]);

  await page.reload();
  try {
    await club.waitFor();
  } catch (error) {
    throw new Error(await page.locator('#view').innerText(), { cause: error });
  }
  assert.equal((await club.textContent()).trim(), clubName);
  assert.deepEqual(await page.evaluate(() => ({ country: state.country, slot })), { country: 'Canada', slot: 2 });
  const reason = await page.evaluate(() => state.aiTransfers[0]?.reason);
  const labels = { starter: 'Titular', depth: 'Întărirea băncii', prospect: 'Jucător de perspectivă' };
  assert.ok(labels[reason], 'a transfer reason survives the save and reload');
  await page.locator('.tabs [data-tab="piata"]').click();
  await page.getByRole('navigation', { name: 'Subsecțiuni desktop' })
    .getByRole('link', { name: 'Transferuri AI', exact: true }).click();
  const transfer = page.locator('#view .transfer174').first();
  await transfer.locator('summary').click();
  await transfer.getByText('Motivul transferului · ' + labels[reason]).waitFor();
  await page.locator('.tabs [data-tab="lot"]').click();
  await page.locator('.tabs [data-tab="lot"][aria-current="page"]').waitFor();
  assert.deepEqual(errors, []);
});

test('keeps the previous durable save on interrupted writes and quota errors, then retries', { timeout: 90_000 }, async t => {
  const { page, errors } = await isolatedPage(t, { width: 1280, height: 800 });
  await createCanadianCareer(page);

  const observed = await page.evaluate(async () => {
    const readBudget = async key => parseCareer177(await rawCareer177(
      await transaction176('readonly', store => store.get(key)),
    )).club.budget;
    const before = await readBudget(2);
    const put = IDBObjectStore.prototype.put;
    const setItem = Storage.prototype.setItem;
    let interrupted = false;
    IDBObjectStore.prototype.put = function (value, key) {
      const request = put.call(this, value, key);
      if (key === 2) {
        this.transaction.abort();
        interrupted = true;
      }
      return request;
    };
    Storage.prototype.setItem = function (key, value) {
      if (key === slotKey(2)) throw new DOMException('Test quota', 'QuotaExceededError');
      return setItem.call(this, key, value);
    };
    try {
      state.club.budget += 1234;
      save();
      let rejected = false;
      try { await window.mfAwaitLocal2915(); } catch (_) { rejected = true; }
      return { before, after: await readBudget(2), interrupted, rejected };
    } finally {
      IDBObjectStore.prototype.put = put;
      Storage.prototype.setItem = setItem;
    }
  });
  assert.equal(observed.interrupted, true);
  assert.equal(observed.rejected, true);
  assert.equal(observed.after, observed.before);
  assert.match(await page.locator('.save176status').textContent(), /Salvare eșuată/);

  await openGameMenuUX01(page);
  await page.locator('#view').getByRole('link', { name: /Despre joc/ }).click();
  await page.getByRole('button', { name: 'Raportează o problemă' }).click();
  const report = page.getByRole('dialog', { name: 'Raportează o problemă' });
  await report.getByRole('button', { name: 'Reîncearcă salvarea locală' }).click();
  await report.getByText('Salvarea locală a fost confirmată. Poți continua cariera.', { exact: true }).waitFor();
  await report.getByRole('button', { name: 'Închide raportul' }).click();
  assert.equal(await page.locator('.save176status').textContent(), 'Salvat');
  const budgets = await page.evaluate(async () => {
    const readBudget = async key => parseCareer177(await rawCareer177(
      await transaction176('readonly', store => store.get(key)),
    )).club.budget;
    return [await readBudget(2), await readBudget(backupKey176(2))];
  });
  assert.deepEqual(budgets, [observed.before + 1234, observed.before]);

  const rejectedReadback = await page.evaluate(async () => {
    const get = IDBObjectStore.prototype.get;
    IDBObjectStore.prototype.get = function (key) {
      return get.call(this, key === 2 ? 'missing-readback-test' : key);
    };
    try {
      state.club.budget += 1;
      save();
      await window.mfAwaitLocal2915();
      return false;
    } catch (error) {
      return /salvare locală nu a reușit/i.test(error.message);
    } finally {
      IDBObjectStore.prototype.get = get;
    }
  });
  assert.equal(rejectedReadback, true);
  assert.match(await page.locator('.save176status').textContent(), /Salvare eșuată/);
  const lastConfirmed = await page.evaluate(async () => {
    const stored = await transaction176('readonly', store => store.get(2));
    return parseCareer177(await rawCareer177(stored)).club.budget;
  });
  assert.equal(lastConfirmed, observed.before + 1234);

  await page.evaluate(() => transaction176('readwrite', store => store.put('{"trunchiat":', 2)));
  await page.reload();
  await page.locator('#clubName > span:not([aria-hidden])').waitFor();
  assert.equal(await page.evaluate(() => state.club.budget), lastConfirmed);
  await page.evaluate(() => window.mfAwaitLocal2915());
  assert.equal(await page.locator('.save176status').textContent(), 'Copie anterioară recuperată');
  assert.deepEqual(errors, []);
});

test('rejects a truncated import and excludes a second writer in the same profile', { timeout: 90_000 }, async t => {
  const { page, errors } = await isolatedPage(t, { width: 1280, height: 800 });
  await createCanadianCareer(page);
  const rejected = await page.evaluate(async () => {
    const compressed = new Blob(['date prea lungi']).stream().pipeThrough(new CompressionStream('gzip'));
    const decompressed = compressed.pipeThrough(new DecompressionStream('gzip'));
    try {
      await bounded176(decompressed, 4);
      return false;
    } catch (error) {
      if (!/decomprimată prea mare/.test(error.message)) throw error;
    }
    try {
      await importCareer177(() => readTransferFile2912(new File(['{"trunchiat":'], 'invalid.json')), 2);
    } catch (error) {
      return error instanceof SyntaxError;
    }
    return false;
  });
  assert.equal(rejected, true);

  const second = await page.context().newPage();
  await second.goto(recoveryUrl(origin + '/?error=isolated-test'));
  const blocked = second.getByRole('alert');
  await blocked.waitFor();
  assert.match(await blocked.textContent(), /deja deschis în altă filă/);
  const career = await page.evaluate(async () => {
    const stored = await transaction176('readonly', store => store.get(2));
    return parseCareer177(await rawCareer177(stored)).country;
  });
  assert.equal(career, 'Canada');
  assert.deepEqual(errors, []);
});

test('confirms import/export to a different slot from the exported gzip data', { timeout: 90_000 }, async t => {
  const { page, errors } = await isolatedPage(t, { width: 1280, height: 800 });
  await createCanadianCareer(page);
  const observed = await page.evaluate(async () => {
    const identity = career => ({
      country: career.country,
      team: career.teams[0].name,
      budget: career.club.budget,
      universe: career.world2917,
      players: career.squad.map(({ id }) => id),
    });
    const before = identity(state);
    const { packed } = await snapshot177(state);
    if (!(packed instanceof Blob)) throw Error('Expected gzip export');
    const blob = new File([packed], 'cariera.json.gz', { type: 'application/gzip' });
    const result = await importCareer177(() => readTransferFile2912(blob), 3);
    const fromSlot = async n => identity(parseCareer177(await rawCareer177(
      await transaction176('readonly', store => store.get(n)),
    )));
    return { before, result, source: await fromSlot(2), destination: await fromSlot(3) };
  });
  assert.deepEqual(observed.result, { slot: 3, storage: 'IndexedDB' });
  assert.deepEqual(observed.source, observed.before);
  assert.deepEqual(observed.destination, observed.before);
  assert.deepEqual(errors, []);
});

test('opens the game menu and display preferences before selecting a career on desktop', { timeout: 45_000 }, async t => {
  const { page, errors } = await isolatedPage(t, { width: 1280, height: 800 });
  await page.goto(recoveryUrl(origin + '/?error=isolated-test'));
  await page.getByRole('button', { name: 'Meniu joc', exact: true }).click();
  await page.getByRole('heading', { name: 'Joc', exact: true }).waitFor();
  assert.equal(await page.locator('#gameMenuTitle:focus').count(), 1);
  await page.getByRole('link', { name: /Despre joc/ }).click();
  const release = await page.locator('meta[name="mf-release"]').getAttribute('content');
  assert.equal(release, readPwaRelease(projectRoot));
  await page.getByText('V 1.0 Beta', { exact: true }).waitFor();
  await page.getByRole('heading', { name: 'Ajutor și diagnostic', exact: true }).waitFor();
  await page.getByRole('button', { name: 'Raportează o problemă' }).click();
  const report = page.getByRole('dialog', { name: 'Raportează o problemă' });
  await report.waitFor();
  await page.evaluate(() => { document.addEventListener('click', event => { const link = event.target.closest('[data-report-mode="github"]'); if (link) { window.feedbackTargetForTest = link.href; event.preventDefault(); } }); });
  await report.getByLabel('Tipul raportului').selectOption('suggestion');
  await report.getByLabel('Ce s-a întâmplat? (obligatoriu pentru GitHub)').fill('Probă de sugestie\n@exemplu');
  await report.getByRole('link', { name: 'Deschide raport public pe GitHub' }).click();
  const target = new URL(await page.evaluate(() => window.feedbackTargetForTest));
  assert.equal(target.origin + target.pathname, 'https://github.com/bkm2026-web/manager-football/issues/new');
  assert.ok(target.searchParams.get('body').includes(':suggestion:' + release + ' -->'));
  assert.match(target.searchParams.get('body'), /\n    @exemplu/);
  assert.doesNotMatch(target.searchParams.get('body'), /recentEvents|previousErrors|userAgent|"context"/);
  await report.getByRole('button', { name: 'Închide raportul' }).click();
  await page.getByRole('link', { name: /Meniu joc/ }).filter({ hasText: '‹' }).click();
  await page.getByRole('link', { name: /Afișare/ }).click();
  await page.getByRole('button', { name: 'Extinsă', exact: true }).click();
  assert.equal(await page.getByRole('button', { name: 'Extinsă', exact: true }).getAttribute('aria-pressed'), 'true');
  await page.getByRole('button', { name: 'Performanță', exact: true }).click();
  assert.equal(await page.locator('html').evaluate(node => node.classList.contains('perf29economy')), true);
  await page.getByRole('link', { name: /Meniu joc/ }).filter({ hasText: '‹' }).click();
  await page.getByRole('button', { name: /Înapoi la sloturi/ }).click();
  assert.equal(await page.locator('#view').getByRole('button', { name: 'Carieră nouă', exact: true }).count(), 3);
  assert.deepEqual(errors, []);
});

test('puts account, editor and saves in Joc and keeps team identity in Club on mobile', { timeout: 90_000 }, async t => {
  const { page, errors } = await isolatedPage(t, { width: 320, height: 568 });
  const clubName = await createCanadianCareer(page);
  await page.locator('.tabs [data-tab="club"]').click();
  const view = page.locator('#view');
  await view.getByRole('link', { name: /Identitatea clubului/ }).click();
  await view.getByRole('heading', { name: 'Culorile clubului' }).waitFor();
  assert.equal(await view.locator('[data-mf-cloud-open], [data-mf-open], [data-transfer2912], #save176').count(), 0);

  const game = page.locator('#top').getByRole('button', { name: 'Joc', exact: true });
  await game.click();
  await view.getByRole('button', { name: /Contul meu/ }).click();
  const account = page.getByRole('dialog', { name: 'Contul meu' });
  await account.waitFor();
  await account.getByRole('button', { name: 'Închide', exact: true }).click();

  await game.click();
  await view.getByRole('button', { name: /World Studio Full Control/ }).click();
  const catalog = page.getByRole('dialog', { name: 'MF STORE' });
  await catalog.getByText('Activările demo sunt suspendate.', { exact: true }).waitFor();
  await catalog.getByRole('button', { name: 'Închide magazinul' }).click();

  await game.click();
  await view.getByRole('link', { name: /Salvări și sloturi/ }).click();
  await view.getByRole('heading', { name: 'Salvare și acces offline' }).waitFor();
  await view.getByRole('button', { name: 'Resetează cariera', exact: true }).click();
  await view.getByText('Sigur ștergi cariera curentă?').waitFor();
  await view.getByRole('button', { name: 'Renunță', exact: true }).click();
  await view.getByRole('button', { name: 'Importă cariera', exact: true }).click();
  const transfer = page.getByRole('dialog', { name: 'Importă de pe alt dispozitiv' });
  await transfer.waitFor();
  await transfer.getByRole('button', { name: 'Închide', exact: true }).click();
  await game.click();
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  await view.getByRole('button', { name: /Înapoi la carieră/ }).click();
  await view.getByRole('heading', { name: 'Culorile clubului' }).waitFor();
  assert.equal((await page.locator('#clubName > span:not([aria-hidden])').textContent()).trim(), clubName);
  assert.equal(await page.evaluate(() => slot), 2);

  await game.click();
  await view.getByRole('link', { name: /Salvări și sloturi/ }).click();
  await view.getByRole('button', { name: /Schimbă cariera/ }).click();
  await view.locator('[data-action="slotplay"][data-slot="2"]').waitFor();
  assert.deepEqual(errors, []);
});

test('shares the same Lot and Piață navigation and shows saved development on mobile and desktop', { timeout: 90_000 }, async t => {
  const { page, errors } = await isolatedPage(t, { width: 320, height: 568 });
  await createCanadianCareer(page);
  const player = await page.evaluate(async () => {
    for (let i = 0; i < 5 && !state.squad.some(p => developmentProgress010(p) > 0); i++) runStep();
    const p = state.squad.filter(canDevelop010)
      .sort((a, b) => developmentProgress010(b) - developmentProgress010(a))[0];
    await window.mfAwaitLocal2915();
    return { id: p.id, progress: developmentProgress010(p) };
  });
  assert.ok(player.progress > 0);
  await page.reload();
  await page.locator('#clubName > span:not([aria-hidden])').waitFor();
  await page.keyboard.press('Tab');
  await page.locator('.skipGameContent:focus').waitFor();
  await page.keyboard.press('Enter');
  await page.locator('main:focus').waitFor();

  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 768 });
    const view = page.locator('#view');
    await page.locator('.tabs [data-tab="piata"]').click();
    await view.getByRole('heading', { name: 'Piață', exact: true }).waitFor();
    await view.getByRole('link', { name: /Transferuri AI/ }).waitFor();
    await page.locator('.tabs [data-tab="lot"]').focus();
    await page.keyboard.press('Enter');
    await page.locator('main:focus').waitFor();
    await view.getByRole('heading', { name: 'Echipă', exact: true }).waitFor();
    await view.getByRole('link', { name: /Antrenament/ }).focus();
    await page.keyboard.press('Enter');
    await page.locator('main:focus').waitFor();
    const playerLink = page.locator(`a[data-id=${JSON.stringify(player.id)}]`);
    const progress = view.locator('.developmentList li').filter({ has: playerLink });
    assert.equal(await progress.getByRole('progressbar').getAttribute('value'), String(player.progress));
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await progress.locator(playerLink).click();
    await view.getByRole('heading', { name: 'Dezvoltare', exact: true }).waitFor();
    assert.equal(await view.getByRole('progressbar').getAttribute('value'), String(player.progress));
  }
  assert.deepEqual(errors, []);
});

test('previews PRO edits, retries a failed write and resets only the selected alias', { timeout: 90_000 }, async t => {
  const { page, errors } = await isolatedPage(t, { width: 320, height: 720 }, { demoActivations: true });
  await createCanadianCareer(page);
  const original = await page.evaluate(() => state.teams[0].name);
  await openGameMenuUX01(page);
  await page.locator('#view').getByRole('button', { name: /World Studio Full Control/ }).click();
  const editor = page.getByRole('dialog', { name: 'World Studio Full Control' });
  const review = editor.getByRole('button', { name: 'Verifică modificările' });
  const confirm = editor.getByRole('button', { name: 'Confirmă și salvează' });
  const reset = editor.getByRole('button', { name: 'Revino la denumirea implicită' });
  const status = editor.getByRole('status');
  const rename = editor.getByRole('textbox', { name: 'Denumire nouă' });
  assert.equal(await review.count(), 0);
  await editor.locator('[data-mf-shop]').click();
  await page.locator('.mfstore-dialog [data-mf-product="editor"]').click();
  const search = editor.getByRole('searchbox', { name: 'Caută club sau țară' });
  await search.fill('sirnea romania');
  assert.deepEqual(await editor.locator('#mfweClub option').allTextContents(), ['FC Șirnea · România · L1']);
  await search.fill('port hood canada');
  await editor.locator('#mfweClub').selectOption('0');
  await rename.fill('FC Port Hood Test');
  await review.click();
  await editor.locator('#mfweReviewTitle:focus').waitFor();
  await editor.getByText('Propus · FC Port Hood Test', { exact: true }).waitFor();
  assert.equal(await page.evaluate(name => state.worldEditor2913.clubs[name], original), undefined);
  await page.keyboard.press('Escape');
  await editor.getByRole('button', { name: 'Verifică modificările' }).waitFor();
  assert.equal(await rename.inputValue(), 'FC Port Hood Test');

  await review.click();
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put, setItem = Storage.prototype.setItem;
    IDBObjectStore.prototype.put = function (value, key) {
      const request = put.call(this, value, key);
      if (key === 2) this.transaction.abort();
      return request;
    };
    Storage.prototype.setItem = function (key, value) {
      if (key === slotKey(2)) throw new DOMException('Test quota', 'QuotaExceededError');
      return setItem.call(this, key, value);
    };
    window.restoreEditorTestStorage = () => {
      IDBObjectStore.prototype.put = put;
      Storage.prototype.setItem = setItem;
    };
  });
  await confirm.click();
  const retry = editor.getByRole('button', { name: 'Reîncearcă salvarea' });
  await retry.waitFor();
  assert.match(await status.textContent(), /nu este confirmată/);
  assert.equal(await page.evaluate(name => parseCareer177(cacheSlots.get(2)).worldEditor2913.clubs[name], original), undefined);
  await page.evaluate(() => window.restoreEditorTestStorage());
  await retry.click();
  await status.getByText('Salvat local: FC Port Hood Test.', { exact: true }).waitFor();

  await editor.getByRole('button', { name: 'Competiții', exact: true }).click();
  await rename.fill('Liga Test');
  await review.click();
  await confirm.click();
  await status.getByText('Salvat local: Liga Test.', { exact: true }).waitFor();
  await editor.getByRole('button', { name: 'Cluburi', exact: true }).click();
  await reset.click();
  await editor.getByText('Propus · FC Port Hood', { exact: true }).waitFor();
  await confirm.click();
  await status.getByText('Salvat local: FC Port Hood.', { exact: true }).waitFor();
  assert.deepEqual(await page.evaluate(() => state.worldEditor2913.competitions), { 'Liga 1': 'Liga Test' });

  await editor.getByRole('button', { name: 'Jucători', exact: true }).click();
  const before = await page.evaluate(() => {
    const p = state.squad.find(p => p.ovr < 90 && !p.loanIn && !state.market.some(q => q.id === p.id));
    return { id: p.id, ovr: p.ovr, pot: p.pot, wage: p.wage, cy: p.cy };
  });
  await editor.locator('#mfwePlayer').selectOption(before.id);
  await editor.getByRole('textbox', { name: 'Nume', exact: true }).fill('Jucător de test MF012');
  await editor.getByRole('spinbutton', { name: 'Rating actual' }).fill(String(before.ovr + 1));
  await editor.getByRole('spinbutton', { name: 'Potențial' }).fill(String(before.ovr - 1));
  await review.click();
  assert.match(await status.textContent(), /potențial între rating/);
  const potential = Math.max(before.pot, before.ovr + 1);
  await editor.getByRole('spinbutton', { name: 'Potențial' }).fill(String(potential));
  await review.click();
  await editor.getByText('Propus · Jucător de test MF012', { exact: true }).waitFor();
  await confirm.click();
  await status.getByText('Salvat local: Jucător de test MF012.', { exact: true }).waitFor();
  await editor.getByRole('button', { name: 'Închide', exact: true }).click();
  await page.reload();
  await page.locator('#clubName > span:not([aria-hidden])').waitFor();
  const saved = await page.evaluate(id => {
    const { name, ovr, pot, wage, cy } = state.squad.find(p => p.id === id);
    return { name, ovr, pot, wage, cy, club: state.teams[0].name, editor: state.worldEditor2913 };
  }, before.id);
  assert.deepEqual(saved, {
    name: 'Jucător de test MF012', ovr: before.ovr + 1, pot: potential, wage: before.wage, cy: before.cy, club: original,
    editor: { v: 1, rural: false, clubs: {}, competitions: { 'Liga 1': 'Liga Test' }, custom: true, simulation: true },
  });
  assert.deepEqual(errors, []);
});

test('Drive keeps three slots and account boundaries through failures and restore across browser profiles', { timeout: 240_000 }, async t => {
  const files = [];
  let requestError = null;
  let listMode = null;
  let writes = 0;
  let maxBytes = 0;
  const drive = async route => {
    const request = route.request();
    const url = new URL(request.url());
    const account = request.headers().authorization?.slice('Bearer mock-'.length);
    if (!account) return route.fulfill({ status: 401 });
    if (url.pathname.endsWith('/about')) {
      return route.fulfill({ json: { user: { permissionId: account, emailAddress: account + '@example.test' } } });
    }
    const owned = files.filter(f => f.account === account);
    if (request.method() === 'POST' && url.pathname === '/upload/drive/v3/files') {
      const boundary = request.headers()['content-type'].split('boundary=')[1];
      const body = request.postDataBuffer();
      maxBytes = Math.max(maxBytes, body.length);
      const parts = body.toString().split('--' + boundary);
      const content = part => part.slice(part.indexOf('\r\n\r\n') + 4, -2);
      const metadata = JSON.parse(content(parts[1]));
      const payload = content(parts[2]);
      assert.deepEqual(metadata.parents, ['appDataFolder']);
      const file = {
        id: 'mock-' + (++writes), name: metadata.name,
        appProperties: metadata.appProperties, size: Buffer.byteLength(payload),
        createdTime: '2026-12-03T00:00:00Z',
      };
      files.push({ account, file, payload });
      return route.fulfill({ json: { id: file.id } });
    }
    if (url.pathname === '/drive/v3/files' && request.method() === 'GET') {
      if (requestError === 'network') {
        requestError = null;
        return route.abort('failed');
      }
      if (requestError) {
        const status = requestError;
        requestError = null;
        return route.fulfill({ status, headers: { 'Retry-After': '60' } });
      }
      assert.equal(url.searchParams.get('spaces'), 'appDataFolder');
      const items = owned.map(f => f.file);
      if (listMode === 'incomplete') return route.fulfill({ json: { incompleteSearch: true, files: [] } });
      if (listMode === 'duplicate') return route.fulfill({ json: { files: [...items, items[0]] } });
      if (items.length > 1 && !url.searchParams.has('pageToken')) {
        return route.fulfill({ json: { files: items.slice(0, 1), nextPageToken: 'next' } });
      }
      return route.fulfill({ json: { files: url.searchParams.has('pageToken') ? items.slice(1) : items } });
    }
    const file = owned.find(f => url.pathname.endsWith('/' + f.file.id));
    if (file && request.method() === 'GET' && url.searchParams.get('alt') === 'media') {
      return route.fulfill({ body: file.payload });
    }
    return route.fulfill({ status: 404 });
  };
  async function profile() {
    const { page, errors } = await isolatedPage(t, { width: 390, height: 844 });
    await page.context().route('https://www.googleapis.com/**', drive);
    await page.addInitScript(() => {
      window.mockAccount = 'first';
      window.google = { accounts: { oauth2: { initTokenClient: options => ({
        requestAccessToken: () => options.callback({
          access_token: 'mock-' + window.mockAccount, expires_in: 3600, scope: options.scope,
        }),
      }) } } };
    });
    let accept = true;
    const confirmations = [];
    page.on('dialog', dialog => {
      confirmations.push(dialog.message());
      return accept ? dialog.accept() : dialog.dismiss();
    });
    await page.goto(recoveryUrl(origin));
    await page.locator('#view').getByRole('button', { name: 'Carieră nouă', exact: true }).first().waitFor();
    return { page, errors, confirmations, confirm: value => { accept = value; } };
  }
  const action = (page, name, n) => page.locator(
    n === undefined ? `[data-cloud-action="${name}"]` : `[data-cloud-action="${name}"][data-n="${n}"]`,
  );
  const message = (page, value) => page.locator('[data-cloud-message]').getByText(value).waitFor();
  async function open(page) {
    await page.evaluate(() => {
      const opener = document.createElement('button');
      opener.dataset.mfCloudOpen = '1';
      document.body.append(opener);
      opener.click();
      opener.remove();
    });
    await page.getByRole('dialog', { name: 'Contul meu' }).waitFor();
  }
  const login = async page => {
    await action(page, 'google').click();
    await message(page, 'Contul Google este conectat.');
  };
  const logout = async page => {
    await action(page, 'logout').click();
    await message(page, /Te-ai deconectat/);
  };

  const a = await profile();
  await a.page.evaluate(async () => {
    const clubs = wizardWorld2917().find(row => row[1] === 'CAN')[4];
    let seed = 2917;
    const random = Math.random;
    Math.random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
    try {
      for (let n = 1; n <= 3; n++) {
        slot = n;
        newGame(clubs[n - 1], true, 'Canada', 'accesibil');
        state.club.budget += n * 117;
        save();
        await window.mfAwaitLocal2915();
      }
    } finally { Math.random = random; }
  });
  await open(a.page);
  await login(a.page);
  for (const n of [1, 2, 3]) {
    await action(a.page, 'attach', n).click();
    await message(a.page, /Cariera este salvată în cloud/);
    await action(a.page, 'detach', n).waitFor();
  }
  assert.equal(await a.page.evaluate(() => slot), 3);
  assert.deepEqual(files.map(f => f.file.appProperties.slot), ['1', '2', '3']);
  assert.ok(maxBytes > 0 && maxBytes < 4 * 1024 * 1024);
  await a.page.evaluate(async () => {
    for (const n of [1, 2, 3]) {
      slot = n;
      state = load(n);
      state.club.budget += 500;
      save();
      await window.mfAwaitLocal2915();
    }
  });
  const expectedBudget = await a.page.evaluate(() => slotInfo(1).budget);
  await action(a.page, 'sync').click();
  await message(a.page, 'Progres sincronizat.');
  assert.deepEqual(files.slice(3).map(f => f.file.appProperties.slot), ['1', '2', '3']);
  await action(a.page, 'sync').click();
  await message(a.page, /Copiile online au fost verificate/);
  assert.equal(await a.page.getByText('Copie confirmată în Google Drive', { exact: false }).count(), 3);
  let baselineWrites = writes;

  for (const [mode, pattern] of [
    ['incomplete', /Lista Drive nu este completă/],
    ['duplicate', /Există copii duplicate/],
  ]) {
    listMode = mode;
    await action(a.page, 'sync').click();
    await message(a.page, pattern);
    assert.ok(await a.page.getByText(/Eroare ·/).count() >= 1);
    assert.equal(writes, baselineWrites);
  }
  listMode = null;
  for (const [status, pattern] of [
    [403, /Drive a refuzat accesul/],
    ['network', /Conexiunea sau operațiunea nu a reușit/],
    [429, /Drive a limitat cererile/],
    [503, /Drive este temporar indisponibil/],
    [401, /Conectarea Google a expirat/],
  ]) {
    requestError = status;
    await action(a.page, 'list').click();
    await message(a.page, pattern);
    assert.equal(writes, baselineWrites);
    if (status === 429 || status === 503) {
      requestError = 403;
      await action(a.page, 'list').click();
      await message(a.page, /Drive a cerut o pauză/);
      assert.equal(requestError, 403);
      requestError = null;
      await logout(a.page);
      await login(a.page);
    }
  }
  await login(a.page);
  await a.page.context().setOffline(true);
  await a.page.getByText(/Offline · progres local/).first().waitFor();
  await a.page.evaluate(async () => {
    state.club.budget += 200;
    save();
    await window.mfAwaitLocal2915();
  });
  assert.equal(writes, baselineWrites);
  await a.page.context().setOffline(false);
  await message(a.page, 'Progres sincronizat.');
  assert.equal(writes, ++baselineWrites);
  assert.equal(files.at(-1).file.appProperties.slot, '3');

  const first = files.findLast(f => f.file.appProperties.slot === '1');
  const b = await profile();
  await open(b.page);
  await login(b.page);
  b.confirm(false);
  const prompt = b.page.waitForEvent('dialog');
  await action(b.page, 'restore', first.file.appProperties.revision).click();
  assert.match((await prompt).message(), /slotul local 1/);
  assert.equal(await b.page.evaluate(() => slotInfo(1)), null);
  b.confirm(true);
  await action(b.page, 'restore', first.file.appProperties.revision).click();
  await message(b.page, /Cariera a fost recuperată/);
  assert.equal(await b.page.evaluate(() => slotInfo(1).budget), expectedBudget);

  const branch = structuredClone(first);
  branch.file.id = 'external-branch';
  branch.file.appProperties.parent = first.file.appProperties.revision;
  branch.file.appProperties.revision = '29170000-0000-4000-8000-000000000001';
  files.push(branch);
  await action(a.page, 'sync').click();
  await message(a.page, /Există o altă copie în cloud/);
  assert.match(await a.page.locator('[data-cloud-content]').innerText(), /Copii diferite/);
  assert.equal(await a.page.evaluate(() => slotInfo(1).budget), expectedBudget);
  await action(a.page, 'detach', 1).click();
  await message(a.page, /Sincronizarea a fost oprită/);
  await action(a.page, 'restore', branch.file.appProperties.revision).click();
  await message(a.page, /Ai nevoie de un slot local liber/);
  assert.ok(files.includes(first) && files.includes(branch));

  await logout(a.page);
  await a.page.evaluate(() => { window.mockAccount = 'second'; });
  await login(a.page);
  await a.page.getByText('Nu există copii online.').waitFor();
  assert.equal(await a.page.getByText('Asociat altui cont', { exact: false }).count(), 2);
  assert.equal(await a.page.evaluate(() => slotInfo(1).budget), expectedBudget);
  assert.equal(writes, baselineWrites);
  assert.deepEqual(a.errors, []);
  assert.deepEqual(b.errors, []);
});

test('gates season simulation to PRO and cancels without advancing the career', { timeout: 90_000 }, async t => {
  const { page, errors } = await isolatedPage(t, { width: 390, height: 844 }, { demoActivations: true });
  await page.addInitScript(() => {
    let seed = 2917;
    Math.random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  });
  const bootStarted = performance.now();
  await page.goto(recoveryUrl(origin));
  await page.locator('#view').getByRole('button', { name: 'Carieră nouă', exact: true }).first().waitFor();
  const coldStart = performance.now() - bootStarted;
  const measured = await page.evaluate(async () => {
    slot = 1;
    const began = performance.now();
    newGame(RO_DRAFT_2917[0][0][0], true, 'România', 'accesibil');
    await window.mfAwaitLocal2915();
    const createAndSave = performance.now() - began;
    const flushTimes = [];
    for (let n = 0; n < 5; n++) {
      const start = performance.now();
      state.club.budget += 100;
      save();
      await window.mfAwaitLocal2915();
      flushTimes.push(performance.now() - start);
    }
    const script = document.getElementById('mf-engine');
    if (!workerSource176) workerSource176 = buildWorker176(await (await fetch(script.src)).text());
    simulateSeason176();
    return { createAndSave, flushTimes, step: state.stepN, freeStartedWorker: Boolean(seasonWorker176) };
  });
  const sorted = measured.flushTimes.toSorted((a, b) => a - b);
  t.diagnostic(JSON.stringify({ coldStartMs: coldStart, createAndSaveMs: measured.createAndSave,
    durableMs: { p50: sorted[2], p95: sorted[4], samples: sorted.length } }));
  assert.equal(measured.freeStartedWorker, false);
  await page.evaluate(() => render());
  assert.equal((await page.locator('#clubName > span:not([aria-hidden])').textContent()).trim(), 'AFC Viscri');
  await page.locator('.tabs [data-tab="meci"]').click();
  await page.locator('.hq-hub .hq-more-routes summary').click();
  await page.locator('#view').getByRole('link', { name: /Simulare rapidă/ }).click();
  await page.getByRole('button', { name: 'Simulează un meci', exact: true }).waitFor();
  assert.equal(await page.getByRole('button', { name: /finalul sezonului/ }).count(), 0);

  await page.evaluate(()=>mfOpenWorldStudio('tools'));
  const editor = page.getByRole('dialog', { name: 'PRO Simulation Command Centre' });
  const season = editor.getByRole('button', { name: 'Simulare', exact: true });
  assert.equal(await season.count(), 0);
  await editor.locator('[data-mf-shop]').click();
  await page.locator('.mfstore-dialog [data-mf-edition="pro"]').click();
  await page.locator('.mfstore-dialog [data-mf-store-close]').click();
  assert.equal(await page.evaluate(()=>MFStudio.hasEditor()),false);
  await page.evaluate(()=>mfOpenWorldStudio('tools'));
  await season.click();
  await editor.getByRole('button', { name: 'Simulare standard până la finalul sezonului', exact: true }).click();
  const progress = page.locator('#sim176overlay');
  await progress.getByRole('button', { name: 'Anulează', exact: true }).click();
  await progress.waitFor({ state: 'detached' });
  assert.deepEqual(await page.evaluate(() => [Boolean(seasonWorker176), state.stepN]), [false, measured.step]);
  await page.locator('.tabs [data-tab="liga"]').click();
  await page.locator('#view [data-action="ux173go"][data-target="liga"][data-v="1"]').click();
  await page.getByText(/play-off de 6 echipe pe 10 etape/).waitFor({ state: 'attached' });
  await page.locator('.tabs [data-tab="liga"]').click();
  await page.locator('#view [data-action="ux173go"][data-target="liga"][data-v="2"]').click();
  await page.getByText(/21 de etape în manșă unică/).waitFor({ state: 'attached' });
  assert.deepEqual(errors, []);
});

test('runs continuous PRO simulation, saves a manual stop and resumes to the season end', { timeout: 150_000 }, async t => {
  const { page, errors } = await isolatedPage(t, { width: 390, height: 844 }, { demoActivations: true });
  const dialogs = [];
  page.on('dialog', async dialog => {
    dialogs.push(dialog.message());
    await dialog.dismiss();
  });
  await page.addInitScript(() => {
    let seed = 2917;
    Math.random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  });
  await createCanadianCareer(page);
  await page.evaluate(async () => {
    MFStudio.setDemo('pro');
    setDelegMode241('auto');
    delegation241().modes.talk = 'manual';
    const script = document.getElementById('mf-engine');
    if (!workerSource176) workerSource176 = buildWorker176(await (await fetch(script.src)).text());
    startLive23();
    await window.mfAwaitLocal2915();
    render();
  });
  await openGameMenuUX01(page);
  await page.locator('#view [data-mf-tools-open]').click();

  const tools = page.getByRole('dialog', { name: 'PRO Simulation Command Centre' });
  assert.deepEqual(await tools.locator('[data-mf-long]').evaluateAll(buttons =>
    buttons.map(button => button.dataset.mfLong)), ['1', '5', '10']);
  const turbo = tools.getByRole('checkbox', { name: /Mod Turbo/ });
  assert.equal(await turbo.isChecked(), true);
  const overlay = page.locator('#sim176overlay');
  await tools.getByRole('button', { name: '10 sezoane', exact: true }).click();
  await overlay.getByRole('button', { name: 'Anulează', exact: true }).click();
  assert.equal(await page.evaluate(() => state.live.minute23), 0);

  await page.evaluate(() => mfOpenWorldStudio('tools'));
  await turbo.uncheck();
  assert.equal(await turbo.isChecked(), false);
  await tools.getByRole('button', { name: '1 sezon', exact: true }).click();
  await overlay.waitFor({ state: 'hidden', timeout: 40_000 });
  await page.evaluate(() => window.mfAwaitLocal2915());
  assert.deepEqual(dialogs, []);
  assert.equal(await page.evaluate(() => state.live?.minute23), 45);
  assert.equal(await page.evaluate(() => parseCareer177(cacheSlots.get(slot)).live.minute23), 45);

  await page.evaluate(async () => {
    setDelegMode241('auto');
    state.board.conf = 100;
    const script = document.getElementById('mf-engine');
    if (!workerSource176) workerSource176 = buildWorker176(await (await fetch(script.src)).text());
    mfOpenWorldStudio('tools');
  });
  await tools.locator('[data-mf-command-resume]').click();
  await overlay.waitFor({ state: 'hidden', timeout: 80_000 });
  await page.evaluate(() => window.mfAwaitLocal2915());
  assert.deepEqual(dialogs, []);
  assert.equal(await page.evaluate(() => state.seasonOver), true);
  assert.equal(await page.evaluate(() => state.history.at(0)?.season), 1);
  assert.equal(await page.evaluate(() => state.club.governHistory7.at(-1)?.season), 1);
  assert.equal(await page.evaluate(() => state.internationalRC8.history.at(-1)?.season), 1);
  await page.reload();
  await page.waitForFunction(() => state?.seasonOver);
  assert.equal(await page.evaluate(() => state.club.governHistory7.at(-1)?.season), 1);
  await page.evaluate(() => { route173('liga', 'world'); render(); });
  const rankings = page.locator('.mf-global-rankings');
  await rankings.locator('.mf-rank-disclosure > summary').click();
  await rankings.getByText(/Coeficient RC8.*1/).waitFor();
  await rankings.getByText('Evoluție mondială · ultimele 5 sezoane', { exact: true }).click();
  await rankings.locator('.mf-rank-history').getByText(/^S1 · Putere #/).waitFor();
  assert.equal(await page.evaluate(() => MFStudio.edition()), 'pro');
  assert.deepEqual(errors, []);
});

test('opens precise navigation links on Android-sized and desktop layouts', { timeout: 90_000 }, async t => {
  const { page, errors } = await isolatedPage(t, { width: 360, height: 800 });
  await createCanadianCareer(page);
  const playerName = await page.evaluate(() => {
    const player = state.squad[0];
    inbox('Verificare fișă medicală', 'med', { player: player.id });
    inbox('Verificare academie pentru o salvare veche', 'aca', { tab: 'lot' });
    save();
    render();
    return player.name;
  });
  await page.evaluate(() => window.mfAwaitLocal2915());
  const view = page.locator('#view');
  await page.locator('#budget').click();
  assert.equal(new URL(page.url()).hash, '#mf/club/finante');
  await view.getByRole('heading', { name: 'Bugetul echipei' }).waitFor();
  await page.locator('.st-head-link[data-target="mesaje"]').click();
  await view.getByRole('link', { name: /Corespondență/ }).click();
  const academy = view.getByRole('link', { name: 'Academie', exact: true });
  assert.equal(await academy.getAttribute('href'), '#mf/lot/academie');
  const player = view.getByRole('link', { name: 'Vezi fișa jucătorului' }).first();
  const playerHref = await player.getAttribute('href');
  await player.click();
  await view.getByRole('heading', { name: playerName, exact: true }).waitFor();
  await page.goBack();
  await academy.waitFor();
  await page.goForward();
  await view.getByRole('heading', { name: playerName, exact: true }).waitFor();

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(recoveryUrl(origin + '/' + playerHref));
  await view.getByRole('heading', { name: playerName, exact: true }).waitFor();
  await page.locator('.tabs [data-tab="meci"]').click();
  assert.equal(await page.locator('#playbar').isVisible(), false);
  assert.equal(await view.locator('.st-command [data-action="play"]').isVisible(), true);
  await view.locator('.hq-board').getByRole('link', { name: 'Vezi obiectivul' }).click();
  await view.getByRole('heading', { name: 'Conducerea', exact: true }).waitFor();
  await page.locator('.tabs [data-tab="meci"]').click();
  assert.equal(await view.getByRole('heading', { name: 'Buget disponibil', exact: true }).count(),0);
  assert.equal(await view.locator('[data-target="club"][data-v="finante"]').count(),0);
  await page.locator('#budget').click();
  assert.equal(new URL(page.url()).hash, '#mf/club/finante');
  await openGameMenuUX01(page);
  await page.locator('#im28subnav').getByRole('button', { name: 'Contul meu' }).click();
  await page.getByRole('dialog', { name: /Contul meu/ }).waitFor();
  assert.deepEqual(errors, []);
});

test('keeps facility filters and project rules on the redesigned facilities route', { timeout: 90_000 }, async t => {
  const { page, errors } = await isolatedPage(t, { width: 390, height: 844 });
  await createCanadianCareer(page);
  await page.locator('.tabs [data-tab="club"]').click();
  await page.locator('.st-club-sections').getByRole('link', { name: /Facilități/ }).click();
  assert.equal(new URL(page.url()).hash, '#mf/club/facilitati');
  const stadium = page.locator('.st-stadium');
  await stadium.getByRole('img', { name: /Plan stadion/ }).waitFor();
  const actual = await stadium.locator('button[data-action="project"]').evaluate(button => {
    const spec = facilitySpecs(state.club).find(candidate => candidate.key === button.dataset.v);
    return {
      matchesCost: button.previousElementSibling.textContent === money(spec.cost),
      matchesAvailability: button.disabled === !canProject178(spec),
      explainsUnavailable: !button.disabled || Boolean(button.closest('article').querySelector('.note')?.textContent),
    };
  });
  assert.deepEqual(actual, { matchesCost: true, matchesAvailability: true, explainsUnavailable: true });
  await page.locator('#dept297facility').selectOption('sport');
  assert.equal(await stadium.count(), 0);
  await page.getByRole('heading', { name: 'Pregătire și dezvoltare' }).waitFor();
  await page.locator('#dept297facility').selectOption('stadium');
  await stadium.getByRole('img', { name: /Plan stadion/ }).waitFor();
  await page.getByRole('button', { name: /Activează|Oprește/ }).waitFor();
  assert.deepEqual(errors, []);
});

test('ignores a stale match-start action after returning to the career slots', { timeout: 90_000 }, async t => {
  const { page, errors } = await isolatedPage(t, { width: 390, height: 844 });
  await createCanadianCareer(page);
  await page.locator(':is(#playbar,.st-command) [data-action="play"]').filter({ visible:true }).waitFor();
  await openGameMenuUX01(page);
  await page.getByRole('link', { name: /Salvări și sloturi/ }).click();
  await page.getByRole('button', { name: /Schimbă cariera/ }).click();

  const audit = await page.evaluate(() => {
    const play = document.querySelector('#playbar [data-action="play"]');
    const selectors = [
      '#gameMenuHome button',
      '#view [data-action="gameMenuBack"]',
      '#view [data-action="ux173go"][data-v="afisare"]',
      '#view [data-action="ux173go"][data-v="home"]',
      '#view [data-action="w171open"][data-slot="3"]',
      '#view [data-action="w171back"]',
    ];
    let seed = 2917;
    let stale = 0;
    for (let attempt = 0; attempt < 900; attempt++) {
      const visible = selectors.map(selector => document.querySelector(selector))
        .filter(control => control?.offsetParent && !control.disabled);
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const selected = seed % (visible.length + 1);
      if (selected === visible.length) {
        play.click();
        stale++;
      } else {
        visible[selected].click();
      }
    }
    return { stale, careerClosed: state === null };
  });
  assert.equal(audit.careerClosed, true);
  assert.ok(audit.stale > 100);
  assert.deepEqual(errors, []);

  await page.goto(recoveryUrl(origin));
  const localCareer = page.locator('[data-action="slotplay"][data-slot="2"]');
  const startMatch = page.locator(':is(#playbar,.st-command) [data-action="play"]').filter({ visible:true });
  await localCareer.or(startMatch).filter({ visible: true }).waitFor();
  if (await localCareer.isVisible()) await localCareer.click();
  await startMatch.click();
  await page.waitForFunction(() => slot === 2 && state?.live?.mode23 === true);
  assert.deepEqual(errors, []);
});

test('LW32 advice opens beside the relevant action on mobile and desktop', { timeout: 120_000 }, async t => {
  const { page, errors } = await isolatedPage(t, { width: 390, height: 844 });
  await createCanadianCareer(page);
  await page.evaluate(()=>{
    state.club.academyLvl=1;
    state.youth.push({...state.squad[0],id:'lw32-test-junior',name:'Junior de test',age:17,wage:500});
  });
  for (const viewport of [{ width: 390, height: 844 }, { width: 1366, height: 900 }]) {
    await page.setViewportSize(viewport);
    for (const [tabName, section, action, title] of [
      ['meci', 'home', '[data-action="simone"]', 'Înainte să joci'],
      ['meci', 'tactica', 'label[for="t22formation"]', 'Alegerea tacticii'],
      ['club', 'finante-detaliate', '[data-action="ux173go"][data-v="redresare"]', 'Decizia de finanțare'],
      ['club', 'staff', '[data-action="staff"]', 'Angajare sau promovare'],
      ['club', 'responsabilitati', 'label:has(select[data-d241task="tactic"])', 'Controlul tacticii'],
      ['club', 'facilitati', '.st-facility-actions [data-action="project"]', 'Costul și beneficiul lucrării'],
      ['piata', 'oferte', '[data-action="buy"]', 'Evaluarea ofertei'],
      ['lot', 'academie', '[data-action="promote"]', 'Promovarea juniorului'],
      ['lot', 'antrenament', '[data-action="focus"]', 'Prioritatea la antrenament'],
    ]) {
      await page.evaluate(([t,v])=>{route173(t,v);render();},[tabName,section]);
      if(section==='finante-detaliate')await page.getByRole('button',{name:'Prognoză',exact:true}).click();

      assert.equal(await page.locator('.lw32decision,.lw32offer,.lw32dialog').count(),0);
      const help=page.locator(`#view ${action} + .lw32help`).first();
      await help.waitFor({state:'attached'});
      if(!await help.isVisible())await help.locator('xpath=ancestor::details[1]/summary').click();
      const before=await page.evaluate(()=>[state.stepN,state.club.budget,state.club.formation]);
      await help.click();
      const dialog=page.getByRole('dialog',{name:title,exact:true});
      await dialog.waitFor();
      assert.doesNotMatch(await dialog.innerText(),/NaN|undefined|Infinity/);
      if(section==='oferte')assert.match(await dialog.innerText(),/52 săpt\./);
      if(viewport.width===390)await dialog.getByRole('button',{name:'Închide'}).click();
      else await page.keyboard.press('Escape');
      await dialog.waitFor({state:'detached'});
      assert.equal(await help.evaluate(button=>document.activeElement===button),true);
      assert.deepEqual(await page.evaluate(()=>[state.stepN,state.club.budget,state.club.formation]),before);
    }
    await page.evaluate(()=>{route173('club','finante-detaliate');render();});
    await page.getByRole('button',{name:'Prognoză',exact:true}).click();
    await page.getByRole('button',{name:'Ajutor · Decizia de finanțare'}).click();
    await page.getByRole('dialog',{name:'Decizia de finanțare'}).getByRole('button',{name:'Contracte',exact:true}).click();
    assert.equal(await page.evaluate(()=>tab),'lot');
    assert.equal(await page.evaluate(()=>current173('lot')),'contracte');
  }
  assert.deepEqual(errors,[]);
});

test('shows mobile points, the whole squad and the real European coefficient breakdown', { timeout: 90_000 }, async t => {
  const { page, errors } = await isolatedPage(t, { width: 390, height: 844 });
  await page.goto(recoveryUrl(origin));
  await page.locator('#view').getByRole('button', { name: 'Carieră nouă', exact: true }).first().waitFor();
  const fixture = await page.evaluate(()=>{
    slot=2;
    newGame('FC Coeficient Test',false,'România','accesibil',4);
    state.table[0].p=10;
    state.table[0].pts=16;
    state.coef.hist['România']=[2,3,4.5];
    state.coef.cur['România']={pts:7.5,n:3};
    route173('liga','4');
    render();
    return {squad:state.squad.length,division:myDiv()};
  });
  assert.equal(fixture.division,4);
  const standings=page.locator('.st-league-table');
  for(const width of [320,390,1440]){
    await page.setViewportSize({width,height:844});
    await standings.locator('tr.me .pts').waitFor();
    const headers=await standings.locator('th:visible').allTextContents();
    assert.deepEqual(headers,width<600?['#','Echipa','M','P']:['#','Echipa','M','V','E','Î','GD','P']);
    assert.equal(await standings.locator('tr.me .pts:visible').textContent(),'16');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  }
  await page.setViewportSize({width:390,height:844});
  await page.evaluate(()=>{route173('lot','antrenament');render();});
  const squad=page.locator('.developmentList li');
  assert.equal(await squad.count(),fixture.squad);
  await squad.last().getByRole('link').click();
  await page.getByRole('heading',{name:'Dezvoltare',exact:true}).waitFor();
  await page.evaluate(()=>{route173('liga','eu');render();});
  await page.getByRole('button',{name:'Coef.',exact:true}).click();
  const breakdown=page.locator('.coef-breakdown');
  await breakdown.getByText('7,5 puncte europene ÷ 3 cluburi = 2,5.',{exact:false}).waitFor();
  await breakdown.getByText('2,0 + 3,0 + 4,5 = 9,5',{exact:false}).waitFor();
  await breakdown.getByText('Sezonul în curs intră în total când se termină.',{exact:false}).waitFor();
  assert.deepEqual(errors,[]);
});

test('uses one current budget and keeps its breakdown and forecast in detailed finances', { timeout: 90_000 }, async t => {
  const { page, errors } = await isolatedPage(t, { width: 390, height: 844 });
  await createCanadianCareer(page);
  await page.evaluate(()=>{
    state.club.budget=189000;
    state.finLog=[{season:state.season,label:'Încasare de test',net:20000},{season:state.season,label:'Cheltuială de test',net:-5000}];
    render();
  });
  const view=page.locator('#view');
  const budget=view.locator('.club-budget-amount173');
  for(const width of [390,1440]){
    await page.setViewportSize({width,height:844});
    await page.locator('.tabs [data-tab="club"]').click();
    assert.equal(await budget.textContent(),await page.locator('#budget').textContent());
    assert.match(await budget.textContent(),/189 mii €/);
    assert.equal(await view.getByText('Rămas după rezervă',{exact:true}).count(),0);
    assert.equal(await view.getByRole('heading',{name:'Prognoză pe 12 luni'}).count(),0);
    await page.locator('#budget').click();
    assert.equal(new URL(page.url()).hash,'#mf/club/finante');
    await view.getByRole('heading',{name:'Bugetul echipei'}).waitFor();
    assert.equal(await view.getByRole('button',{name:'Prognoză',exact:true}).count(),0);
    await view.getByRole('link',{name:'Finanțe detaliate',exact:true}).click();
    assert.equal(new URL(page.url()).hash,'#mf/club/finante-detaliate');
    await view.getByRole('button',{name:'Sold',exact:true}).click();
    const breakdown=view.locator('.cash-breakdown173');
    const parts=await breakdown.locator('dd').evaluateAll(nodes=>nodes.map(node=>Number(node.textContent.replace('−','-').replace(/[^0-9+-]/g,''))));
    assert.deepEqual(parts,[174000,20000,-5000,189000]);
    await view.getByRole('button',{name:'Prognoză',exact:true}).click();
    await view.getByRole('heading',{name:'Prognoză pe 12 luni'}).waitFor();
    await view.getByText('Rămas după rezervă',{exact:true}).waitFor();
    await view.getByText('Sold estimat peste 12 luni',{exact:true}).waitFor();
    await view.getByRole('button',{name:'Credite',exact:true}).click();
    await view.getByRole('button',{name:'Împrumut bancar',exact:true}).waitFor();
    await view.getByRole('button',{name:'Registru',exact:true}).click();
    await view.getByText(/Încasare de test/).waitFor();
  }
  assert.deepEqual(errors,[]);
});

test('Club HQ applies and restores mobile shortcuts while keeping the full menu and budget routes', { timeout: 90_000 }, async t => {
  const { page, errors } = await isolatedPage(t, { width: 390, height: 844 });
  await createCanadianCareer(page);
  await page.locator('.hq-grid .hq-match').waitFor();
  assert.doesNotMatch(await page.locator('.hq-club-summary').innerText(), /€|Salarii \/ venituri/);
  assert.equal(await page.locator('.hq-club-summary a[href="#mf/club/finante-detaliate"]').count(),1);
  const dock=page.locator('#dock .tabs');
  const menu=page.getByRole('button',{name:'Meniu complet Club HQ'});
  const dialog=page.getByRole('dialog',{name:'Scurtăturile mele'});
  const edit=async()=>{
    await menu.click();
    await page.getByRole('button',{name:'Personalizează navigarea'}).click();
    await dialog.waitFor();
  };
  await edit();
  await dialog.getByRole('checkbox',{name:'Competiții',exact:true}).uncheck();
  await dialog.getByRole('checkbox',{name:'Tactică',exact:true}).check();
  await dialog.getByRole('button',{name:'Mută Tactică mai sus'}).click();
  await dialog.getByRole('button',{name:'Salvează',exact:true}).click();
  await dialog.waitFor({state:'detached'});
  const tactica=dock.locator('[data-hq-key="meci/tactica"]');
  await tactica.waitFor();
  assert.equal(await dock.locator('[data-hq-key="liga/home"]').isVisible(),false);
  await tactica.click();
  assert.equal(new URL(page.url()).hash,'#mf/meci/tactica');
  await page.evaluate(()=>window.mfAwaitLocal2915());
  await page.reload();
  await tactica.waitFor();
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('mf-hq-navigation-v1')));
  assert.equal(saved[3],'meci/tactica');
  await edit();
  await dialog.getByRole('button',{name:'Standard',exact:true}).click();
  await dialog.getByRole('button',{name:'Salvează',exact:true}).click();
  await dock.locator('[data-hq-key="liga/home"]').waitFor();
  for(const width of [320,390,1440]){
    await page.setViewportSize({width,height:844});
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  }
  assert.deepEqual(errors,[]);
});

test('MF Store demo and Studio preserve the free career, preview and save Sandbox edits', { timeout: 120_000 }, async t => {
  const { page, errors } = await isolatedPage(t, { width: 390, height: 844 }, { demoActivations: true });
  await createCanadianCareer(page);
  const original = await page.evaluate(() => ({ budget: state.club.budget, type: MFStudio.careerType(state), step: state.stepN }));
  await openGameMenuUX01(page);
  await page.locator('#view [data-mf-store-open]').click();
  const store = page.getByRole('dialog', { name: 'MF STORE' });
  await store.waitFor();
  assert.equal(await store.locator('.mfstore-card').count(), 4);
  assert.equal(await page.evaluate(() => MFStudio.hasPro()), false);
  for (const section of ['editor','packs','club','sandbox','editions']) await store.locator(`[data-mf-store-tab="${section}"]`).click();
  await store.locator('[data-mf-edition="pro"]').click();
  assert.equal(await page.evaluate(()=>MFStudio.hasEditor()),false);
  assert.deepEqual(await page.evaluate(() => ({ budget: state.club.budget, type: MFStudio.careerType(state), step: state.stepN })), original);
  await store.locator('[data-mf-store-tab="editor"]').click();
  await store.locator('[data-mf-product="editor"]').click();
  const studio = page.getByRole('dialog', { name: 'World Studio Full Control' });
  await studio.waitFor();
  await studio.getByRole('button', { name: 'Exportă backup' }).click();
  const backup = page.getByRole('dialog', { name: 'Exportă pe alt dispozitiv' });
  await backup.locator('#mfTransferPrepare2912').click();
  const downloadLink = backup.locator('#mfTransferLink2912');
  await downloadLink.waitFor();
  const downloadPromise = page.waitForEvent('download');
  await downloadLink.click();
  const download = await downloadPromise;
  assert.match(download.suggestedFilename(), /\.json\.gz$/);
  assert.equal(await download.failure(), null);
  await backup.locator('#mfTransferClose2912').click();
  await page.locator('#view [data-mf-store-open]').click();
  await store.locator('[data-mf-store-tab="editor"]').click();
  await store.locator('[data-mf-product="editor"]').click();
  await selectStudioTab(studio, 'finance');
  const target = Math.round(original.budget + 100000);
  await studio.locator('#mfstudio-budget').fill(String(target));
  await page.evaluate(() => { window.__studioBefore = JSON.stringify(state); });
  await studio.locator('[data-mf-save]').click();
  await studio.locator('.mfstudio-review-warning').waitFor();
  assert.ok(await page.evaluate(() => JSON.stringify(state) === window.__studioBefore));
  await studio.locator('[data-mf-confirm]').click();
  await studio.getByRole('status').getByText('Salvat local: Finanțele clubului.').waitFor();
  assert.ok(await page.evaluate(v => { const s = parseCareer177(cacheSlots.get(slot)); return s.club.budget === v && s.worldEditor2913.simulation && s.mfStudioHistory.length === 1; }, target));
  await studio.getByText('Carieră Sandbox', { exact: true }).waitFor();
  await selectStudioTab(studio, 'history');
  await studio.locator('.mfstudio-log').getByText('Finanțele clubului', { exact: true }).waitFor();
  await studio.locator('[data-mf-undo]').click();
  await studio.locator('[data-mf-confirm]').click();
  await studio.getByRole('status').getByText('Salvat local: ultima editare a fost anulată.').waitFor();
  assert.deepEqual(await page.evaluate(() => ({ budget: state.club.budget, type: MFStudio.careerType(state), step: state.stepN })), original);
  await selectStudioTab(studio, 'manager');
  await studio.locator('#mfstudio-conf').fill('37');
  await studio.locator('#mfstudio-rep').fill('22');
  await studio.locator('[data-mf-save]').click();
  await studio.locator('[data-mf-confirm]').click();
  await studio.getByRole('status').getByText('Salvat local: Profil manager.').waitFor();
  await studio.locator('[data-mf-close]').click();
  await page.reload();
  await page.locator('#clubName > span:not([aria-hidden])').waitFor();
  assert.deepEqual(await page.evaluate(() => [MFStudio.edition(), MFStudio.careerType(state), state.board.conf, state.managerCareer.rep, state.mfStudioHistory.length]), ['pro','sandbox',37,22,1]);
  assert.deepEqual(errors, []);
});


test('MON-04 individual products save, survive reload and invalidate modified challenges', { timeout: 180_000 }, async t => {
  const { page, errors } = await isolatedPage(t, { width: 390, height: 844 }, { demoActivations: true });
  await createCanadianCareer(page);
  const open = async (category,id) => {
    await page.evaluate(c=>mfOpenStore(c),category);
    await page.locator(`[data-mf-product="${id}"]`).click();
    const studio=page.locator('.mfwe-dialog[open]');await studio.waitFor();
    assert.equal(await studio.locator('[data-mf-tab]').count(),0);
    return studio;
  };
  const apply = async studio=>{
    const before=await page.evaluate(()=>JSON.stringify(state));
    await studio.locator('[data-mf-save]').click();await studio.locator('#mfweReview').waitFor();
    assert.equal(await page.evaluate(()=>JSON.stringify(state)),before);
    await studio.locator('[data-mf-confirm]').click();
    await page.waitForFunction(()=>document.querySelector('[data-mf-status]')?.textContent.startsWith('Salvat local:'));
    await studio.locator('[data-mf-close]').click();await studio.waitFor({state:'detached'});
  };
  for(const [id,value] of [['kits','stripes'],['badges','round'],['themes','ocean'],['stadiums','modern']]){
    const studio=await open('club',id);await studio.locator('#mfstudio-choice').selectOption(value);await apply(studio);
    assert.equal(await page.evaluate(([k,v])=>MFStudio.appearance(state)[k]===v,[id,value]),true);
    assert.equal(await page.evaluate(()=>MFStudio.hasPro()),false);
  }
  assert.notEqual(await page.evaluate(()=>MFStudio.careerType(state)),'sandbox');
  await apply(await open('packs','world'));
  assert.equal(await page.evaluate(()=>state.mfChallenge04.status),'active');
  for (const [id, amount] of [['capital0', 500000], ['capital1', 2000000], ['capital2', 10000000], ['capital3', 50000000]]) {
    const budget = await page.evaluate(() => state.club.budget);
    await apply(await open('sandbox', id));
    assert.equal(await page.evaluate(() => state.club.budget), budget + amount);
    assert.equal(await page.evaluate(() => state.finLog[0].equity), amount);
  }
  assert.equal(await page.evaluate(()=>state.mfChallenge04.status),'invalid');
  assert.equal(await page.evaluate(()=>MFStudio.careerType(state)),'sandbox');
  await page.evaluate(()=>window.mfAwaitLocal2915());await page.reload();
  await page.locator('#clubName > span:not([aria-hidden])').waitFor();
  assert.deepEqual(await page.evaluate(()=>[MFStudio.edition(),MFStudio.appearance(state).kits,state.mfStudioProducts.challenge.id]),['free','stripes','world']);
  await page.evaluate(()=>MFStudio.setDemo('pro'));
  assert.equal(await page.evaluate(()=>MFStudio.hasProduct('kits')),true);
  const player = await page.evaluate(() => {
    const eligible = state.squad.find(p => p.ovr < 99 && !p.loanIn && !state.market.some(entry => entry.id === p.id));
    return { id: eligible.id, ovr: eligible.ovr };
  });
  await page.evaluate(() => {MFStudio.grant('editor');mfOpenWorldStudio('bulk');});
  const bulk = page.getByRole('dialog', { name: 'World Studio Full Control' });
  await bulk.locator('#mfstudio-delta').fill('1');
  await apply(bulk);
  assert.equal(await page.evaluate(id => state.squad.find(p => p.id === id).ovr, player.id), player.ovr + 1);
  await page.evaluate(()=>MFStudio.setDemo('ultimate'));
  assert.equal(await page.evaluate(()=>MFStudio.hasProduct('kits')&&MFStudio.hasProduct('world')),true);
  await page.evaluate(()=>mfOpenWorldStudio('reports'));
  const csvDownload = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exportă CSV' }).click();
  const csv = await csvDownload;
  assert.equal(csv.suggestedFilename(), 'MF-istoric-cariera.csv');
  assert.match(await readFile(await csv.path(), 'utf8'), /^season,division,position,points,wage_ratio,investment/);

  const step = await page.evaluate(() => state.stepN);
  await page.locator('[data-mf-tab="season"]').click();
  await page.locator('#mfstudio-simcount').fill('1');
  const worker = page.waitForEvent('worker');
  await page.getByRole('button', { name: 'Pornește simularea' }).click();
  await worker;
  await page.waitForFunction(before => state.stepN === before + 1 && !seasonWorker176, step);
  await page.evaluate(() => window.mfAwaitLocal2915());
  assert.equal(await page.evaluate(() => parseCareer177(cacheSlots.get(slot)).stepN), step + 1);
  assert.deepEqual(errors,[]);
});


test('MON-03 extra slot survives offline in FREE with tutorial, records and separate backup', { timeout: 120_000 }, async t => {
  const { page, errors, context } = await isolatedPage(t, { width: 390, height: 844 }, { serviceWorkers: 'allow', demoActivations: true });
  await page.goto(recoveryUrl(`${origin}/?error=isolated-test`));
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
  assert.equal(await page.locator('[data-action="w171open"]').count(), 3);
  await page.getByRole('button', { name: 'Magazin MF · demo' }).click();
  const store = page.getByRole('dialog', { name: 'MF STORE' });
  await store.getByRole('button', { name: 'Testează PRO', exact: true }).click();
  await store.getByRole('button', { name: 'Închide magazinul' }).click();
  await page.locator('[data-action="w171open"][data-slot="6"]').waitFor();
  const clubName = await createCanadianCareer(page, { slotNumber: 4, navigate: false });
  await page.getByRole('button', { name: 'Deschide ghidul' }).click();
  await page.getByRole('heading', { name: 'Primii pași', exact: true }).last().waitFor();
  const before = await page.evaluate(() => JSON.stringify(state));
  await page.locator('[data-launch-action="complete:start"]').click();
  await page.getByText('1/6 capitole parcurse').waitFor();
  assert.equal(await page.evaluate(() => JSON.stringify(state)), before);
  await page.goto(recoveryUrl(`${origin}/#mf/club/realizari`));
  await page.getByRole('heading', { name: 'Recordurile managerului' }).waitFor();

  await page.evaluate(() => MFStudio.setDemo('free'));
  await context.setOffline(true);
  await page.reload();
  await page.getByRole('heading', { name: 'Recordurile managerului' }).waitFor();
  const persisted = await page.evaluate(() => ({
    edition: MFStudio.edition(), slot, storage: Boolean(saveDB), club: state.teams[0].name,
  }));
  assert.deepEqual(persisted, { edition: 'free', slot: 4, storage: true, club: await page.evaluate(() => parseCareer177(cacheSlots.get(4)).teams[0].name) });
  assert.equal((await page.locator('#clubName > span:not([aria-hidden])').textContent()).trim(), clubName);
  await page.goto(recoveryUrl(`${origin}/#mf/ghid/diagnostic`));
  await page.getByRole('heading', { name: 'Ajutor și diagnostic' }).waitFor();
  await page.getByRole('button', { name: 'Exportă backup separat', exact: true }).click();
  const backup = page.getByRole('dialog', { name: 'Exportă pe alt dispozitiv' });
  assert.equal(await backup.locator('#mfTransferSlot2912').inputValue(), '4');
  await backup.locator('#mfTransferPrepare2912').click();
  const download = page.waitForEvent('download');
  await backup.locator('#mfTransferLink2912').click();
  assert.match((await download).suggestedFilename(), /\.json\.gz$/);
  assert.deepEqual(errors, []);
});


test('UX-01 compact command centre preserves controls and deduplicates all alerts at mobile and desktop widths', {timeout: 120_000}, async t => {
  const {page,errors}=await isolatedPage(t,{width:390,height:844});
  await createCanadianCareer(page);
  await page.evaluate(()=>{
    state.club.sponsor=sponsorOffers(state.club.fans)[0];
    state.squad.forEach((p,i)=>{p.cy=i<3?1:Math.max(2,p.cy||2);p.inj=0;p.ban=0;});
    state.offers=[{id:'ux01-test',pid:state.squad[0].id,club:teamName(state.teams.find(x=>x.id!==0).id),amount:100000,until:state.stepN+3}];
    state.press=null;state.youth=[];render();window.__ux01Before=JSON.stringify(state);
  });
  const grid=page.locator('.hq-compact-grid');
  assert.equal(await grid.locator(':scope > section').count(),4);
  assert.equal(await page.locator('[data-hq-alert="contracts"]').count(),1);
  assert.equal(await page.locator('[data-hq-alert="offers"]').count(),1);
  await page.getByText('1 ofertă de transfer',{exact:true}).waitFor();
  assert.equal(await page.locator('.st-prep,.advice177,.st-command-menu').count(),0);
  for(const w of [320,390,768,1536]){
    await page.setViewportSize({width:w,height:844});
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    assert.equal(await page.locator('.hq-compact-grid > section').count(),4);
  }
  assert.ok(await page.evaluate(()=>JSON.stringify(state)===window.__ux01Before));
  await page.setViewportSize({width:390,height:844});
  assert.equal(await page.locator('#top .gameMenuTrigger').isVisible(),false);
  await page.locator('.st-command-actions .lw32help').click();
  await page.locator('.lw32dialog[open]').waitFor();
  await page.locator('.lw32dialog button').first().click();
  await page.locator('[data-hq-alert="contracts"] a').click();
  assert.equal(await page.evaluate(()=>tab==='lot'&&current173('lot')==='contracte'),true);
  await page.locator('.tabs [data-tab="meci"]').click();
  await page.locator('.hq-hub .hq-more-routes summary').click();
  await page.locator('.hq-hub a[href="#mf/meci/analiza"]').click();
  assert.equal(await page.evaluate(()=>tab==='meci'&&current173('meci')==='analiza'),true);
  await page.locator('.tabs [data-tab="meci"]').click();
  await openGameMenuUX01(page);
  assert.equal(await page.evaluate(()=>tab==='joc'),true);
  await page.locator('.tabs [data-tab="meci"]').click();
  await page.evaluate(()=>{state.club.budget=-1000;state.club.sponsor=null;state.squad[4].inj=2;state.press={text:'Test',opts:[]};state.youth=[{age:17}];render();});
  const keys=await page.locator('[data-hq-alert]').evaluateAll(nodes=>nodes.map(n=>n.dataset.hqAlert));
  assert.equal(keys.length,new Set(keys).size);
  for(const key of ['budget','sponsor','press','squad','contracts','offers','academy'])assert.ok(keys.includes(key));
  assert.equal(await page.locator('.hq-task-list > li:visible').count(),3);
  await page.locator('.hq-more-alerts summary').click();
  assert.equal(await page.locator('.hq-task-list > li:visible').count(),keys.length);
  assert.deepEqual(errors,[]);
});


test('MON-04 challenge catalogue filters, editor entitlement and persisted certification', { timeout: 120_000 }, async t => {
  const { page, errors } = await isolatedPage(t, { width:390, height:844 }, { demoActivations: true });
  await createCanadianCareer(page);
  await page.evaluate(()=>mfOpenStore('editions'));
  const store=page.getByRole('dialog',{name:'MF STORE'});
  assert.equal(await store.locator('.mfstore-editions .mfstore-card').count(),4);
  await store.locator('[data-mf-edition="pro"]').click();
  assert.deepEqual(await page.evaluate(()=>[MFStudio.hasAdvanced(),MFStudio.hasEditor()]),[true,false]);
  await store.locator('[data-mf-edition="ultimate"]').click();
  assert.deepEqual(await page.evaluate(()=>[MFStudio.hasProduct('treble'),MFStudio.hasEditor()]),[true,false]);
  await store.locator('[data-mf-store-tab="packs"]').click();
  await store.locator('[data-mf-category]').selectOption('youth');
  assert.equal(await store.locator('[data-mf-card="golden"]').count(),1);
  assert.equal(await store.locator('[data-mf-card="road"]').count(),0);
  await store.locator('[data-mf-category]').selectOption('all');
  await store.locator('[data-mf-product="world"]').click();
  let dialog=page.locator('.mfwe-dialog[open]');
  await dialog.locator('[data-mf-save]').click();await dialog.locator('[data-mf-confirm]').click();
  await page.waitForFunction(()=>document.querySelector('[data-mf-status]')?.textContent.startsWith('Salvat local:'));
  await dialog.locator('[data-mf-close]').click();
  await page.goto(recoveryUrl(`${origin}/#mf/club/provocari`));
  await page.locator('.mfchallenge-current').waitFor();
  for(const width of [320,390,768,1536]){await page.setViewportSize({width,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);}
  await page.reload();await page.locator('.mfchallenge-current').waitFor();
  assert.deepEqual(await page.evaluate(()=>[MFStudio.edition(),state.mfChallenge04.id,state.mfChallenge04.status]),['ultimate','world','active']);
  await page.evaluate(()=>mfOpenStore('editor'));
  await store.locator('[data-mf-product="editor"]').click();
  dialog=page.getByRole('dialog',{name:'World Studio Full Control'});
  await selectStudioTab(dialog, 'finance');
  const budget=await page.evaluate(()=>state.club.budget);
  await dialog.locator('#mfstudio-budget').fill(String(budget+100000));await dialog.locator('[data-mf-save]').click();await dialog.locator('[data-mf-confirm]').click();
  await page.waitForFunction(()=>document.querySelector('[data-mf-status]')?.textContent.startsWith('Salvat local:'));
  assert.equal(await page.evaluate(()=>state.mfChallenge04.status),'invalid');
  assert.deepEqual(errors,[]);
});

test('MON-07 Complete saves a Canada expansion and exports one Sandbox profile offline', { timeout: 120_000 }, async t => {
  const { page, context, errors } = await isolatedPage(t, { width: 390, height: 844 }, { serviceWorkers: 'allow', demoActivations: true });
  await createCanadianCareer(page);
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
  await openGameMenuUX01(page);
  await page.locator('#view [data-mf-store-open]').click();
  const store = page.getByRole('dialog', { name: 'MF STORE' });
  await store.locator('[data-mf-edition="complete"]').click();
  const rights = await page.evaluate(() => MFStudio.entitlementSnapshot());
  assert.equal(rights.edition, 'complete');
  assert.equal(rights.editor, true);
  assert.equal(rights.paymentEnabled, false);
  await store.locator('[data-mf-store-tab="editor"]').click();
  await store.locator('[data-mf-product="editor"]').click();
  const studio = page.getByRole('dialog', { name: 'World Studio Full Control' });
  await selectStudioTab(studio, 'worldbuilder');
  const division = await page.evaluate(() => myDiv());
  await studio.locator('#mfstudio-div').selectOption(String(division));
  const before = await page.evaluate(n => ({ count: divIds(n).length, state: JSON.stringify(state) }), division);
  await studio.locator('#mfstudio-add').selectOption('2');
  await studio.locator('#mfstudio-prefix').fill('FC Nord Test');
  await studio.locator('#mfstudio-legs').selectOption('4');
  await studio.locator('#mfstudio-prize').fill('1500000');
  await studio.locator('[data-mf-save]').click();
  await studio.locator('#mfweReview').waitFor();
  assert.equal(await page.evaluate(() => JSON.stringify(state)), before.state);
  await studio.locator('[data-mf-confirm]').click();
  await studio.getByRole('status').getByText(/Salvat local/).waitFor();
  await studio.locator('[data-mf-close]').click();
  await page.evaluate(() => window.mfAwaitLocal2915());
  await context.setOffline(true);
  await page.reload();
  await page.locator('#clubName > span:not([aria-hidden])').waitFor();
  const saved = await page.evaluate(n => {
    validateSave(state);
    const rule = worldRule05(activeCode(), n);
    return {
      edition: MFStudio.edition(),
      count: divIds(n).length,
      legs: rule.legs,
      prize: rule.prize,
      rounds: state.fixtures[n].length,
      sandbox: MFStudio.careerType(state),
    };
  }, division);
  assert.deepEqual(saved, { edition: 'complete', count: before.count + 2, legs: 4, prize: 1500000, rounds: (before.count + 1) * 4, sandbox: 'sandbox' });
  await page.goto(recoveryUrl(`${origin}/#mf/club/profil-global`));
  await page.getByRole('heading', { name: 'Profil global al managerului' }).waitFor();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exportă profilul' }).click();
  const download = await downloadPromise;
  assert.equal(download.suggestedFilename(), 'MF-profil-manager.json');
  const profile = JSON.parse(await readFile(await download.path(), 'utf8'));
  assert.equal(profile.format, 'MF-PROFILE-06');
  assert.equal(profile.careers.length, 1);
  assert.equal(profile.careers[0].sandbox, true);
  assert.deepEqual(errors, []);
});

test('MON-07 RC2 keeps all demo products usable without displaying commercial prices', { timeout: 90_000 }, async t => {
  const { page, errors } = await isolatedPage(t, { width: 390, height: 844 }, { demoActivations: true });
  await createCanadianCareer(page);
  const noPrices = async scope => {
    assert.doesNotMatch(await scope.innerText(), /\b\d[\d.,\s]*\s*(?:lei|ron)\b/i);
    assert.equal(await scope.locator('.mfstore-price').count(), 0);
  };
  await page.evaluate(() => mfOpenStore('editions'));
  const store = page.getByRole('dialog', { name: 'MF STORE' });
  assert.equal(await store.locator('.mfstore-editions .mfstore-card').count(), 4);
  await noPrices(store);
  for (const section of ['editor','packs','club','sandbox','editions']) {
    await store.locator(`[data-mf-store-tab="${section}"]`).click();
    if (section === 'packs') {
      await store.locator('.mfstore-theme-bundles summary').click();
      assert.equal(await store.locator('[data-mf-card^="challenge-"]').count(), 5);
    }
    await noPrices(store);
  }
  await store.locator('[data-mf-edition="pro"]').click();
  assert.equal(await page.evaluate(() => MFStudio.hasAdvanced() && !MFStudio.hasEditor()), true);
  await store.locator('[data-mf-edition="complete"]').click();
  assert.equal(await page.evaluate(() => MFStudio.hasAdvanced() && MFStudio.hasEditor()), true);
  await store.locator('[data-mf-store-tab="editor"]').click();
  await store.locator('[data-mf-product="editor"]').click();
  const editor = page.getByRole('dialog', { name: 'World Studio Full Control' });
  await noPrices(editor);
  await selectStudioTab(editor, 'finance');
  await editor.locator('#mfstudio-budget').waitFor();
  await noPrices(editor);
  await editor.locator('[data-mf-close]').click();
  await page.evaluate(() => MFStudio.setDemo('free'));
  await page.goto(recoveryUrl(`${origin}/#mf/club/provocari`));
  const center = page.locator('#view');
  await center.getByRole('heading', { name: 'Provocări MF' }).waitFor();
  await noPrices(center);
  assert.equal(await center.getByRole('button', { name: 'Vezi în magazin', exact: true }).count(), 20);
  assert.deepEqual(errors, []);
});
