# Master Engine v21.0 — patch cumulativ IMP-00–IMP-07

Base: supplied RC8 archive `9e7d89a`. Local candidate, not deployed. This patch is a selective, incomplete implementation of the consolidated design, not a second game engine. The original source archive and GitHub remain unchanged.

| Stage | Changes in this patch | Remaining |
|---|---|---|
| IMP-00 | Static and targeted regression checks, new synthetic tests | Full historical Git fixtures, real device/cloud acceptance |
| IMP-01 | Integer-cent quote/commit adapter; live paired fee settlement in two AI-to-AI paid transfer paths (regular window and final contract year); journal with sequential IDs, opening/closing balances, commission, player ID, cumulative totals, last 256 events | Atomic settlement of roster, sell-on and other routes; authoritative all-finance ledger, full contractual obligations |
| IMP-02 | Stale player and duplicate destination checks before paired payment; identity in journal; season monitoring for active/free/youth/loaned player IDs. Existing RC8 free-agent pool, contracts and medical rules retained | Whole-transfer rollback and explicit consent across all routes, full career history |
| IMP-03 | Six optional delegated-club development strategies, with an explicit selector and effect on ranking eligible facility projects; club/staff/facility diagnostics | Independent global AI strategies, individual specialist market; no fabricated staff roles |
| IMP-04 | Original 79 x 8 CNT v1.9 reference values; observed SPI diagnostic using complete L1/top5/L2 cohorts and RC8 club strength; league strength/reputation/balance reports | Dynamic formulas for remaining CNT indices, complete TV/league recalibration |
| IMP-05 | Existing RC8 competition, calendar and coefficient logic retained; report captures actual seasonal coverage | Full qualification/calendar/prize acceptance in modified candidate |
| IMP-06 | Optional persisted metadata through existing save codec; journal/strategy validity checks; UI in Club strategic plan; new release asset ID and regenerated PWA inventory | Browser, historical migration, IndexedDB, actual PWA and Drive tests |
| IMP-07 | New and selected existing test suites | Complete multi-season and browser acceptance, owner approval |

## Design decisions
- Original economy profile bypasses all new live settlement and display/strategy changes. The four existing modern RC8 economic profiles use the paired payment path. No migration of old balances. No global money cap or forced zero debt.
- The six strategic priorities are optional and user-selected. They only alter ranking of projects already eligible under RC8, not approval rules, available funds, team ratings or match results. They are separate from the existing four modern economic policies. The ranking offsets are provisional design choices. No bulk assignment to AI clubs. Default is unchanged RC8 ranking.
- Source of initial CNT values: `MF-Country-Engine-v1.9-Repo.zip`, `country-engine/MF_CNT_Integration_v1.9.xlsx`, sheet `Matrice`, rows 2–80, columns `SPI` through `IRI`. Experimental snapshots, not official real-world data. Observed SPI uses RC8 club strength as diagnostic proxy and only associations with all three inputs. Other indices remain the source snapshots and are not multiplied into gameplay.
- Both live paired balance writes and the journal are prepared before application; RC8 caller still performs sell-on, roster and contract actions afterwards. Not a complete atomic transfer or authoritative ledger. Existing buyer-only optional audit is retained. Journal sequence is career-local. Latest 256 records plus cumulative aggregates are saved; not a full historical accounting archive.
- Season reports are collected after existing RC8 financial/world processing, stored for the latest five seasons, and exposed in the strategic plan. They monitor IDs across owned, youth, loan, AI and free-agent rosters, not marketplace listing views. No change in player development formulas or competition format. An unavailable or malformed report must not block the normal career.
- Release gate CLOSED. No commit, merge, or deployment. Use a disposable save and keep an original backup.

## Verification on the delivered candidate
- Node 22.16.0 (repository recommends 24).
- `npm run check:static`: 297/297 PASS, including unchanged protected baseline files.
- `node --test tests/master-imp01.test.mjs tests/master-unified.test.mjs`: 15/15 PASS. Includes real synthetic RC8 winter AI window, player identity and codec round-trip of Master journal; source snapshot coverage; strategy selection and report checks. Seed 2917, Romania, accessible difficulty, synthetic career.
- Selected existing RC8 suites `global-currency`, `rc8-balance`, `rc7-governance`: 9/9 PASS (run together with the first 14 Master tests, 23/23 total; last Master-only run adds one real-window test).
- `check-engine.mjs --countries ROU --seasons 1 --seed 2917`: 5 catalog checks PASS; full season interrupted after 25 seconds (exit 124). No season result claimed.
- Full `npm test`, ENG/CAN seasons, long-run convergence, real historical-save Git fixtures, browser/PWA, actual IndexedDB and Google Drive: NOT RUN. The original source ZIP has no Git history.
- Cumulative diff is checked against the exact supplied original RC8 archive. No GitHub writes. Release gate CLOSED.
