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
