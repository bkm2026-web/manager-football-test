import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const pwaAssets = [
  'css/mfw-route-cx.css',
  'js/mfw-rpg.js', 'js/mfw-rpg-ui.js', 'css/mfw-rpg.css',
  'assets/mfw-match-tunnel-3d.webp',
  'css/mfw-desktop-cx.css', 'css/mfw-career-cx.css', 'css/mfw-home-cx.css', 'css/mfw-uds.css', 'css/mfw-cx-live.css', 'js/mfw-cx-live.js',
  'ui-patch/mfw-ui-density-pass3.css', 'ui-patch/mfw-ui-density-pass3.js',
  'js/r25-adaptive-workspace.js', 'css/r25-adaptive-workspace.css',
  'js/r25-ui-workspace.js', 'css/r25-ui-workspace.css', 'js/r25-manage-workspace.js', 'css/r25-manage-workspace.css', 'js/r25-start-workspace.js', 'css/r25-start-workspace.css',
  'js/mf-landscape.js', 'assets/mfw-stadium-signage.svg', 'assets/mfw-tunnel.svg', 'assets/mfw-founding-tunnel.webp', 'assets/mfw-campus-3d.webp', 'css/r23-manager.css', 'js/r23-catalog.js', 'js/r23-match.js', 'js/r24-calendar.js', 'js/r24-club.js', 'js/r24-finance.js', 'js/r24-squad.js', 'js/r24-market.js', 'js/r24-competition.js', 'js/r23-career.js', 'js/vendor/pako-1.0.11.min.js', 'js/r24-save-codec.js', 'js/r23-slots.js', 'js/r25-career-storage.js', 'js/r24-core.js', 'js/r24-local-session.js', 'js/r25-current-google.js', 'js/mfw-campus-impact.js', 'js/mfw-stadium.js', 'js/mfw-community.js', 'js/mfw-projects.js', 'js/mfw-rivalries.js', 'js/mfw-champions.js', 'js/mfw-continental.js', 'js/mfw-world-titles.js', 'js/mfw-coefficients.js', 'js/mfw-cup-income.js', 'js/mfw-academy-selection.js', 'js/mfw-u20-references.js', 'js/r23-manager-ui.js',
  'privacy.html', 'terms.html',
  'index.html', 'start.html', 'js/mf-global-rankings.js', 'css/mf-global-rankings.css', 'js/mf-legacy.js', 'css/mf-legacy.css', 'js/mf-living-club.js', 'css/mf-living-club.css', 'js/mf-match-centre.js', 'css/mf-match-centre.css', 'js/mf-office.js', 'css/mf-office.css', 'css/game.css', 'css/mf-interface.css', 'js/mf-interface.js', 'js/mf-i18n.js', 'js/mf-money.js', 'js/mf-challenges.js', 'js/engine.js', 'js/ui.js',
  'js/world-editor.js', 'js/drive-config.js', 'js/stability.js', 'js/cloud-save.js',
  'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png',
  'apple-touch-icon.png', 'fonts/BigShoulders/BigShoulders.ttf',
  'fonts/Barlow/Barlow-Regular.ttf',
  'fonts/Barlow/Barlow-Medium.ttf',
  'fonts/Barlow/Barlow-SemiBold.ttf',
  'fonts/Barlow/Barlow-Bold.ttf',
  'css/club-hq.css', 'js/club-hq.js', 'css/mf-store.css', 'js/mf-store.js', 'css/launch-hq.css', 'js/launch-hq.js', 'js/mf-profile.js', 'js/mf-community.js',
];
const blockPattern = /\/\/ BEGIN GENERATED PWA RELEASE\n[\s\S]*?\/\/ END GENERATED PWA RELEASE/;

export function readPwaRelease(root) {
  const page = readFileSync(resolve(root, 'index.html'), 'utf8');
  const release = page.match(/name="mf-release"\s+content="([a-z0-9.-]+)"/)?.[1];
  if (!release) throw Error('Missing or invalid mf-release in index.html');
  return release;
}

export function formatPwaWorkerBlock(release, readAsset) {
  const hashes = Object.fromEntries(pwaAssets.map(file => [
    file,
    createHash('sha256').update(readAsset(file)).digest('hex'),
  ]));
  const signature = createHash('sha256').update(JSON.stringify(hashes)).digest('hex');
  return [
    '// BEGIN GENERATED PWA RELEASE',
    `const RELEASE = ${JSON.stringify(release)};`,
    `const SIGNATURE = ${JSON.stringify(signature)};`,
    `const ASSET_HASHES = ${JSON.stringify(hashes, null, 2)};`,
    '// END GENERATED PWA RELEASE',
  ].join('\n');
}

export function buildPwaWorkerBlock(root) {
  return formatPwaWorkerBlock(readPwaRelease(root), file => readFileSync(resolve(root, file)));
}

export function updatePwaWorker(root) {
  const worker = resolve(root, 'sw.js');
  const source = readFileSync(worker, 'utf8');
  if (!blockPattern.test(source)) throw Error('Missing generated release block in sw.js');
  writeFileSync(worker, source.replace(blockPattern, buildPwaWorkerBlock(root)));
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  updatePwaWorker(process.cwd());
}
