# DESIGN-06 — Visual quality gate
Date: 2026-12-14. Test only; base 2b8cb2cc28e7eb704864a11fe70a1b48c7008520.
## Scope
No new runtime UI, match engine, storage, release identifier or PWA asset change. This is a validation increment, not a cosmetic release. It extends the existing real-browser job instead of adding another workflow.
## Evidence before this commit
- DESIGN-03 and DESIGN-04 Pages deployment and FR01 current-career/PWA regression succeeded.
- Both earlier practical jobs failed the unchanged CX5 filter capsule assertion in 16 profiles. DESIGN-05 contains the CSS correction and improved diagnostics. Its Pages deployment succeeded (49272827360); the full practical and regression jobs (49272829013) were still in progress at inspection. Do not mark the capsule fix PASS until the new run actually passes.
- Local Chromium/Playwright exists, but this execution environment cannot resolve github.com to clone the repository. No local browser execution is claimed.
## New executable browser checks
Existing scripts/check-mfw-short-dialogs.py: two languages, two themes, four preparation viewports per language (including 812x369), computed shirt glyph and OVR bounds for all 11 starters, current/estimated tactic comparison semantics, saved live scoreboard and current side, actual proportional bars and nonempty rendered canvas across three viewports, recorded replay label, and real visible picker selection/reversion of formation and pressing. Assert no write to any career slot until an existing confirmed command. Existing 70/30, XI swap, simulation, actual stats and slot-isolation assertions remain in place. Screenshots are saved to the existing GitHub Actions artifact.
## Acceptance
Require the practical and FR01 jobs to pass. Retain the eight-theme/16-profile CX5 gate, 70/30 measurements, actual UI and release checks. Inspect screenshot artifacts from the same commit, review both mobile landscape and desktop. Browser emulation is not a physical Android or installed-app certification. Production HOLD. Next work is fixes based on actual failures, not expansion of the UI or recreation of the sporting engine.
