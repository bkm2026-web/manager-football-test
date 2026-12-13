# FR04B — UX/CX Excellence, pass 1 · List density and position
Date: 2026-12-13. Base 9ae84dcdf531e2f8e7dd5cf7f576701469908419. Branch Test only. Production HOLD.

## Evidence and concrete changes
- FR03C.1 [49133945967](https://github.com/bkm2026-web/manager-football-test/actions/runs/49133945967) completed successfully; FR04A [49134393282](https://github.com/bkm2026-web/manager-football-test/actions/runs/49134393282) in progress at review. Not evidence of this patch.
- Source: css/mfw-cx-live.css generic player-list rule sets a 4px important gap, while player-table rows already have separators and dedicated density rules. Explicitly set zero gap on the exact player-table selector, preserving row dimensions, all columns and controls. This applies to mobile and desktop; removes inter-row whitespace, not content.
- Source: js/r23-manager-ui.js ax15ListPositions previously keyed Squad by tab alone and Market by marketView alone. Position from one filter/sort could leak into another list. Key by current squad filter/sort and market view/filter/sort/goal; keep the existing inbox filter key. Capture and restore both axes. Fresh result sets start at top/left; returning to a previously visited result set restores its own position within the current session. Existing open/close/restart clears retained positions. No saved preference or career state added.
- Current UI already permits both touch axes on player/table scrollports; no redundant touch handler or new gesture layer. No unrelated CSS redesign, navigation entries, mechanics, engine, OAuth or save format changes.

## Validation
- Executed exact new helper contract using source-extracted functions with simulated scrollport: squad filters/sorts, market view/filter/sort/goal, inbox filters, both axes. PASS. Parsed changed JS and generated worker. Verified old SHA-256 on all five changed cached assets and old inventory signature, computed replacement hashes and new signature ea8c2917206c17f2578c6fc2883a5467714173742f8f04d16ee895a3cdff0967; index/start identical.
- Extend existing CX5 browser report: measure actual workspace/viewport intersection instead of bounding size approximation, exclude sticky header from vertically visible row count, report both overflow axes and row gap; check zero gap for nonempty player lists and two-axis restoration (positive vertical scroll on first short-landscape profile). Mobile 70% is a reported target, not a universal hard gate; desktop split view may intentionally use less area. No new broad browser suite.
- No local browser geometry/captures, native device or new CI execution verified here. Expected density improvement (4px per inter-row gap) follows source, not a measured number of added visible players. CI runs existing regression and CX matrix; inspect logs and screenshots before FR04B sign-off. Do not equate source/fixture tests with full UX certification.

## Next
Review FR04A and FR04B CI. Address concrete failures only. If green, inspect real screenshots and continue FR04C career continuity (live HTTPS Google/Android acceptance is still separate). No new branches or production merge.
