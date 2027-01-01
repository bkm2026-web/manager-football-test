# RC4 final release audit

Decision: NO-GO for production under existing release gates. Base: supplied RC3 ZIP, no Git history. Node 22.16.0 (target 24).

| Gate | Result | Evidence |
|---|---|---|
| Static integrity and PWA inventory | PASS | 207/207, static.log |
| Selected global, engine, lineup, catalog, feedback and offline unit tests | PASS | 73/73, unit.tap |
| Static localization heuristic | PASS (limited) | 628 marked nodes, 0 candidates; i18n.log |
| England season, accessible, seed 2917 | PASS | 50 matches; 0 errors/warnings; engine.json |
| Expanded catalog counts and unique names | PASS | 79 associations, 174 leagues, 2590 names |
| Geographic sourcing of display names | PASS | 2590/2590 covered |
| No shared-locality expansion placeholders | FAIL | 228 expansion entries reuse localities |
| Zero uncertain rural classifications | FAIL | 152 pending |
| Historical migration | BLOCKED | Original Git history absent |
| Full unit suite, Node 24, real browser/PWA | NOT RUN | Selected suite only; playwright-core not installed |
| Phone install, live Drive | NOT RUN | Physical device and owner-controlled account needed |
| Dynamic English, real club name collisions, commercial clearance | OPEN | Manual review required |
| Actual promotion/relegation across season rollover | OPEN | Prior synthetic exchange tests do not establish end-to-end coverage |
| Deployment | NOT RUN | Owner approval required |

Commands run: npm run pwa:generate; npm run check:static; node scripts/audit-i18n.mjs; node --test --test-concurrency=2 tests/global-*.test.mjs tests/engine.test.mjs tests/lineup.test.mjs tests/catalog.test.mjs tests/feedback.test.cjs; node scripts/check-engine.mjs --countries ENG --seasons 1 --seed 2917 --strict-catalog --report docs/rc4/engine.json. Strict audit returned failures above; sporting season passed. No source mechanics changed. Follow manual acceptance and rollback instructions in ../rc1/release-gates.md and ../development.md. Do not clear existing browser data.
