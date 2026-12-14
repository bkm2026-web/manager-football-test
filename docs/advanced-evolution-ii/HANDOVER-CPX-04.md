# CPX-04 — Decision impact, without another screen
Date: 2026-12-14. Test only. Base 7e9d7ad1e5fafb61e4cc7f237f73601af6801cfe. Build cpx04.

## Experience
One short inline saved-decision receipt in the existing screen or open dialog. It reflects actual saved before/after differences: arrivals/departures, ordered vs completed projects, capacity/levels, morale, immediate cash delta and estimated recurring 30-day net delta. Training changes confirm the plan, not unearned player development. At most three effects visible, full text in title/accessibility label. No new menu, panel, save field, game rules, engine or ledger.

## Safety and scope
Only supported management commands; capture after durable storage succeeds. Preview/cancel/rejected actions do not create a new receipt. No new receipt for no-op or unsupported changes. Receipt is scoped to the current in-memory state, session and screen; closes with the career and is not saved or synced. The optional receipt cannot block a command or navigation. Existing finance confirmation and match feedback remain unchanged. Some actions may have no tracked observable delta and will not produce a receipt; receipt is not a permanent history. Browser layout including 70/30 and assistive technology still needs physical validation; title is not a touch-first expanded view.

## Evidence
10 detached synthetic checks passed, full UI compiled. Real engine loaded from unchanged repository source: 5 project orders (AND, ROU, CAN, NGA, ENG), one completion at day 64 without duplicate debit, one free signing and one academy promotion with no fee and negative recurring net delta. Original save bytes preserved. Added automated Node integration tests; full CI/browser not yet verified. Regenerated four asset hashes/signature, inventory 79 unchanged. Production unchanged.

Next: CPX-05 genuine progression milestones; CPX-06 integrated CX acceptance.
