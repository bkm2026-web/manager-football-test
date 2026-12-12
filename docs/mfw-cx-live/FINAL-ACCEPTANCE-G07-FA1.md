# G07 — isolated FA1 staging acceptance
Date: 2026-12-12. Candidate: `c22e0d93cb6df6c762ab8002096311b057814d18`. Original Test/HF6: `3786990485dad095a5a1e379dee6ce1657613abf`.
FA1 acceptance run: https://github.com/bkm2026-web/manager-football-test/actions/runs/49010743672 — pending at this checkpoint, no FA1 verdict.
Branch qa-final-staging-fa1 is QA-only, from exact FA1. Neither Test nor main nor QA candidate branch moves. No deployment.
 
## Scope
- Build HF6 and FA1 into new external directories with existing staging builder. Compare exact allowlist (82 files, 78 worker inventory entries), original source bytes, SHA-256, versioned startup links, manifest and worker logic. No docs/tests/fixtures/CNAME/.git in runtime stage.
- Serve both through a disposable HTTP loopback server under a project-like path prefix. Verify all allowlisted files, versioned worker assets, root entry and rejected QA paths; restore original server bytes to rehearse switching content. This is a local QA server, not actual hosting, HTTPS or browser-cache rollback.
- Separate direct native HF6 -> FA1 update on Chromium with disposable profile, original assertions, exact releases. The earlier G04 job checks .35 -> FA1. Both required before any proposed rollout.
- Evidence: runner artifacts (staging directories plus report and native JSON/log), separate from runtime folder. No production origin or GitHub Pages settings changes.
 
## OPEN and owner action
Real HTTPS origin, actual deployed bytes, Android installed PWA A01-A12, enlarged text, tactile acceptance, full .33/.34/.35 chain and rollback under owner-approved procedure remain unverified. Archive .34 exact still missing. Do not copy QA report files to hosting, do not erase site data, do not deploy without explicit approval.
A server-content switch is not proof of client rollback. Prefer a new verified release reverting a proven patch, regenerate inventory, test update/rollback on a disposable profile and portable backup before any authorized deployment.
Test DEPLOYED, Advanced OPEN, Production HOLD.

## Confirmed FA1 results, 2026-12-12
- [G07 staging job 150750540746](https://github.com/bkm2026-web/manager-football-test/actions/runs/49011164816/job/150750540746): SUCCESS, 6 logged checks. Both stages exactly 82 files, 78 worker inventory assets, 63 versioned links; HF6 5199131 bytes, FA1 5200153 bytes. 483 served hash checks, 24 rejected QA/non-runtime paths; 3 server phases (HF6/FA1/HF6). Only index.html, start.html, manifest.webmanifest, js/mf-landscape.js, sw.js differ. Worker logic unchanged. Artifact 16632740344.
- [FA1 census 150750300997](https://github.com/bkm2026-web/manager-football-test/actions/runs/49010743672/job/150750300997): PASS_STRUCTURAL, 16 samples, 52 targets, 118 opened dialogs, 240 profile tabs, 16 transitions, zero errors/broken/review findings; semantic manual gate remains OPEN. Artifact 16632203379.
- [FA1 storage model 150750300915](https://github.com/bkm2026-web/manager-football-test/actions/runs/49010743672/job/150750300915): 18/18 RO/EN PASS, synthetic model not native. Artifact 16632541433.
- FA1 native .35→FA1 job 150750300877 SUCCESS on inspection. Core and UI still running on run 49010743672; direct HF6→FA1 native job 150750541026 still running when inspected. Do not mark uncompleted jobs PASS.

## Fresh-release rollback rehearsal
New independent job reuses the native harness from exact FA1. After real HF6→FA1 update and an offline sporting command, it retains the same profile/IDB/service worker, exports each of three active careers via UI, applies a temporary rollback build of HF6 with a distinct version and regenerated inventory, checks exact active/previous records, offline reload and browser process restart, and compares all three post-rollback export hashes. The original prior-copy download/recovery assertions run afterwards.
Temporary rollback source is copied from the verified HF6 stage, plus build scripts outside runtime output; changed staged bytes limited to index/start/manifest/worker, generator invoked and stage checked. No temporary release files committed or deployed; only synthetic test exports in artifacts. A successful storage/cache rollback does not waive HF6's known focus defect or certify rollback on Android.
This job is integrated, not yet executed at checkpoint.

## FA1 final automated checkpoint — 2026-12-12
Exact candidate remains c22e0d93cb6df6c762ab8002096311b057814d18. Test remains 3786990485dad095a5a1e379dee6ce1657613abf.
- [G01 150750300576](https://github.com/bkm2026-web/manager-football-test/actions/runs/49010743672/job/150750300576) SUCCESS. Static 4/4 (78 hashes); Node 297/297; storage gate 3/3; mature S10/S25/S50; 22 worker VM checks (11 PASS3 and 11 HF6); official pwa:generate and git diff exit 0.
- [G02/G03/G09 150750300848](https://github.com/bkm2026-web/manager-football-test/actions/runs/49010743672/job/150750300848): navigation exit 0, UI exit 0, menus exit 1. Rotation 64/64 PASS (strict original element identity); UI matrix 768/768 measured PASS; navigation 4 cases × 17 phase checks PASS, legacy adoption at career open matched expected prepareCurrent; current fixture unchanged. All slots checked; synthetic browser scope. Artifact 16633325023 downloaded and pass3.json/matrix.json/navigation.json independently read.
- G03 menu failure is specifically 96/144 section-menu cases: all 16 RO/EN x 8 theme combinations for Club/Finance/Market at both 732x292 and 800x360. 544 individual undersized target observations: 192 Club, 64 Finance, 288 Market (two viewports combined). Minimum 32px; 48/48 cases at 1366x768 have no target violations; no compact dialog target violation recorded. No page errors, all rotations PASS. Original 44px minimum not waived.
- [G04 .35→FA1 150750300877](https://github.com/bkm2026-web/manager-football-test/actions/runs/49010743672/job/150750300877) and [HF6→FA1 150750541026](https://github.com/bkm2026-web/manager-football-test/actions/runs/49011164816/job/150750541026) 10/10 native each. Real IndexedDB/SW, offline command/restart, previous-copy download and recovery. No complete historical chain or physical-device claim.
- New G03 harness measures each safely selectable rail tab, actual touch taps (not DOM .click), center hit testing, size/spacing, accessible names, clipping signals and a QA-only 150% computed-text stress; all themes, two small landscape viewports, RO/EN. No runtime change; original under44 remains FAIL, physical and contrast acceptance OPEN. Geometry/clip signals need visual/manual review. No OS-level enlarged-text claim.
- Rollback workflow 49011620973 was still in progress at preparation. Retain immutable FA1. No deployment, no change to Test or runtime. Production HOLD.
