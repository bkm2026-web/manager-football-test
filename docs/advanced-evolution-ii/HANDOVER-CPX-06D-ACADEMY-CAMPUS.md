# CPX-06D — Academy promotion and direct Campus navigation
Date: 2026-12-14. Test only. Base bee7278a62c767beded4e029d7cbd8b434280308. Build suffix cpx06d.

## Observed exact previous run
CPX-06C run 49331122915: 426/426 current and 19/19 legacy tests PASS, full inventory and PWA gate PASS. Recruitment is now reachable on both Classic profiles; cross-theme suite reached the recommended facility link and failed because its open child dialog was hidden. Landscape suite still failed at History after real academy promotion. Other 14/16 profiles passed. Recorded mobile list area 21/21 >=70%, minimum 76%; desktop list plus profile 14/14 >=70%, range 88.2-91.8%. Desktop list alone 68-70%; do not present incomplete matrix as all-profile acceptance.

## Corrections
- After academy promotion the receipt previously followed the first visible-rect heading, including the 1px visually clipped academy title in the auto-width header. Keep the receipt inside the selected content page, preferably the existing roster scroll region. No extra navigation item or overlay, no new action or game-state mutation. Existing dialog receipt path unchanged.
- Direct Campus facility routes now open the real parent first and invoke the existing visible building launcher to establish the normal origin and child dialogue; check the opened child has client rects and close an invisible child instead of blocking the parent. Existing Campus fallback preserved. This is a targeted candidate based on logs, not a confirmed physical-device fix.
- Existing browser promotion scenario now requires attached receipt outside header and center hit-test before real History tap. Existing cross-theme checks retained. Added two executable isolated tests for receipt placement and Campus route order/hidden cleanup.

## Validation
Executed the new tests against actual extracted production helpers PASS; UI and worker JS syntax PASS. Parent changed-asset hashes and worker signature verified; regenerated 79 asset inventory with version, alias and signature. New full CI and browser validation pending, no physical Android or live Google acceptance. Production HOLD.

## Next
Check exact cpx06d CI. Reproduce remaining actual UI failures if any. Preserve Rule of 3, 70/30 and single game engine. Do not start new features until the acceptance gate clears.
