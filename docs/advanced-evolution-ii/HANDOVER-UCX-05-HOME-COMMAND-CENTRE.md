# UCX-05 — Home command centre
Date: 2026-12-15. Test only. Base a23a2e1387141a630a188a8ae9a66251519cb459.

## Approved UX
- Next/current/last match across two thirds of the top row, actual manager priorities alongside. Overview of league, squad, finance, market, campus and inbox. Academy and Staff kept as compact separate direct targets. All nine native routes and existing CPX diagnostics preserved.
- Existing priority selector retains its three actionable topics, order, delegation and phase rules. Honest quiet state plus Inbox link. Existing actions remain native; no invented alerts or finance/transfer metrics.
- Squad OVR and energy use existing calculated values; market metric uses actual watch count, not speculative opportunities. Existing rank, form, cash outlook, project advice, youth/staff counts and inbox news retained. Small landscape reduces secondary previews; full data remains at each destination. Separate desktop sizing and safe portrait fallback.
- UDS palette and shape; no Match Preparation/2D changes; no engine or save changes.
- Added final stylesheet, dashboard-only renderer modification, PWA release and hashes, focused Node tests and practical geometry assertions.

## Evidence and open issues
Previous UDS-02 regression/PWA job passed. Practical browser job failed in three steps: Campus tier control height, Academy roster scroll assertion, and CX5 header computed background mismatch on all 16 profiles. Applied scoped CSS specificity correction for the measured player-table header mismatch; retest needed. Campus/Academy require separate investigation (do not weaken existing tests).
Before publication: old PWA hashes/signature verified; exact renderer compiled; nine routes and three priority selector cases checked; release inventory regenerated; tests added but CI and visual/physical Android not yet executed here. Home no-scroll and layout are implementation targets, not a verified result until browser tests finish. No production promotion. Next: review CI and fix actual Home/UDS defects, then UCX-06 Settings and Career Management, UDS-03 cross-theme visual QA and CX final.
