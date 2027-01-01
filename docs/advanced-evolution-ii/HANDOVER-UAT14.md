# UAT14 — Integrated Acceptance / release gate

Date: 2026-12-13. Audited runtime: 8b7e566aa2cd53b6963d0424ba4d013090b7470d (UAT13), branch Test, repository bkm2026-web/manager-football-test. **Production HOLD.** UAT14 changes a browser assertion and handover only; runtime, worker, engine, save schema and production unchanged. No new branch or feature.

## Verified evidence
- UAT12 CI run [72](https://github.com/bkm2026-web/manager-football-test/actions/runs/49148948271) completed SUCCESS in both jobs. Current-career regression 367/367, retained legacy club regressions 19/19. Exact replay of historical global cup, late sponsor signing, automatic Basic and renewal at rollover all PASS. Official worker regeneration matched; 79 cached resources. Long-career read-only performance, portable and Drive size audits, local staging allowlist generation all PASS.
- UAT12 browser job passed: mocked Google OAuth and Drive actual UI, independent browser-profile transfer, installation/persistent storage, actual loopback service-worker offline and update gate, long-career mobile/desktop browser performance, campus, short dialogs, new/progressed career, scouting, medical, stadium services, campus/sporting/commercial Rule of 3, landscape match and academy, bounded cross-theme smoke. Not real account consent, hardware or live HTTPS certification.
- UAT13 CI [73](https://github.com/bkm2026-web/manager-football-test/actions/runs/49149283707): regression job SUCCESS, 368/368 current-career + 19/19 retained legacy tests (387 total, zero failures). Dashboard priority and sponsor rollover tests PASS. Browser job still running at review. Do not treat UAT12 browser evidence as final-head CI.
- Additional direct UAT13 probe on exact repository modules: created ROU seed 42, exercised fresh, live, full report and next round. Extracted actual dashboard renderer and briefing used real model/engine; presentation helpers stubbed. All eight phase/language combinations passed three-section count, max-three priorities, rank, phase, after-due cash and shortfall against model, byte-identical packed state after reads. Fresh/live rank null; report/next rank 6. Cash after due 25593/25853/26353/26353 EUR respectively. Basic sponsor auto-signed at kickoff, not on initial page visit. Not browser geometry.
- Corrected UAT13 browser assertion to accept empty rank attribute only when authoritative rank is null; all other numerical comparisons retained. Fresh career rank null was reproduced on actual engine, and renderer shows unranked rather than fake position. New regression run needed. No runtime change or PWA rehash required.
- Current PWA signature 57a6aa514b9ea0272ee6e58d72683b6bad843dccb43be4d075d6034c31f7054c (79 resources). Production observed unchanged during previous UAT14 review at da8f736fca4125d401db1f95a6c726768f345ab2, Prod/R22; no production writes. Exact public served bytes not verified.

## Consolidated gate (reference HANDOVER-FR04G U01–U09)
| Area | State |
| --- | --- |
| Exact final candidate automated CI | OPEN: final UAT14 run needed |
| Current/legacy engine and sponsor regressions | PASS at UAT13; final CI required |
| Google entry and backup/restore | Mock PASS; real Google account/consent/origins/Drive OPEN |
| Independent profile transfer and save integrity | Browser PASS at UAT12; actual desktop–Android roundtrip OPEN |
| PWA offline/update/persistent storage | Loopback/browser PASS; actual Test HTTPS install/restart OPEN |
| Mobile and desktop UX | Bounded browser PASS at UAT12; exact UAT14 and owner hardware acceptance OPEN |
| R22 -> current transition | BLOCKER: no proven automatic conversion. Decide explicit legacy retention/export/recovery vs verified conversion; rehearse exact release with disposable R22 saves and clear returning-user instructions |
| Production package/rollback | OPEN: freeze approved exact candidate; regenerate staging allowlist, preserve CNAME, back up Prod and rehearse rollback without deleting browser data |
| Owner approval/privacy | OPEN: explicit approval only, actual Google settings and current Drive deletion limitation review |

## Next (no speculative milestone)
1. Confirm both jobs on UAT14 exact HEAD and correct only actual failures.
2. Resolve R22 continuity before production. Existing recovery mode is historical, not a second selectable current engine. Do not promise conversion or silently discard R22 careers.
3. Owner device UAT on Test: install and launch, optional real Google sign-in, create/advance disposable career, backup on desktop then restore on Android and return a newer revision; verify untouched slots and logout/denial. Check landscape, scrolling, dashboard, player comparison, sponsor, finance and calendar. Never clear site data.
4. Production remains HOLD until exact final CI, real device/Google/legacy transition and owner authorization. Follow HANDOVER-FR04G package and rollback protocol. No changes to DNS, production, payments or OAuth configuration.
