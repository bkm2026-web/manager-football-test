# Product Readiness 02 / WLIVE-14B — restart retains calendar policy

Base 48fb04acaa4d88e6975426816e4335b44aa59b9b. Test only.

## Delivered
The actual current-career Restart transaction previously passed the founding economy options but omitted the inaugural and calendar options. It now preserves the original valid inaugural profile and the highest enabled calendar policy (1–5). A migrated policy-5 career restarted deliberately from scratch begins with policy 5 in season 1. No forced migration of legacy saves, no change to ordinary Continue/Load or non-current historical restart, and no new UI.

## Evidence
Two focused tests passed against actual candidate modules in isolated JS: seven founding policy profiles (pre-inaugural, inaugural without calendar markers, versions 1–5) after a sporting action, plus a migrated S2 career. Restarts exactly match a freshly created equivalent profile, preserve the economy, start on day 1, keep neighboring slot bytes unchanged, reject stale writes and pass save readback. PWA suffix worldlive14b, same 85 assets, previous inventory signature and changed asset hashes verified, new hashes generated, entry pages identical, manifest valid. Full CI and physical device acceptance pending.

## Remaining calendar constraint
The existing earlier-season planner and admission module (WLIVE-12B1/12B4A) already reserve collision-free slots; do not create another planner. Actual managed and AI continental progression currently requires the current season national cup winner and starts after the transfer window. Suspended brackets reconstruct players using fixed player identifiers, so moving cup dates alone risks invalid states when transfers change rosters. Before enabling earlier windows, decouple admission from current-year national cup completion using the canonical previous-year qualification, ensure transfer-aware suspended roster/stat history and registration, and test actual full season commands with simultaneous managed brackets. Preserve existing dates for past seasons. No earlier continental date activation in this patch.

## Next
Confirm full CI for WLIVE-14A/B and prioritize user-visible product readiness. Production unchanged.
