# TRX-02 — Transfer stabilization
Date: 2026-12-15. Test only. Base b53c61dc9b2f4cda882c094794111bf830be5a51. Build suffix trx02.

## Diagnosis
CI run #134 (job 151973668303) exposed three failures. Home-to-Market test expected Club offers although current careers deliberately open All offers. The scouting U23 test also filtered out free agents and used the former nine-item global menu. Desktop Market table occupied 60% of the workspace (761.84 x 623 of 1166.4 x 683); the unchanged acceptance threshold is 65%, with at least 70% combined list/profile area.

## Changes
- Current desktop transfer rail capped at 92px and selected profile limited to 152–200px, with 16% preferred track and reduced gap. Player table takes remaining space. Keep existing three 44px primary buttons, context picker, complete player profile and mobile geometry. No engine, save schema, budget or roster rules changed.
- Browser journeys now assert the actual All destination, include U23 free-agent and club offers, visit all ten actual routes using the three primary destinations and existing context picker, and compare the entire owned roster on Sell. Empty Watchlist and Reports return to All offers. Existing read-only save assertions, real scouting actions and geometry thresholds are retained.
- Both entry aliases, manifest and PWA worker updated together; verified prior changed asset digests and signature before recomputing the new ones. No standalone version or extra branch.

## Validation and release gate
Source replacements checked for exact match; PWA digest generation checked against the previous inventory. The full application cannot be run locally in this session because the GitHub host is not reachable from the execution container. The actual browser results must come from the pushed commit's CI; no PASS or production deploy claimed.

## Next
Review exact TRX-02 CI, fix any remaining failing assertions or real geometry, then TRX-03: test actual buy/sell/loan write journeys and financial and roster invariants. Persistent transfer listing remains a distinct not-yet-implemented feature.
