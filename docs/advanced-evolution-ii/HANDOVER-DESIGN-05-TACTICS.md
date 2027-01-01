# DESIGN-05 — Tactical preparation and live intervention
Date: 2026-12-14. Test only; base 325ff1829d0e19091560101e17cb915fb336d679. Production unchanged.

## Changes
- Existing pre-match Team/Tactics/Opponent pages retained. Softer tactic fields and comparison rows; different instructions emphasized, equal ones quieter, unknown data never classified as a difference. Opponent plan remains an estimate; proposal/dispatch rules unchanged.
- Live decision form includes a compact 11-position formation miniature derived from the selected shape (not simulated player coordinates). It updates when the existing native formation select changes. Original selects, option values, duties, substitution eligibility, invalid-action guard, application timing and assistant behavior remain unchanged.
- Formation, tactical instruction, duty and substitution fields distinguish pending edits from saved values. The existing computed draft/validation text is mirrored within the existing decision dialog next to the apply action. Returning to a saved value clears the corresponding marker. No new command, route, sporting formula, persistence field, or pitch layout change.
- DESIGN-03 and DESIGN-04 full current-career/PWA jobs passed, but both practical browser jobs failed CX5 in 16 profiles: Filter not a capsule (run 49270834568, job 151589787603). Adjusted the generic rounded-button rule and the specific desktop market rail radius to respect the filter-only token, plus explicit filter selector. Kept the original >=20px visual assertion and added radius/class diagnostics; correction not yet browser-verified.

## Verification
Two extracted production-function regressions passed: comparison semantics, 11 slots, pending and reset behavior, summary/invalid state and unchanged input. Full JavaScript parsed, previous five asset digests and 79-resource signature verified; PWA design5 release, alias, icon URL versions and service-worker signature regenerated. Full CI and physical screenshots pending. Must rerun CX5 and check all 16 profiles, then league/cup live decision changes and cancel/revert, RO/EN, compact landscape and desktop. No production deployment until tests and manual acceptance pass.

## Next
Prioritize real browser regressions and screenshots before further visual scope expansion. Review compact tactical layouts and filter audit result.
