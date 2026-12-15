# UDS-03C — Remaining finance disclosure defect
Date: 2026-12-15. Test only. Parent e98c26bf6fdd0c7f5237ac010759ba06b8d6e2fd.

## Evidence
UDS-03A run 49502019805: full career regression and PWA inventory passed; all 16 bounded cross-theme/device smoke profiles passed (eight themes, mobile and desktop, both languages across matrix). Campus tier, reported short dialogs and stadium services passed. One owner-landscape job remained failing: recurring finance facts were invisible after opening the native disclosure (check-mfw-rule3-landscape.py line 271). The legacy .r24131-due-breakdown CSS uses display:none outside the desktop breakpoint.

## Change
Append five Finance-only selectors in existing live CSS. Recurring costs/income remain hidden in the closed disclosure, are displayed in compact rows when expanded, and are hidden on close. Actual amounts, labels, existing scroll container and detailed finance route remain unchanged. No engine/save changes. Home stylesheet and its most recent owner-approved targeted correction are unchanged; Match Preparation/2D unchanged. No extra menu or page.

## Verification
Existing owner-landscape test strengthened: collapsed facts hidden, expanded facts visible and nonempty, actual touch scrolling when required, close restores compact summary, saved career unchanged, native finance detail route still reachable. Source test guards both states and narrow scope. Parent PWA assets/signature and new inventory checked. Actual latest commit CI and installed-device check pending; the 16/16 result belongs to UDS-03A, not this new release. Previous Home palette hotfix workflow 49503509097 was pending at start. Do not claim production readiness until the newest full workflow completes. Next CX-FINAL: resolve any remaining actual failures before promotion.
