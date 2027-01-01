# MF 3.1 Seven Worlds RC2 — Smart Interface & Competitive Balance

Base: MF-3.1-Seven-Worlds-RC1.zip, supplied archive; no Git history or production deployment.

## Changes

- League, domestic cup, European cup, club history and permanent competition archive render five records per page before producing HTML. Season and club filters work over all available archived records; season cards have expandable recorded details. Career archive data is neither removed nor rewritten. Older data already absent from saves cannot be reconstructed.
- Name search (case/accent insensitive) for first team, contracts, market, academy, loans and AI club roster. Market, academy, loans and AI roster generate up to seven list entries per page; sortable player tables generate eight. Existing line-up controls, contract operations, transfers, scout actions and approval/confirmation buttons are preserved. Incoming offers are condensed into expandable summaries. Common `.plist` compact treatment applies across routes in the existing Compact display mode. Already compact specialist tables and editor player selectors keep their own controls. No new paid restrictions.
- The coefficient ranking uses the last five stored seasons explicitly and resolves equal totals by newest results first, then stable association code instead of current-career association order. Qualification strength is calculated consistently from current nominal XI for managed and AI clubs, without the previous difference between user fatigue/tactical bonuses and AI nominal strength. Random qualifying form and actual cup match model remain in place. No country boost, fabricated trophy or retroactive change of coefficients. Future qualification draws may differ.
- European history shows documented managed-club appearances and victories, not necessarily every season of a career with missing history or changing club. Archive filters are interface state only.
- Release ID and offline asset inventory refreshed; store, economy policy, editor, save/cloud configuration, legacy entry and themes remain present.

## Verification

Node 22.16.0: 282/282 static checks. 33/33 targeted tests (8 new RC2 and 25 existing UI/command centre/theme/legacy regression tests). Synthetic Romanian career, seed 2917: 2590 clubs, 54 European associations, 36 entries in each of CL/EL/ECL, 108 distinct entrants, no coefficient audit warnings. Tests compare equal nominal squads and coefficient tie-breaking, filter escaping and accents, history pagination and nonmutation, bounded table generation and real initial qualification. One initial test contained a regex escape error in its VM fixture; corrected and rerun. Chromium starts for an in-memory page, but game navigation at local origin is blocked by ERR_BLOCKED_BY_ADMINISTRATOR. No integrated browser/mobile, PWA upgrade, actual long-season benchmark, save migration or long-run trophy probability test completed in this patch. No FC BKM Academy save available for examination.

## Manual retest (backup first, copy of career)

1. Liga > Liga 1 > Istoric, then Cupa nationala and all three European cups: five latest entries, expand a season, go to next page, filter by season and club, clear filters. Compare winner and details against RC1 export.
2. Lot, contracts, academy, loans, AI roster and market: search by name, filter by position, change pages, expand and close details; verify real actions and second-step confirmations. Check starting-XI selection, sale, loan, scouting, buy, contract and approval workflow. Try Compact and Expanded, mobile and desktop. No mandatory decision may disappear.
3. Ligi > Cupe europene > Coef.: verify five-season sum and current numerator/denominator. Simulate a season and verify 36 unique clubs per competition and updated ranking. Record FC BKM Academy appearances, stages and trophies separately from total seasons. Inspect the active economy and save/reload preferences and activation.
4. Re-run benchmark 1/5/10 seasons. RC2 reduces HTML work but does not claim simulation speedup or solve long-run competitive balance.
