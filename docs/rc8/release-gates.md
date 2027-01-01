# RC8 release readiness — 2026-12-06

Decision: NO-GO for production. Base RC7 ZIP SHA-256: 6f35924e5e7a29f620e52e7d75bb3d3e7b6478d983796e2e45ece82ae5879e83. No Git history. Node 22.16.0 (target 24). No gameplay or save schema changes.

| Gate | RC8 result |
| --- | --- |
| Static integrity and PWA inventory | PASS 207/207 |
| Localization, offline, pyramid and community targeted tests | PASS 23/23 |
| Static localization heuristic | PASS limited: 628 marked nodes, 0 candidates |
| Browser smoke test | BLOCKED: Chromium via Python Playwright, local HTTP server with external requests blocked, navigation rejected ERR_BLOCKED_BY_ADMINISTRATOR |
| Geography | FAIL: 228 reused locality entries and 152 uncertain classifications; no new source data |
| Historic saves | OPEN: RC7 two synthetic migrations only; full Git history absent |
| Full unit suite, engine seasons, actual promotion | NOT RUN on RC8 |
| Android/iOS PWA, real Drive, dynamic English, commercial clearance | OPEN |
| Deployment | NOT RUN; owner approval required |

## Manual acceptance matrix

Use a separate browser profile and synthetic careers. Export existing saves before any update; never clear production storage. Record device, OS, browser, release, actual outcome and evidence for each case. Mark PASS only after observing the expected result.

| Case | Expected outcome | Status |
| --- | --- | --- |
| Fresh Android and iOS PWA installation | Correct icon, launch and standalone layout | NOT RUN |
| RO and EN onboarding, England D6 and Romania D4 | Country selection, career creation and labels work | NOT RUN |
| Mid-career language and currency switches | Progress and EUR accounting unchanged | NOT RUN |
| Save, close, restart | Same club, roster, balance and next fixture | NOT RUN |
| Airplane mode after installation | App opens and career can advance and save | NOT RUN |
| Update from previous production build | Confirmed local save survives and new version loads | NOT RUN |
| Interrupted update | Previous complete version remains available | NOT RUN |
| Import real historical backup into free test slot | Career loads without loss, original backup retained | NOT RUN |
| Drive divergent copies on two owner-controlled devices | Neither copy silently overwritten | NOT RUN |
| Full season rollover with actual promotion/relegation | Correct division, schedule and club counts | NOT RUN |
| EN live match, press, transfers, messages, studio and store | No untranslated user-facing messages | NOT RUN |

Follow docs/development.md for full CI and rollback. Geographic completion requires licensed source data and independent classification checks. Do not waive gates merely to increment version numbers.
