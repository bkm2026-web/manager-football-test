# UDS-01 — Unified Design System foundation
Date: 2026-12-15. Test only. Base bbbd53b7d48d7c8e501ae0ab9e1f863942214a84.

## Scope
- Add `css/mfw-uds.css` as final stylesheet in the identical index/start entries. Shared semantic aliases use the existing selected theme tokens, not a new fixed palette. Existing theme choices and premium theme settings remain unchanged.
- Common panel and button radius, subdued idle/hover, filled selected state, focus indication and consistent sortable header styling for Transfers, Squad, Club/Finance, Competitions, Inbox, Academy, Campus and Staff.
- Do not change widths, heights, grid layout, scroll policy, actions, sort data, match selectors, game engines, or save state. Existing section CSS remains the authority for geometry; this is a targeted additive foundation, not a completed full visual migration.
- PWA release suffix `uds01`, inventory generator, asset hashes, manifest, and both entry files updated together.

## Verification
- Before publication: checked original entry and manifest hashes against existing worker inventory; recomputed SHA-256 signature and release hashes; checked new stylesheet load order, manifest release, scoped management selectors, absence of literal color values and geometry declarations. Added focused Node source tests.
- Browser, full CI, physical Android/desktop, and every interface/premium theme visual check remain pending. UCX-04 prior practical CI failures still require exact logs and review.
- Next: UDS-02 migrate remaining cards, dialogs, tables and status styles section-by-section with screenshots and contrast/overflow checks. Then UCX-05 Home, UCX-06 Settings, UDS-03 all-theme QA. No production promotion.
