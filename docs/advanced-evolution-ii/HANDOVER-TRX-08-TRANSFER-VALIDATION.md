# TRX-08 — Transfer validation and date coverage
Date: 2026-12-15. Test only. Base e6e497e3f639df8e894cf71ed20e373bb9591a1c.

## Confirmed on the exact TRX-07 commit
GitHub Actions run 49478307250:
- Job 152315486758 (FR01 full current-career regression and PWA inventory): success; 443/443 current-career tests, 19/19 retained legacy tests, 4/4 static control groups, 79/79 cached asset digests and official regeneration.
- Job 152315486493: the focused "Scouting row heights and actual Market actions" step completed successfully. It includes the actual all-ten-route transfer journeys, actual recruitment goal, sort/quick purchase/sale, date cell alignment, no-save-write and rail geometry checks. Earlier practical steps through new/progressed career were green; overall job still running when inspected. No physical-device claim.
- The previous TRX-06 practical run 49476682246 failed Sell list area: 0.515 on 732x292 (required >=0.65). TRX-07 passes the same geometry gate, but the exact new measured percentage is not available until logs/artifacts finish. No weakening of list-area thresholds.

## TRX-08 changes
No runtime, engine, schema, release or PWA asset change. Add four permanent source-extracted date/default-order tests (all four executed locally in the isolated JS harness, passing); strengthen the existing browser journey to compare each visible Date against the persisted engine record and check expandable history without saving; verify no rail overflow or redundant status banner on every actual transfer route. These additions need a fresh CI run. No production promotion.

## Next
Review final TRX-07 and new TRX-08 CI, actual geometry results and Android/desktop user acceptance. Preserve 70/30 principle; no physical device or live deployment asserted.
