# DESIGN-04 — Live match broadcast and command polish
Date: 2026-12-14. Test only; base 47b9c8c35b5c82e35de7e9ae95ff282ca52a0441. Production unchanged.

## User experience
- Saved checkpoint scoreboard and replay footer are explicitly distinct. A 2px progress strip uses the actual saved minute; half-time and full-time have distinct text colors. The manager's team is emphasized whether home or away. The five-column board, focus mode, current replay labels, speed/watch controls, pitch and layout remain intact.
- Existing three saved-stat snapshots (shots, on target, estimated possession) get a proportional comparison line in their existing footprint. No new statistic or invented neutral value: 0–0 is displayed without a colored bar; possession at kickoff and missing/non-finite/negative metrics display a dash. Home/away order remains fixed and the manager's actual side uses the accent. Advanced match details retain actual data and existing journal and interval navigation.
- Softer secondary controls, energy/substitution facts, analysis surfaces, minute chips, goal-row emphasis and readable team affiliation in the timeline. No touch target height reductions, no layout/scroll restructuring, no change to dispatch, engine, draft, assistant, simulation, storage or account.

## Verification
Two executable extracted production-function regressions passed for saved/replay separation, home/away identity, kickoff/half/full-time, existing control selectors, escaped names, proportional shares, zero/missing data and immutable input. Full JavaScript parsed. All five affected original asset digests and previous 79-resource signature verified; regenerated release design4, HTML alias, icon URL versions and service-worker signature. DESIGN-03 Pages deployment succeeded; its broader CI was running at inspection. No browser/physical mobile screenshot verification or full DESIGN-04 CI result at commit time. Validate 812x369, 667x375 and desktop, both languages, league/cup, home and away, focus, replay vs saved clock, actual statistics and all existing command paths. Do not equate deployment with visual acceptance.

## Next
DESIGN-05: consolidate the visual hierarchy of match preparation and tactical intervention, including formation/plan controls and comparison with opponent. Reuse existing rule-of-three and 70/30 workspace; avoid broad redesign before actual screenshots. Production HOLD.
