# FR04E — Performance and PWA audit
Date 2026-12-13. Exact runtime c98cc4021da550bcfedd51bffd60ae8ceaf3a2c1. Test only. Production HOLD. Includes deferred FR04D handover.

## Current CI and deployment verified
[FR04C advanced CI #49135657273](https://github.com/bkm2026-web/manager-football-test/actions/runs/49135657273) SUCCESS, both jobs. [Pages #49135655563](https://github.com/bkm2026-web/manager-football-test/actions/runs/49135655563) SUCCESS. FR04A #49134393282 and FR04B #49135235180 CI also SUCCESS. Exact [regression job #151149235050](https://github.com/bkm2026-web/manager-football-test/actions/runs/49135657273/job/151149235050) logs: 361/361 current-career tests, 19/19 retained legacy club tests; official regeneration and staging gate PASS, 79 hashed PWA assets, 83 staging files, 5,588,082 bytes. Staging size is uncompressed file bytes, not measured network usage or cache quota.
[Practical UI job #151149235332](https://github.com/bkm2026-web/manager-football-test/actions/runs/49135657273/job/151149235332) logs confirm FR02A, FR02D, FR03A/B/C, Campus2, dialogs, growth, scouting, medical, stadium, three sporting/commercial/campus tiers, landscape and cross-theme CX5 all passed.

## Measured long-career evidence (exact current CI, retained fixtures)
| Completed seasons | Standard bytes | Compact/cloud bytes | Multipart bytes | Decode ms | Legacy median ms | Cloud audit ms |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 10 | 2039344 | 534132 | 534596 | 156.8 | 0.06 | 1008 |
| 25 | 4758869 | 1266856 | 1267321 | 187.8 | 0.09 | 1591 |
| 50 | 9281699 | 2480980 | 2481445 | 208.5 | 0.22 | 2988 |

Exact JSON rows retrieved from AX15 and FR02D log steps; portable roundtrip and unchanged bytes passed. These are historical .33 career fixtures decoded by current source, not a new long career or hardware benchmark. Legacy median is isolated timeline/read-model calculation, not full screen rendering. Cloud audit duration includes local mock and codec work; not Google network latency. All three are below the 4 MiB multipart/16 MiB decoded cloud limits; not unlimited support or quota guarantee.

## Actual browser evidence
FR03C current CI: retained 25-season fixture prepared to current rules, 812x369 RO mobile landscape and 1366x768 EN desktop, 4x synthetic Chromium CPU throttle, two open/close cycles and five screens per cycle (home/squad/market/finance/club). Both profiles PASS; 20 screen visits, 4 open/close cycles, 80-event resize storms bounded to 1–3 measurements per profile, no redundant rail/layout mutations or whole-panel brand scans, new brand marks enhanced, career panel empty on close, confirmed IndexedDB bytes unchanged. Heap measured after GC in both sessions; exact timings/heap available in performance/report.json inside [advanced-growth artifact](https://github.com/bkm2026-web/manager-football-test/actions/runs/49135657273/artifacts/16685019833). Artifact contents not inspected in this turn, so no claimed numeric UI latency, leak-free heap, speedup, battery or FPS.

FR03B current CI: actual loopback Chromium service worker/cache/IndexedDB, three careers retained on offline reload and open/close; intentionally incomplete successor rejected; previous version usable offline; activation blocked while career open; coherent successor explicitly activated from help and all three records survived offline restart. Source review confirms sequential hash-verified installation/repair, previous-release fallback, existing worker/saves/writer guards. Do not remove integrity checks or cache previous-release recovery for speculative speed gains.

## Change and reason
Existing scripts/check-fr03-performance-browser.py already records each profile's startup/open/navigation timings, viewport, DOM count, heap after close, and storm counters in its report artifact. CI logs previously exposed PASS only, preventing review of actual figures without artifact extraction. Now emit a single structured FR04E_PROFILE JSON line per completed profile (same case object, no additional browser work or timing threshold). Existing artifact and assertions preserved. Exact changed script not run in this turn; prior CI evidence is for base. No new test suite, no runtime/PWA inventory change, no game engine changes. No proven performance defect in current tested scenarios requiring speculative optimization. Largest retained files include legacy engine.js (1,059,399 bytes), campus WebP (637,022 bytes), manager UI (533,775 bytes) and translations (330,659 bytes); consider lazy-loading or image compression only after measuring and verifying dependencies/recovery requirements. No removal in this patch.

## Outstanding
Actual deployed HTTPS Android/PWA install/reload, storage persistence under OS pressure, real Google authorization and cross-device transfer remain mandatory manual acceptance; no native APK here. Test results are not physical battery/FPS/latency certification. No before/after timing comparison in same environment. If measurements show regression, target that path; no redundant broad test matrices.

NEXT FR04F: security, save integrity, writer conflicts, recovery and release-boundary audit, using current test evidence; FR04G consolidated owner GO/HOLD checklist. Production unchanged.
