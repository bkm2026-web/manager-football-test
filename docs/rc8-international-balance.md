# RC8 — International balance and number formatting

The RC8 package used `MF-3.1-Seven-Worlds-RC7.zip` as its base. The production integration uses RC7 commit `b6e25d0` and preserves ranking search by displayed name and original name, England D6 save compatibility and the bilingual Turbo control.

## Changes
- Player fitness and numeric morale use locale-aware display formatting, with one fractional digit and no trailing zero. Long decimal artifacts in main view text receive a two-digit fallback. Inputs, selects, code and editable fields are excluded. Internal values and saves retain precision. Other independent overlays and existing short-number formatters have not been comprehensively audited.
- Regional and world club tournaments use the common nominal XI formula for all entrants. Simulated European and national cup penalty decisions use the same nominal strength formula; interactive shootouts retain their existing player-specific logic. Existing regular match formulas are unchanged.
- New continental/world bracket and qualification results preserve participant IDs. New global coefficient ledger is written at completed season settlement. Europe: 2 participation points, 2 win, 1 draw, 8 title, 4 runner-up, 1 qualifying win or 0.5 qualifying draw; multiplied by CL 1, EL 0.6, ECL 0.35. Regional/world brackets use unweighted participation and match/final points. Brackets have different lengths and this is not yet a statistically normalized cross-continent coefficient. Existing national qualification coefficients are unchanged.
- Five-season rolling point window; old final-only proxy remains until a new documented season exists. Different scoring scales are not combined. Missing historical results are not reconstructed. Global rankings display the documented new years and five recent annual ranking snapshots for the current club; snapshots are recorded from the new build only. Existing league economy evolution now uses common nominal XI strength. No new standalone reputation or international staff strategy engine.

## Verification reported with the package
- npm run check:static: 297/297 PASS.
- node --test tests/rc8-balance.test.mjs tests/rc4-global-rankings.test.mjs tests/rc7-governance.test.mjs tests/rc6-turbo.test.mjs tests/rc5-staff.test.mjs: 15/15 PASS. Synthetic Romanian career seed 2917, targeted coefficient settlement, ranking, formatting and regressions.
- The package report covers targeted fixtures. Long-run competitive balance, physical Android display and Google Drive authentication remain separate acceptance checks. Annual ranking snapshot overhead remains unmeasured.
