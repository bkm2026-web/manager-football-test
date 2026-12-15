# WLIVE-09A — shared sporting calendar and bounded read optimization

Base: WLIVE-08 (e3c7e726). Test branch only.

## Changes
- New inaugural careers use a shared league window. Every AI division's rounds are distributed from the managed league opening to closing day. Existing league simulation and managed fixtures remain unchanged. AI national cup dates coincide with the managed national cup's three windows.
- Same-day league reports and cup reports reveal the corresponding AI results; earlier views do not show future scores. Archived replay retains edition dates. Foreign country calendar filters exclude the managed U20 competition.
- Existing inaugural saves adopt the chronology only on their next rollover. Older historical dates remain unchanged. Legacy non-inaugural careers retain their rules.
- Read-scoped memoization for continental/global calendar and trophy queries; no cache survives a read or a state revision. Historical trophy queries skip unrelated canonical tournament records. Foreign domestic views avoid copying the managed national archives.
- Fixed two GSCM regression assertions whose exact founder option order was invalidated by the WLIVE-07 inaugural profile. Both still require the recurring economic policy.

## Validation
All three new regression cases passed against the actual candidate JavaScript modules in an isolated runtime (not full Node CI). Verified 172 foreign divisions, 78 foreign national cup calendars, same-day reporting, historical dates and migration. Simulated AND seed 42 through S4 opening; lossless pack/unpack after every rollover.

| Completed season | Simulation + round-trip (ms) | Packed save size (bytes) | Foreign cup archive (bytes) |
|---|---:|---:|---:|
| 1 | 33373 | 461605 | 12131 |
| 2 | 34564 | 662651 | 26370 |
| 3 | 36267 | 863066 | 40727 |

Historical trophy benchmark on the same legacy-compatible S4 snapshot: 24 club profiles, three iterations (72 queries), baseline 496 ms vs candidate 47 ms, exact output parity. One isolated-runtime measurement, not an Android/desktop timing or full simulation speedup. No cache crosses a state revision. Syntax and PWA hash inventory verified. WLIVE-08 CI had 509 passing tests and only the two GSCM source assertions corrected here failing. Full WLIVE-09A CI and Android/Desktop UAT remain unconfirmed.

## Remaining
This is calendar synchronization and read-path optimization, not full match interleaving: the existing managed match scheduler and AI continental settlement batches remain intact. Long-career validation/storage and fully interleaved playable scheduling are separate follow-on tasks.
