# FLOW-02 / FLOW-02B — a single understandable career progression

Base e416fa8b4b9530302e16cd5f2e27b3da9159465e. Test branch only. Previous WLIVE-12B.4C CI run 49596628576 completed successfully, including both current-career and browser jobs. This change introduces no new save format, simulation engine, or calendar migration.

## Player-facing behavior
- Continue on a ready managed match opens a compact, localized three-choice modal: Play match (existing Match Preparation and 2D controls), simulate one sporting round, or simulate 3/5/10 rounds with the existing automatic assistant. The existing Home Next Match tile still opens Match Preparation directly.
- A live match resumes normally; no fast-forward can silently finish it. A rest round retains its direct skip action. Normal report acknowledgement remains a direct Continue.
- AI-only international follow-on events have two choices, one round or multiple, without an invented playable match. The end-of-season view shows the actual next event and date. A new season starts only through the explicit Start season action.
- Compact season summary presents rank, points and next division, with wins/draws/losses and top scorer. The previous optional legacy cup choices remain available where legally permitted.
- Batch count measures sporting actions (league matches, rest rounds, managed cup matches, AI follow-on windows), not report acknowledgements. Existing cup-open and elimination behavior remains intact.
- Every action uses the ordinary durable slot transaction and revision check. The panel remains locked during the batch, cloud/other local writes are guarded, external storage status includes the whole batch, and a quota/conflict failure retains confirmed progress. No extra 2D engine, pitch, layout or touchline redesign.

## Verification performed before push
- Exact candidate repository modules: tests/basic-current-flow02.test.mjs executed successfully in isolated JS with the real career and slot modules. Three focused tests, eight speed/policy combinations (1/3/5/10 x normal/experimental), exact packed-state parity with individual commands, one final UI render, injected quota and actual competing slot write for both policies, live-match stop.
- Experimental S1 traversed league/national cup, then four real AI final windows in one multi-round run. The batch stopped at 4/10, the saved state was still S1, one Start season button remained, and the explicit action entered S2.
- Candidate JS syntax checked. Prior asset hashes and PWA inventory signature checked; new release suffix flow02b regenerated.
- Extended the existing scripts/check-aeii-growth-ui.py browser regression: actual tap/click at 800x360 and 1366x768, modal geometry and visible choices, cancel/read-only and manual prep, actual 3/10-round durable simulation with exact packed parity, AI-only 2-choice modal, explicit rollover, screenshots. These browser checks are wired into the already existing CI job, not a new workflow. They have not yet executed in this environment.

## Limits / next
Full CI of this release, browser results/screenshots and installed Android/desktop PWA physical acceptance remain unverified. Default calendar policy is unchanged; WLIVE-12B.4C remains opt-in via nationalBlockVersion:5. The late continental window placement and AI fatigue isolation remain known limitations of that policy. No production deployment. Next: review CI/device results, correct any visual or interaction regression, then enable the validated calendar for fresh Test careers and plan safe migration at season boundaries.
