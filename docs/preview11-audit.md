# Preview 11 integration audit
Base: supplied MF-3.1-Seven-Worlds-Preview10.zip (no Git SHA available).

Changes: four English translations in js/mf-i18n.js; release identifiers in index.html, start.html and manifest; regenerated sw.js. All other original archive files unchanged before documentation updates.

## Executed
- npm run check:static: 282/282 PASS after regeneration.
- node --test tests/mf-interface.test.mjs tests/mf-office.test.mjs tests/mf-match-centre.test.mjs tests/mf-living-club.test.mjs tests/mf-legacy.test.mjs tests/mf-command-centre.test.mjs tests/mf31-*.test.mjs tests/mon07-license.test.mjs tests/global-i18n.test.mjs tests/global-offline.test.mjs: 46 PASS, 0 FAIL.
- node scripts/audit-i18n.mjs: 634 marked static nodes, 4 candidates before / 0 after. Heuristic excludes dynamic strings, split markup and Romanian without diacritics.

## Remaining gates
- Browser/device layout, accessibility, actual PWA upgrade and real storage: BLOCKED/NOT RUN (playwright-core not installed).
- Commercial checkout, signed entitlement integration and account restoration: NOT IMPLEMENTED. Demo store is not proof of purchase.
- Full season simulation and 10/50/100/500-season economic audit: NOT RUN in this patch.
- Memory/performance benchmarks, full navigation and duplicate functionality review, complete dynamic translation audit, complete historical save migration and real Drive: NOT RUN.
- No deployment. Node 22.16.0 rather than project-recommended Node 24.
