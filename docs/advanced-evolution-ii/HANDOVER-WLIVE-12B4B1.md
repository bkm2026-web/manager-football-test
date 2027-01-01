# WLIVE-12B.4B1 — resumable continental AI rounds

Base: 7fd2d13dbd5549421495a39931f19703a43543cb. Test branch only. This is the first executable persistence slice of 12B.4B, not activation of the interleaved career policy.

## Implementation
- Extracted the existing AI continental match batch into begin, settle one round, and final record. The original career settlement calls the same functions, and still uses the original dates.
- Candidate checkpoint API retains entrants, seed/RNG, squad and cup statistics, bracket results, local availability/deferred suspensions, and explicit settled-day watermark. It uses the actual cupSetup, match engine, cupResult, and cupRound, with an explicit scheduled day. No additional engine.
- Candidate interleaved calendar uses the WLIVE-12B.1 windows. Before a due day no results are created. At a due day only unplayed rounds are settled. Repeated calls on the same day emit nothing. Final winner only after the actual final round.
- Candidate checkpoint is JSON-serializable; checks bracket order, qualification, date cursor, roster counters and score totals. Inputs and main career are not mutated. Reject managed brackets from the AI API.
- Updated PWA release inventory, keeping existing save formats and ordinary career progression.

## Verification
- Eight actual inaugural continental brackets in an AND career; 39 chronological rounds, 313 real engine fixtures. Batch and pause/serialize/resume at each round produce identical final records. No future results or duplicate receipts. Reject altered dates and invalid cursor; packed main career unchanged.
- Complete existing season 1 to season 2 journey, exact old vs new packed state after 43 commands with seed 42. Existing national-interleave2 save format and old continental archive behavior preserved. Two focused executable tests retained; old asset hashes and release signature verified before regeneration. New integrated CI pending.

## Boundaries / next
Candidate checkpoint is not yet a career save field or UI action. No change to live calendar ordering. Cross-competition fatigue/availability and domestic transfer roster reconciliation remain unintegrated. The managed bracket needs a distinct suspension/rehydration path and archive validation before wiring the candidate into persistent career transactions; follow with due AI dispatch and chronological UI integration. No production deployment.
