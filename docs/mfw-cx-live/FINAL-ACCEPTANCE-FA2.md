# FA2 — isolated section accessibility candidate (2026-12-12)
Production HOLD. No promotion or deployment. Test remains 3786990485dad095a5a1e379dee6ce1657613abf; validated FA1 runtime c22e0d93cb6df6c762ab8002096311b057814d18. FA2 derives from QA harness c99920955a9e9bd5e20344b6470d895902c2d944, with original FA1 runtime hashes verified before modification.

## Evidence and minimum correction
- [G03 full touch](https://github.com/bkm2026-web/manager-football-test/actions/runs/49016361986/job/150767333319), artifact 16634839642: 192 configurations, 1024/1024 actual taps; 1024 targets under44; 16 initial Market center obstructions at 800x360 text150, all recovered by actual swipe; no clipping or document overflow signals.
- [G03 shortcuts](https://github.com/bkm2026-web/manager-football-test/actions/runs/49016361986/job/150767333507), artifact 16634742596: 96 cases, 64 input PASS, 896/896 actual Club/Finance choices, no measured modal choice under44, 64 Campus tabs. 32 Market QA selector failures because root group is a div, not nav. Actual root action MFW Campus absent from Sections shortcut in all 32 Club observations. Direct Campus worked.
- CSS restores 44px minimum section rail target in the exact compact override, preserving existing labels, scroll, shortcut and original controls; adds 52px scroll-padding to compact shortcut rails to reserve the sticky header during native scroll alignment. No guarantee that the old overlap disappears until test. No global density redesign or waiver of other compact match/list controls.
- Existing quickMenu includes direct launcher buttons nested in either root page-nav or market-nav, not arbitrary descendants; Campus uses same original button and dialog, no added gameplay.
- FA2 QA root selector identifies both existing nav classes, verifies actual Market selections and Campus through actual shortcut, after-close focus, exact unchanged slots. No force clicks or relaxed target gate.

## Exact release
Release: 3.1-seven-worlds-rc8-master-integration-r11-3-r25.10.36-cx5-hotfix6-fa2
Inventory signature: 33670062eca396a4e02f1977d644fe6f0a845347cbea4ccdb106636f49afe929
78 assets; five changed asset hashes, 73 inherited. sw.js generated block only. Exact old SHA-256 verified for all five changed source assets; old signature matched before regeneration. Independent official generator/diff in CI is mandatory.

## Acceptance
Core full regression, storage-model, native .35 update, landscape/focus/navigation/census, all G03 matrix and shortcut tests, exact FA1→FA2→coherently versioned FA1 rollback, served allowlist staging. CI checks the actual pushed SHA. All are NOT_RUN until evidence. Physical Android, historical .34 chain, semantic completion and owner GO still required. FA1 evidence is not automatically transferred to FA2. No merge to Test.
