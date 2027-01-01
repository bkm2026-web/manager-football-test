# R16.2 — English Localization Fix

Base: exact R16.1 candidate archive, SHA-256 `79bd8b3fd6b57900b630314075c8715530908e49ce19903e65fedae7e2b17e33`. Local candidate only; no remote commit or deployment.

## Scope
Five user-reported Android screens: command centre, squad, market, competitions and club, with English selected. Translation dictionary and dynamic patterns, source-owned display markers and scoped DOM selectors, EUR formatting for English. Extended coverage of staff, facilities, delegation, achievements, training and help. Existing Romanian source strings, language preference key, saved identifiers and monetary accounting retained. No intentional simulation or economy changes. PWA release ID and asset inventory updated.

## Reproduction
- `npm run check:static`: 299/299 passed (see `r162-qa/static.log`).
- `node --test tests/global-i18n.test.mjs tests/global-currency.test.mjs tests/r16-release.test.mjs tests/club-hq.test.mjs tests/r162-localization.test.mjs`: 41/41 passed on Node 22, including three new tests. The economy regression suite also passed 6/6 in the preceding revision before the last presentation-only markup refinements; it is not counted in the final 41.
- `python scripts/check-i18n-browser.py . /tmp/mf-i18n-audit`: 57 routes rendered, no page errors; 390x844 Chromium viewport, Original, new synthetic Romania lowest-division career, accessible difficulty, seed 2917. Five reported main screens passed positive/negative assertions, and all seven home routes had no residual nodes that the dictionary would translate again in the recorded inventory. Four language changes EN→RO→EN→RO→EN passed; selected fields (season, week, budget, player IDs/names/wages, club name, division) preserved. This is not a full state hash or save migration test. Run with Python Playwright and local Chromium (`MF_CHROMIUM` override).
- The isolated browser fixture loads actual source scripts in memory, blocks all network, simulates local/session storage, excludes stability/Drive/cloud scripts and omits CSP, external styles and service worker only in the fixture. The shipped files retain normal security and PWA configuration. This checks rendering and locale events, not the physical Android layout, real PWA update, browser persistence or Google Drive.

## Remaining work
`r162-qa/remaining-candidates.json` records 161 text-node occurrences that match the existing translation function but still remain in subroutes (diagnostic, not a count of all missing translations). Some are hidden detail content or dynamic labels; unknown Romanian without dictionary entries is not included. Manual, historical messages, uncommon match/market states, dialog flows, full Master UI and dynamic content still require review. The inventory excludes the game menu and does not exercise every possible interaction. No claim of 100% translation. Node 24, historical migrations and full npm test were not run for this release. Android and real Drive still require owner QA. Export important careers before updating; do not clear browser data.

Next: complete remaining localization flows and carry out phone acceptance; resume multiyear economy validation as R16.3, keeping formulas unchanged.
