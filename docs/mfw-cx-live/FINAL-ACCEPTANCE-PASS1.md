# Final Production Acceptance — PASS 1 (QA branch)
Date: 2026-12-12. Candidate: `3786990485dad095a5a1e379dee6ce1657613abf`.
Release: `3.1-seven-worlds-rc8-master-integration-r11-3-r25.10.36-cx5-hotfix6`. Test and main unchanged. Advanced OPEN / Production HOLD.

## Evidence at the start of harness adaptation
- Baseline CI: [49007620073](https://github.com/bkm2026-web/manager-football-test/actions/runs/49007620073).
- Chromium model [job 150738827218](https://github.com/bkm2026-web/manager-football-test/actions/runs/49007620073/job/150738827218) completed successfully, 18 documented checks (RO/EN, three mature saves, recovery and 8 themes). Runner Node 22.23.5, Chromium 160. Model, not native Android. Artifact 16630817333.
- Core job [150738827561](https://github.com/bkm2026-web/manager-football-test/actions/runs/49007620073/job/150738827561) still in progress at the recorded snapshot; consult its final logs.
- Direct .35 baseline verified at `f24f93ccbbdbcfde71e82afca5c65f0d9c70c778`, worker release `3.1-seven-worlds-rc8-master-integration-r11-3-r25.10.35`.

## Changes and remaining gates
G02: explicit --landscape-only mode; portrait gate, focus restoration, RO/EN, Escape, route and save preservation. Legacy portrait mode retained for historical reproduction.
G03: preserve 44px historical thresholds; record compact-size failures instead of stopping the menu matrix immediately. Physical acceptance, text scaling and contrast remain open.
G04: native harness takes explicit full baseline and candidate releases, checked by exact equality in stage and browser. Direct .35 -> HOTFIX 6 update only; missing exact .34 chain, device A01-A12 still open.
G05-G09: open; review actual CI evidence before any runtime correction. No gameplay, storage, release inventory or staging publication changes.

Separate QA scripts at workflow SHA test the exact original candidate and retain artifacts. Candidate remains pinned to HOTFIX 6; review and retarget both the candidate SHA and expected native release before a new candidate. No merge or deploy authorized. Never clear site data; use disposable profiles and independent JSON backups.

## Evidence checkpoint — 2026-12-12
- [G01 49007620073](https://github.com/bkm2026-web/manager-football-test/actions/runs/49007620073) completed SUCCESS: static 4/4 (78 hashes), Node 297/297, Storage Gate 3/3, Storage Model 18/18, mature S10/S25/S50, worker VM 11/11. All 4 core exit codes zero; candidate SHA above confirmed. Median compact decode S10 112.39 ms, S25 205.20 ms, S50 377.76 ms (runner CPU only).
- [G04 native 150740427764](https://github.com/bkm2026-web/manager-football-test/actions/runs/49008111094/job/150740427764): 10/10 PASS exact .35 to HOTFIX6, native IDB and SW, temporary loopback profile, active/prior bytes, 2nd tab, S50 read-only, offline command/restart/export/recovery. Full A01-A12 still OPEN.
- [G02-G03 150740427601](https://github.com/bkm2026-web/manager-football-test/actions/runs/49008111094/job/150740427601): both suites exit 1, focus restoration assertion fails; full matrices incomplete. Do not mark focus PASS or assume root cause. Next harness keeps the strict original identity criterion, records focusin/out, resize, media, gate events and final same-route control; records failure and continues after the gate has closed. Geometry thresholds remain unchanged.
- Parallel branch [advanced-evolution-ii](https://github.com/bkm2026-web/manager-football-test/tree/advanced-evolution-ii) is nine commits ahead of Test at e139315ebd61dbf8ce5006f213219f6b82f970d7, no runtime changes relative to Test in compare. [AEII native 150726189019](https://github.com/bkm2026-web/manager-football-test/actions/runs/49003686921/job/150726189019) confirms direct .33 -> HF6 10/10 as well as .35 -> HF6 10/10; .34 still unavailable. Earlier structural census 52 targets/118 dialogs, no broken targets; expanded census [150730096818](https://github.com/bkm2026-web/manager-football-test/actions/runs/49004912363/job/150730096818) FAIL with 68 profile-dialog content findings, not yet proven runtime defects. Reuse evidence rather than merge unrelated AEII calendar experiments.
- G09: source `open()` explicitly calls `ensureAdvanced()` before entering career; the legacy browser fixture uses `MFR23Career.create` instead of `createCurrent`. This is a plausible explanation for the historic byte mismatch, not a confirmed diagnosis. New diagnostic checks expected exact prepareCurrent adoption at open, unchanged other slots, manage/navigation/close/reopen, both fixture kinds and RO/EN. No sporting commands or destructive actions. Await actual CI; no runtime correction yet.
- Test remains pinned; all modifications in QA only. No publishing or production merge. G01 PASS in executed scope; G02 FAIL; G03 OPEN; G04 partial native PASS; G05-G09 remain OPEN/PARTIAL. Advanced OPEN / Production HOLD.
