// Minimal startup checks for the current Basic application. No historical suites.
// Usage: node scripts/check-basic-project.mjs [repository-root]
import { readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { formatPwaWorkerBlock, pwaAssets } from './pwa-release.mjs';

const root = path.resolve(process.argv[2] || '.');
const files = new Map();
function read(file) {
  if (!files.has(file)) files.set(file, readFileSync(path.join(root, file)));
  return files.get(file);
}
const text = file => read(file).toString('utf8');
function requireThat(condition, message) { if (!condition) throw new Error(message); }
function local(ref) { return !/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(ref); }
function target(ref, base = 'index.html') {
  const p = ref.split(/[?#]/)[0];
  if (!p || p === './') return 'index.html';
  const f = path.posix.normalize(path.posix.join(path.posix.dirname(base), p));
  requireThat(!f.startsWith('../') && !p.startsWith('/'), `Reference outside application: ${ref}`);
  return f;
}
function attribute(tag, name) {
  return tag.match(new RegExp(`\\s${name}\\s*=\\s*(["'])(.*?)\\1`, 'i'))?.[2];
}
let groups = 0, failures = 0;
function check(label, run) {
  groups++;
  try { const detail = run(); console.log(`PASS ${label}${detail ? ` (${detail})` : ''}`); }
  catch (error) { failures++; console.error(`FAIL ${label}: ${error.message}`); }
}

// Read the current HTML once; the active alias must be identical, not scanned twice.
let html, release;
const refs = new Map();
const dependentAssets = new Set();
const scripts = [];
const inline = [];
check('Current startup entry', () => {
  html = text('index.html');
  requireThat(text('start.html') === html, 'start.html differs from current index.html');
  requireThat(/<meta\s+name="mf-store-mode"\s+content="catalog"\s*\/?>/i.test(html), 'AX16: shipped entry must keep historical Store in catalog-only mode');
  release = html.match(/name="mf-release"\s+content="([a-z0-9.-]+)"/)?.[1];
  requireThat(release, 'Missing or invalid mf-release');
  for (const match of html.matchAll(/<script\b[^>]*>[\s\S]*?<\/script\s*>|<link\b[^>]*>|<a\b[^>]*>|<img\b[^>]*>/gi)) {
    const tag = match[0].match(/^<[^>]*>/)[0];
    const ref = attribute(tag, 'src') ?? attribute(tag, 'href');
    if (ref && local(ref)) {
      const f = target(ref);
      if (!refs.has(f)) refs.set(f, new Set());
      refs.get(f).add(ref);
      if (/^<script\b/i.test(tag)) scripts.push(f);
    } else if (/^<script\b/i.test(tag) && !ref) {
      const type = attribute(tag, 'type');
      if (!type || /^(?:text|application)\/javascript$/i.test(type)) inline.push(match[0].slice(tag.length).replace(/<\/script\s*>$/i, ''));
    }
  }
  const core = ['js/r23-catalog.js','js/r23-match.js','js/r24-calendar.js','js/r24-club.js','js/r24-finance.js','js/r24-squad.js','js/r24-market.js','js/r24-competition.js','js/r23-career.js','js/r24-save-codec.js','js/r23-slots.js','js/r24-core.js','js/r24-local-session.js','js/r23-manager-ui.js'];
  let previous = -1;
  for (const f of core) {
    const i = scripts.indexOf(f);
    requireThat(i > previous, `Missing or misordered Basic startup script: ${f}`);
    previous = i;
  }
  for (const f of ['js/engine.js','js/ui.js','js/mf-interface.js','js/mf-i18n.js','js/mf-money.js']) requireThat(scripts.includes(f), `Missing shared startup script: ${f}`);
  for (const f of ['css/r23-manager.css','css/mf-interface.css','manifest.webmanifest']) requireThat(refs.has(f), `Missing startup resource: ${f}`);
  return `${new Set(scripts).size} loaded scripts; current alias checked once`;
});
check('Local runtime resources', () => {
  requireThat(html && release, 'Startup HTML unavailable');
  // Deduplicate file reads and URL checks. Inspect only current referenced resources.
  const versioned = (file, ref) => {
    if (/\.(?:js|css|webmanifest|png|svg|ico)$/i.test(file)) requireThat(new URL(ref, 'https://example.invalid/').searchParams.get('v') === release, `Stale version URL: ${ref}`);
  };
  for (const [file, urls] of refs) {
    read(file);
    for (const url of urls) versioned(file, url);
  }
  for (const file of refs.keys()) if (file.endsWith('.css')) {
    for (const m of text(file).matchAll(/url\(\s*['"]?([^)'"\s]+)['"]?\s*\)/gi)) if (local(m[1])) {
      const asset = target(m[1], file); read(asset); dependentAssets.add(asset);
    }
  }
  const manifest = JSON.parse(text('manifest.webmanifest'));
  requireThat(Array.isArray(manifest.icons) && manifest.icons.length, 'Manifest has no icons');
  for (const icon of manifest.icons) {
    const file = target(icon.src, 'manifest.webmanifest');
    read(file); versioned(file, icon.src); dependentAssets.add(file);
  }
  if (manifest.start_url && local(manifest.start_url)) read(target(manifest.start_url, 'manifest.webmanifest'));
  return `${files.size} unique local files read so far`;
});
check('JavaScript syntax', () => {
  requireThat(scripts.length, 'Startup scripts unavailable');
  const loaded = [...new Set([...scripts, 'sw.js'])];
  // Current entry uses classic scripts; compile without executing any runtime code.
  function compile(source, file) {
    try { new vm.Script(source, {filename: file}); }
    catch (error) { throw new Error(`${file}: ${error.message}`); }
  }
  for (const file of loaded) compile(text(file), file);
  for (const [i, source] of inline.entries()) compile(source, `index.html:inline-${i+1}`);
  return `${loaded.length} files + ${inline.length} inline scripts, no execution`;
});
check('Current cache inventory', () => {
  requireThat(release, 'Startup release unavailable');
  const inventory = new Set(pwaAssets);
  requireThat(inventory.size === pwaAssets.length && inventory.size, 'Invalid asset inventory');
  for (const file of refs.keys()) if (/\.(?:js|css|webmanifest|png|svg|ico)$/i.test(file)) requireThat(inventory.has(file), `Missing current asset in cache: ${file}`);
  for (const file of dependentAssets) requireThat(inventory.has(file), `Missing referenced asset in cache: ${file}`);
  // One generated-block comparison covers all inventory files and content hashes.
  // Missing files also fail when the block is constructed. No separate PWA suite.
  requireThat(text('sw.js').includes(formatPwaWorkerBlock(release, read)), 'Cache inventory stale; run npm run pwa:generate after runtime changes');
  return `${inventory.size} asset digests in one comparison`;
});
console.log(`Static essentials: ${groups - failures}/${groups} control groups PASS; ${files.size} unique files read. No historical or live-browser tests.`);
process.exitCode = failures ? 1 : 0;
