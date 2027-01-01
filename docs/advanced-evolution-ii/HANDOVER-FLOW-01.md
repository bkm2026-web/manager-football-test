# FLOW-01 — one clear next career action

Base: WLIVE-12A c122de02c1bb72f15d8b44b1124738ec31467c41. Test only. Owner requested clearer season transitions and skipping rest rounds; prioritized this targeted UX change ahead of WLIVE-12B.

## Delivered
- Existing shared header is contextual, not a second navigation step: next match/resume opens Match; next round, rest, cup entry/closure and new season perform the explicit labeled command directly.
- Rest rounds use the same validated bye and next transactions in one click. No actual managed fixture is simulated or skipped by this action. If the second transaction fails the confirmed rest report remains recoverable. Other teams, training and financial effects are processed by existing commands.
- League and cup review screens share a single primary next action. Mandatory cups cannot be bypassed using a misleading season button. Legacy optional cup routes are retained, clearly labeled as optional. New-season action identifies the target season number. Existing match modes, tactical choices, layout and save format are unchanged.
- RO/EN labels are derived from current state. The header uses its existing dimensions, theme and styling. Home's match tile remains a read-only navigation route with its original navigation wording.

## Verification
JavaScript syntax and PWA original/new asset signatures verified. Executed 11 extracted actual resolver state branches, three required/optional rollover assertions, and the actual extracted advanceCareer controller with three mocked storage outcomes (success, first transaction failure, second transaction failure). Reused existing cumulative WLIVE-09A engine regression to assert rest commands, mandatory cup action selection and S1-to-S2 rollover without introducing a second full-career test. Full engine CI and physical Android/Desktop UAT for FLOW-01 are pending.

## Boundaries / next
Only UI orchestration; this does not change match scheduling or implement full interleaved cup dates. WLIVE-12B remains next after validation. No new branches or engine modes. No production promotion.
