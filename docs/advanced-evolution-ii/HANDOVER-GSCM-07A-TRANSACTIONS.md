# GSCM-07A — Integrated transaction and CX audit
Date 2026-12-14. Test only. Base 9362f3ba2100543c9ab99ee522eebcb19e3d6edd.

## Fixes
- Club commercial view provides policy-correct stadium expansion bonus/service gains; UI consumes those exact projections rather than calling legacy helpers without career context.
- Sponsor terms in Romanian and English no longer promise the legacy fixed EUR 1 per four spectators. Existing maximum bonus remains based on the actual policy and current offer.
- Desktop Market section shortcut fallback radius changed from 6px to 12px; filter capsules retain their existing override, 44px hit target unchanged. Browser confirmation pending; no claim of measured 70/30 compliance.
- No new economic formulas, save format, migration, menu, balance restriction or sporting engine. PWA 79-asset inventory refreshed; signature 3feb1f695595c823cce96b172a8c201ac8f8092d94635c04a21c33ff2c6289db.

## Actual runtime evidence
[Detailed results](gscm-07a-transactions.json). 34 completed scenarios, 211 accepted commands, 76 simulated league rounds across AND/ROU/CAN (seed 42), including a complete Andorran season/cups/rollover with outbound player return and original contract wage. All new legal commands checked for exact save roundtrip, unchanged input, reconciled ledger, unique journal IDs, nonnegative cash for user and AI; explicit invalid/duplicate/stale commands rejected without mutation. Purchase, free signing, inbound/outbound loans, sale, renewal, youth promotion, scouting completion, medical and coach specialist hire, attendance sponsor + services actual home/away receipts; AI counterpart cash reconciled for market transactions. No synthetic cash or state modifications. Added reusable actual-runtime audit script and CI tests. These are bounded scenarios, not exhaustive permutations or long-run certification.

## Earlier CI
GSCM-06B 397 current regression + 19 additional tests PASS (run 49284561624 functional job). GSCM-06C holdout five first-season paired jobs PASS (run 49285486262). Six 10-season calibration jobs were still running when audit began. Prior CX5 failed Market shortcut radius on eight desktop themes. New full CI, browser, physical Android/Drive and long-run acceptance still required. Production HOLD. Next GSCM-07B: inspect exact current CI results, compare season-by-season economics/sporting progression, review measured 70/30 and any remaining blockers; do not generate more parallel engines or silently migrate saves.
