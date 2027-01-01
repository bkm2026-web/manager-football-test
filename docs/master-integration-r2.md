# Master Engine v21.0 — Integration continuation R2

The package was prepared against RC8 `9e7d89a`. The production integration uses commit `715793b` to preserve the custom GitHub Pages domain. The full seven-engine acceptance remains open.

## Active changes (Master profile only)

- Paid discretionary acquisitions/projects: retain existing RC8 eligibility rules and add a six-month reserve for recurring costs and additional committed weekly wages. AI operating costs are forecast using the existing RC8 schedule, venue costs, interest and service rates. Existing obligations are not suppressed; RC8 emergency/mandatory contract mechanisms remain. This is a conservative forecast, not an actual future cash statement.
- `settleAI`: the annual operating cash movement is computed in integer euro cents, with domestic receipts, parachute receipts, payroll, operations and tax recorded as five nonnegative legs. Negative closing balances are not erased; the existing RC8 debt conversion and recovery operate afterward. European receipts have already been credited upstream and are not credited again. A repeated settlement in the same season is guarded. Debt service, owner distributions, transfers not already covered by the paired ledger and investments retain RC8 mechanisms. This is not a full double-entry balance sheet or rollback of the complete year-end procedure.
- The funded domestic amount is attributed to TV, commercial/brand, gate, and prize categories by largest remainder in cents, proportional to the nominal components used by RC8. This does not change the aggregate cash amount or grant any new prize. RC8 AI credits the domestic amount as a capped aggregate, so this is an accounting allocation policy, not observation of individual sponsor/broadcast contracts. Managed-club receipts use actual credited amounts from the RC8 finance log. Partial periods (including mid-season opt-in after receipts or mode switching) are excluded.
- FEI uses the approved CNT weights: `100 * (0.40*TV/meanTV + 0.35*commercial/meanCommercial + 0.25*gate/meanGate)`; all amounts are summed across clubs in each complete observed association. Normalization uses the complete cohort only. No extra economic multiplier is applied; existing RC8 league/economic evolution remains authoritative. Missing observations retain the last value and its measurement season. SPI continues its previous measured-cohort implementation. Other six CNT indices remain their reference values.
- Player protection: no blanket wage reduction for the managed club on relegation; explicit existing relegation clauses are respected. Disable the automatic forced sale at annual closure in Master; existing distress/penalty mechanics remain. Retain injuries across the active club's season transition as for AI; idle free-agent recovery is approximated as 52 match-equivalent units per elapsed annual interval. The latter is not a daily medical calendar.
- Save validator checks new optional operating and domestic receipts metadata. The latest annual operating event is retained per AI club; seasonal summaries record totals and coverage. New user cash events are validated before journal write.
- Build ID `3.1-seven-worlds-rc8-master-integration-r2`. Existing assets, save identifiers, cloud configuration, catalogue, competitions and historical aliases preserved. The PWA inventory is regenerated.

## Acceptance and limits

The archive includes the `QA-new/` logs beside the source, with their test scope and seed. Master changes in this revision are guarded by `masterFullActive21`. Optional diagnostic and paired-transfer behavior from earlier candidates is inherited for modern RC8 economic profiles. The mode selector applies to future decisions in the active career. Keep a pre-opt-in export for recovery.

No new household economy, cash confiscation, fixed global money supply or zero-debt target. No new direct sporting bonuses. No full v21 closure claimed: remaining items include all atomic player/club transfers and other cash legs, full independent staff market/22-role catalog, contractual staff obligations, all unavailable CNT inputs, and complete integrated acceptance. The source archive has no full historical Git history. Browser, actual local/cloud persistence, historical migration, Android and real Google Drive require separate verification. Node 22.16.0 was available rather than recommended Node 24.

## Reproduction

```
npm run test:master
npm run check:static
node --test tests/rc5-staff.test.mjs tests/rc7-governance.test.mjs tests/rc8-balance.test.mjs tests/mf31-persistence-economy.test.mjs
node scripts/check-master-season.mjs --country 'România' --seed 2917 --timeout-ms 180000 --transition
node scripts/check-master-original.mjs --baseline /path/to/clean-RC8/js/engine.js --steps 8 --seed 2917
```

Use a separate local checkout. Apply the single cumulative patch against the clean RC8 source, not against an already-patched version. For local manual testing use a separate HTTP origin/profile and a synthetic career; export and preserve real saves independently. Do not publish or merge until owner acceptance. Revert by restoring the original source or reverting the patch; do not delete browser storage. A saved Master career is not guaranteed to be reversible to the original runtime without the pre-opt-in backup.
