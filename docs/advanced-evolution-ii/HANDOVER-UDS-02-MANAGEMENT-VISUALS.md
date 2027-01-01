# UDS-02 — Consistent management workspace appearance
Date: 2026-12-15. Test only. Base 9aa7e9047e83d3786b58f5f6ff0205759cfa9c95.

## Changes
- Continue the existing UDS stylesheet: one fixed Soft Studio shape (card 14px, button 11px, native detail dialog 18px), not a different radius for each palette. Selected interface colors remain authoritative.
- Explicit management allowlist: Squad, Transfers/Market, Club (including Campus, Staff and Academy), Finance, Competitions and Inbox. Align outer navigation with the already unified section rails, passive card and table surfaces, table headers, row separators, selection/sort states, native management dialogs and numeric typography. Reuse semantic energy/status and league zone variables; use the theme link color for text on neutral surfaces (important in the Retro palette). Restore the Squad filter marker.
- Keep the sporting Match screen, match preparation, live pitch, artwork, actions, layout, geometry, sorting, underlying game state and save schema untouched. Home and Settings receive their full CX treatment in UCX-05/06.
- Suffix `uds02`, both entries, manifest and PWA SHA-256 inventory regenerated together.

## Verification
- Previous UDS-01 regression and PWA inventory job confirmed successful; its practical browser job was still running when this change was prepared.
- Before publication: verified exact existing entry, manifest, stylesheet hashes and prior signature; checked new release inventory, entry parity, load order, no new layout declarations, management scope and match exclusions. Calculated contrast of the 8 existing theme palettes: all selected text, header link and body text pairs >= 4.5:1. This is a token-level check, not a full accessibility audit.
- Corrected escaped assertions in UDS-01 source test, added UDS-02 tests and computed-style checks to the existing CX browser matrix; browser tests are not claimed passed until CI completes. Actual Android PWA and desktop visual QA pending.
- Next: inspect UDS-02 CI and visual captures; then UCX-05 Home, UCX-06 Settings, UDS-03 all-theme QA. No production promotion.
