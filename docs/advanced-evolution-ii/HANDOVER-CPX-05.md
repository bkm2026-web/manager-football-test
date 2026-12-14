# CPX-05 — Genuine progression and satisfaction
Date: 2026-12-14. Test only. Base 2773889c44545d251f6e97f88b768bdffc6a9a91. Build cpx05.

## Experience
Existing Home league tile keeps its season objective and appends the current cumulative league-win count versus the next personal milestone. Existing Club growth summary retains its actual milestone headline and adds three compact tracks: league wins, completed upgrades, academy promotions. Existing trophies, records, timeline and news remain unchanged. No new menu, currency, XP, reward, save field or gameplay restriction.

## Rules
Read-only projection from C.overview and C.clubJourney. Wins: 1, 5, 10, 25, 50, 100, then every 100. Upgrades and youth promotions: 1, 3, 5, 10, 20, then every 20. Thresholds are optional personal markers, not competitive objectives or guaranteed outcomes. Completed upgrades include immediately completed legacy investments but exclude pending construction. Counts span the recorded career; no invented historical events. Invalid counts excluded. Actual milestone text remains separate. Threshold progression is deterministic across reloads.

## Evidence and limits
10 detached checks passed; entire UI JavaScript compiled. Actual unchanged engine: five new careers (AND, ROU, CAN, NGA, ENG) start at zero, AND real youth promotion and completed training project counted once each, pending project excluded, actual first win counted with next marker 5. Save bytes unchanged by selectors and results preserved through pack/unpack. Added automated Node integration tests; full CI, browser layout/70-30 and physical Android still pending. PWA four resource hashes/signature regenerated; inventory remains 79. No production changes. No permanent reward system or celebration animation by design.

Next CPX-06: integrated CX acceptance, including CPX-03 direct routes, CPX-04 visibility and CPX-05 compactness; verify workflow, mobile/desktop layout, navigation and save continuity.
