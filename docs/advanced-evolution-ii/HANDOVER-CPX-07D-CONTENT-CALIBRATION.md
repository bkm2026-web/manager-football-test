# CPX-07D — Content calibration
Date: 2026-12-14. Test only. Base beada3a8d1fe8db6581ed5056a6f6ce9d6ce4d23. Build suffix cpx07d.

## Confirmed evidence
CPX-07B exact run 49369403163: both jobs completed SUCCESS, 430/430 current + 19/19 legacy, 16/16 theme/device profiles, 24/24 mobile list-share observations >=70% (minimum 76%), 16/16 desktop combined useful-area observations >=70%. Desktop list alone is still 68-69% in 12 observations. Cross-theme observer recorded 438 observations, no observer errors. Across job logs 60 heuristic findings included 56 dialog header/body comparisons where the observer fell back to the entire dialog, and four clipped-control candidate observations: two opponent analysis (View market), two training (day 7 and player readiness links). Do not claim those candidates are all reproduced product defects. CPX-07C CI is still in progress at inspection.

## Product correction
Update the original CSS, not a new layout subsystem. The optional weekly training editor no longer forces seven full-width rows: use one to three columns depending on the actual available content width, 210px minimum track when possible. Keep all seven real controls and existing handlers, 44px minimum picker height and wrapping. The full player profile facts use one or two columns, based on a 260px minimum track; keep existing label/value semantics, all values and order. The sponsors grid already reflows by available width, so it remains unchanged. No economy, simulation, saves, data, navigation, presets or engine changes.

## Measured isolated Chromium check
Actual local Chromium 5 content widths (not full application or physical-device tests), reduced fixture with original and replacement CSS:
- 320px: training 1 -> 1 columns, 343 -> 367px; profile 1 -> 1, 148 -> 148px.
- 440px: training 1 -> 2, 343 -> 208px; profile unchanged.
- 700px: training 1 -> 3, 343 -> 155px; profile 1 -> 2, 100 -> 82px.
- 1100px and 1600px: training 343 -> 155px; profile 100 -> 50px.
All five passed intended column counts, no horizontal overflow in fixture and >=44px picker height. Heights vary in the real game with content. Single-column training adds spacing between rows on narrow panels.

## Audit correction
Use the actual direct profile layout as the observer's body. Native compact dialogs without a separate body still get surface/clipping checks, but no invalid comparison of the whole dialog against its header. Fix CPX-07C's desktop profile width check using the actual direct profile layout (compactDialog moves the content inside it). Keep the 95% assertion. Record/check the seven real training fields' grid geometry in existing sports scenario. Existing acceptance gates are not weakened. Updated JS parses; parent/updated PWA signatures and entry alias verified. Full game CI pending.

## Next
Review exact CPX-07C/07D results, verify opponent View market and the remaining training readiness links using actual scroll owners and clicks. Prioritize a confirmed clipping defect rather than treating every diagnostic candidate as a failure. Physical Android acceptance still pending. Test only; production HOLD.
