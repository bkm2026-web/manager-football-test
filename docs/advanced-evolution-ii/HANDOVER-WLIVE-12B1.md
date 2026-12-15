# WLIVE-12B.1 — interleaved sporting calendar foundation

Base: FLOW-01 5e78d92b00baaa8466351c5496c857fea623255c. Test only. WLIVE-12A full GitHub CI passed; FLOW-01 CI was running when inspected.

## Delivered
A pure version-2 scheduling contract in the existing calendar module. interleavedSeasonPlan(year, leagueRounds, worldEdition) reserves shared windows for 74 league rounds, 3 national cup rounds, up to 7 continental rounds, European Super Cup, annual Intercontinental and the 7-round Club World edition. The future caller supplies the existing world-edition policy. Smaller leagues use a subset of shared slots. Dates are absolute sporting days within 365-day seasons, with at least three days between a managed club's possible match windows. S1 opens day 1; later seasons reserve day 1 for the domestic Super Cup and start leagues on day 6. League closing day is 309. Current catalog/founded variants require at most 70 rounds; capacity 74 is deliberate headroom. Continental windows are shared by competitions but a managed club may not occupy two of them.

nextInterleavedRound(plan,cursors) merges unprocessed rounds from explicitly admitted competitions without mutating inputs. Rejects duplicates, collisions, invalid progress and non-edition rounds. Bye rounds still require settlement. Caller owns eligibility, draws, match transactions and unresolved event dependencies. No persisted cursor yet.

## Verification
Three actual candidate test bodies executed in an isolated JS runtime with actual catalog and calendar modules: 174 catalog divisions + 79 founded variants across four seasons (1,012 plans), maximum 96-event traversal, invalid-state rejection and unchanged legacy calendar functions. JS syntax and PWA inventory signatures verified. Full Node/browser CI pending. These are plans, not 1,012 simulated seasons.

## Boundaries
NOT active in live careers. Existing cup snapshots assume the league is complete; validators, registration, transfers, player development, finance and core fixture events depend on that state/clock. Activating dates alone would create backwards or inconsistent transactions. Existing careers, save schema, FLOW-01 and Match design unchanged. No production promotion.

## Next: WLIVE-12B.2
Implement the first actual scheduler slice: versioned safe-season activation; suspend/resume a national cup between league rounds using one authoritative managed event, synchronize roster/energy and eligibility at event boundaries, adapt validation/storage/event receipts before exposing dates. Preserve historical policy for earlier seasons. Then use the same contract for continental events and global windows. No interleaved-play claim before end-to-end progression passes. Keep navigation to one next action.
