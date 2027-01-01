// Static checks for the permanent-path Manager Fotbal repository.
// Usage: node scripts/check-project.mjs [repository-root]
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { checkCodec } from './engine-codec.mjs';
import { buildPwaWorkerBlock, pwaAssets, readPwaRelease } from './pwa-release.mjs';
const root = path.resolve(process.argv[2] || '.');
let failures = 0, checks = 0;
function check(ok, description) { checks++; console.log(`${ok ? 'PASS' : 'FAIL'} ${description}`); if (!ok) failures++; }
function read(file) { return fs.readFileSync(path.join(root, file), 'utf8'); }
function exists(file) { try { return fs.statSync(path.join(root, file)).isFile(); } catch { return false; } }
function assertFile(file) { check(exists(file), `File: ${file}`); }
function local(ref) { return !/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(ref); }
function target(ref, base = 'index.html') {
  const p = ref.split(/[?#]/)[0];
  if (!p || p === './') return 'index.html';
  const f = path.posix.normalize(path.posix.join(path.posix.dirname(base), p));
  if (f.startsWith('../') || p.startsWith('/')) throw Error(`Unexpected absolute/outside reference: ${ref}`);
  return f;
}
try {
  const required = ['index.html','start.html','index1.0.html','start2917p1.html','sw.js','manifest.webmanifest','css/game.css','js/engine.js','js/ui.js','js/world-editor.js','js/drive-config.js','js/stability.js','js/cloud-save.js','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png'];
  for (const f of required) assertFile(f);
  const pages = ['index.html','start.html'];
  const release = readPwaRelease(root);
  check(Boolean(release), `Release: ${release}`);
  for (const page of pages) {
    const html = read(page);
    check(html.includes(`name="mf-release" content="${release}"`), `${page} release matches`);
    for (const m of html.matchAll(/\b(?:src|href)="([^"]+)"/g)) {
      if (!local(m[1])) continue;
      const f = target(m[1], page);
      assertFile(f);
      if (/\.(?:js|css|webmanifest|png|svg|ico)$/i.test(f)) {
        check(pwaAssets.includes(f), `${page}: ${f} is included in the offline inventory`);
        check(new URL(m[1], 'https://example.invalid/').searchParams.get('v') === release, `${page}: ${f} cache version`);
      }
    }
  }
  const sw = read('sw.js');
  check(pwaAssets.length > 0 && new Set(pwaAssets).size === pwaAssets.length, 'Unique offline assets');
  check(sw.includes(buildPwaWorkerBlock(root)), 'Generated worker release and SHA-256 digests match; run npm run pwa:generate after editing runtime assets');
  for (const f of pwaAssets) assertFile(f);
  check(required.filter(f=>!['index1.0.html','start2917p1.html','sw.js'].includes(f)).every(f=>pwaAssets.includes(f)), 'Required runtime files in offline list');
  check(read('js/stability.js').includes("document.querySelector('meta[name=\"mf-release\"]')?.content"), 'Update UI reads the HTML release');
  const manifest = JSON.parse(read('manifest.webmanifest'));
  check(manifest.scope === './' && manifest.start_url === './', 'Manifest scope and start URL');
  check(manifest.display === 'standalone', 'PWA standalone mode');
  check(Array.isArray(manifest.icons) && manifest.icons.length > 0, 'Manifest icons');
  for (const icon of manifest.icons || []) {
    const file = target(icon.src, 'manifest.webmanifest');
    assertFile(file);
    check(pwaAssets.includes(file) && new URL(icon.src, 'https://example.invalid/').searchParams.get('v') === release, `Manifest icon: ${file} cache version`);
  }
  const alias = read('start2917p1.html');
  check(alias.includes('./index.html'), 'Legacy Preview 1 entry redirects');
  for (const f of ['sw.js', ...fs.readdirSync(path.join(root,'js')).filter(f=>f.endsWith('.js')).map(f=>`js/${f}`)]) {
    const r = spawnSync(process.execPath,['--check',path.join(root,f)],{encoding:'utf8'});
    check(r.status === 0, `JavaScript syntax: ${f}`); if(r.status !== 0) console.error(r.stderr || r.error);
  }
  check(checkCodec(root), 'Generated MF177 codec matches authored source');
  // Baseline preservation, deliberately explicit. Change expected hashes only with owner approval.
  for (const [file, hash] of Object.entries({'index1.0.html':'7e8d418cb7c0428c98e22aeb7aa1085811cb0c7f8e8cf1fb7d8cef7efaa66521','js/drive-config.js':'70c6c806f00fce626162215e3d5f8ed788aac8de5e4b12225574dacf1bb43684'})) {
    check(createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex') === hash, `Protected baseline: ${file}`);
  }
} catch(e) { check(false, e.message); }
console.log(`Static checks: ${checks - failures}/${checks} PASS. Not a browser, storage or cloud test.`);
process.exitCode = failures ? 1 : 0;
