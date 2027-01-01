# UAT11 — Sponsors Experience

Base 38a9fce17832756b8d02a1bf4dee21efd1b2d4df. Test only; production HOLD.

- Three existing commercial offers displayed side by side where space permits, with fixed rate, variable bonus, remaining fixed revenue, conditional scenario, actual receipts and signing buttons. No changed commercial amounts; compact layout, RO/EN, disabled reason, 44px signing controls. Existing estimates and histories retained.
- Current-career sporting command signs the existing Basic/local contract on first kick-off (league or cup) or bye if no sponsor exists. Same private state transaction and revision; no duplicate, no retroactive income; previous contracts/financial entries remain intact. Manual choice overrides fallback; manual signing also allowed before national Super Cup without unlocking other club actions. Raw historical command retains previous automatic-signing behaviour (none). No new save fields or match-engine changes. Existing unsigned mid-season careers adopt on the next eligible action, not at load. No automatic retroactive reimbursement. No automatic contract replacement.
- Exact base asset hashes and PWA signature checked; new JS syntax parsed. Real source modules executed in isolated JS: automatic Basic, 3 manual choices, one revision, save roundtrip, historical command unchanged, later signing from day 36, receipt €262 on day 60, receipts only after signing, preserved earlier ledger, no duplicates. Dedicated Node and browser regressions added; full CI, rollover/Super Cup acceptance, Android/desktop layout pending. Inventory 79 assets, signature 324b6767e7dd6565f1fc6c17dd4c649ad738208a0412ab888ac556d2658bafb0.
- UAT09 CI success; UAT10 CI 70 in progress at preparation.

Next UAT12 finance, UAT13 dashboard, UAT14 integrated UAT. Keep one engine, three levels, existing Test branch. Do not deploy production or clear local storage.
