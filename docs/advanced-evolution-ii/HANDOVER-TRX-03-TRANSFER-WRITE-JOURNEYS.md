# TRX-03 — Transfer write journeys
Date: 2026-12-15. Test only. Base 33a132866a1e2762ce21ca9b4e0b762d0be7f609.

## Previous gate
TRX-02 CI #135 completed with both jobs successful. Desktop market list measured 70% at 1366x768 and 77% at 1920x1080, combined list/profile area 82.8% and 88%. Short dialogs and scouting actions pass.

## This milestone
- Test real deterministic current engine: negotiated purchase, cancellation, exact fee, contract duration, wage, roster addition and duplicate-confirm rejection; independent sale, minimum roster rejection, cash and contract removal; outbound loan, exact fee, retained owner contract, destination and duplicate rejection.
- Extend the existing practical Market browser job via a small imported helper. English short touch landscape 732x292 and Romanian desktop 1366x768. Exercise the visible Buy / Sell / Activity buttons, actual player profile, proposal/confirm, dismiss before commit, sale without mandatory replacement, and outbound loan from the own-player profile. Check saved player IDs, contract/wage, cash, deal record and unaffected other slots.
- Fixture: fresh Romania career seed 42. A real permanent midfield purchase creates one surplus roster place. The independent loan scenario starts from a second slot containing that engine-produced state; tested loan itself is executed by actual UI interaction.
- No runtime/PWA asset or production change; version stays trx02. No artificial buyer, additional UI or save schema.
- The three new engine tests were executed in an isolated JS module loader against exact repository sources and passed. Native Node full CI and browser scenarios await the pushed commit. No actual device validation claimed.
## Next
Review exact new CI including transfer journey evidence; if green, implement a persistent player sale listing with a simple per-player toggle and realistic AI demand, never a forced sale or invented immediate buyer.
