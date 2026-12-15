# WLIVE-12A — consistent world sporting timeline

Base: WLIVE-11 30758cf0e2c07bdac38cff5092fe57c5f3df061c. Test only. WLIVE-11 full GitHub CI succeeded.

## Delivered
- The global calendar now has an explicit, read-only sporting cursor. During managed fixtures it follows the actual career clock. When all playable cups are closed and canonical background records have settled, it advances its display to the last completed sporting date (including the world final). The calendar labels this "World settled · day", not the manager's transaction day.
- The manager's finance, transfers, injuries, match-day clock, commands, RNG, save format and competition rules are unchanged. This intentionally does not imply a new daily simulation.
- The official timeline uses actual recorded senior results for matchday status and distinguishes live rounds. Managed National Cup records carry canonical dates in synchronized careers; U20 rounds share the league window.
- Historical domestic and foreign divisions with archived standings but missing match scores can expose their known dates from recorded membership and the synchronized league window. These are archive-only dates, never reconstructed scores or invented participants. Old pre-chronology calendars retain their existing behavior.

## Verification
Candidate JavaScript parsed; the actual current engine modules executed a fresh AND seed 42 production-profile career through its first league report in an isolated JS runtime. Opening cursor, National Cup dates, league report status, U20 day alignment, unchanged save bytes and absence of false closure passed. Original asset hashes and PWA signature checked; new PWA inventory rebuilt.
Existing WLIVE-09A regression expanded, without adding another season simulation: checks automatic world closure through the Intercontinental final, no future played dates relative to the global cursor, manager clock/save immutability, archive-only league dates and National Cup date persistence across rollover. Those full-season assertions and browser CI remain pending at publication.

## Boundaries and next
This is chronology consistency in the read model, not full interleaved playable scheduling. The existing managed match scheduler and background AI settlement batches are still intact. A true interleaved scheduler needs a separately versioned sporting calendar, explicit settlement order and regression for eligibility, accounting and legacy saves. Do not silently change existing careers or add a second match engine. No production promotion.
