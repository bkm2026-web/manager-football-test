# CPX-06C — One Squad Analysis workspace
Date: 2026-12-14. Test only. Base a2a47b8f76e9f8eae7c1e513533557992518a84d. Build suffix cpx06c.

## Observed previous gate
Exact CPX-06B run 49329827132: FR01 complete SUCCESS (425/425 current, 19/19 legacy, long-career/read-only, portable and Drive size audit, regenerated PWA/allowlist). Practical UI still in progress at inspection; earlier Google mocked connection and transfer, installation, offline/update, R22 transition and performance steps succeeded. No claim of full browser acceptance or 70/30 measurements yet.

## Root cause and correction
The shared workspace semanticGroups() treats a useful details block as a new tab and opens it automatically. CPX recruitment details with a real player action therefore can be moved into a hidden secondary page of Squad Analysis; the previous real-click audit failed waiting for the recommendation. That conflicts with the owner's Rule of 3 and single useful page. Explicitly keep the existing Squad Analysis modal as one workspace only when a recruitment recommendation exists, move its original details node to the beginning, and leave comparison/roster/development content and handlers intact. No additional launcher, tab, data or recommendation calculation. One primary scrolling body, 44px recommendation controls, no changes to roster list geometry. Other dialogs and absent recommendation paths keep their prior layout.

## Validation
Executed extracted production helper on identity-preserving fake DOM: original element and action preserved, order, collapsed state, repeat invocation without duplicates, absent recommendation and other-dialog exclusions PASS. JavaScript parse for workspace and worker PASS. Added executable regression and actual browser checks for first visible recommendation, center hit, expand, candidate route and exact caller focus after Back; preserve career bytes and existing 70/30 requirements. Verified changed parent assets and worker signature, regenerated 79 asset hashes/signature, exact index/start alias, manifest version. Full browser and updated CI remain pending; actual Android and live Google still need owner UAT. Production HOLD.

## Next
Review actual run 49329827132 and new exact-SHA checks. Repair remaining reproduced failures only; no new game features before CX acceptance.
