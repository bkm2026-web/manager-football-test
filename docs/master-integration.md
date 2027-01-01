# Master Engine v21 - integration continuation

Base: RC8 9e7d89a; user-supplied Unified IMP00-07 archive. Recovered engine.js from the previous local working copy and extended it. No remote write or deployment.

## Implemented
- Explicit Master profile on strategic plan; Original retains RC8 behavior. Existing Unified modern-profile behavior is preserved.
- Master cash settlement rounds at the logFin boundary and validates journal before balance mutation; AI-to-AI paired settlement preserves the 4% fee. Two journals retain the latest 256 records, not all financial operations.
- AI discretionary asset spending has a reserve and capacity guard; removes the abstract renewal expense in Master. AI project preferences depend on existing owner type, debt, reputation and facilities. These thresholds are provisional. RC8 stadium projects and governance retained.
- In Master, no automatic wage reductions at relegation or distress, no forced elite renewal, renewal offers checked against market and previous wage floors (68% and 75%, rounded to EUR 50). Same-club re-employment can use the existing free-agent matching. Injury state retained at seasonal transition; existing RC8 treatment remains.
- Country SPI measured from actual complete RC8 cohorts, other CNT indices stay at source values pending measured inputs. Existing league evolution affects economics via leagueIndex294; RC8 domestic and international rules retained.
- Profile, cash journal and measured country rows tested through actual RC8 codec using a synthetic career.

## Acceptance limits
This is not a full implementation of every v21 requirement. No comprehensive all-path atomic transfer and financial ledger, full dynamic CNT metrics, independent 22-role staff market, new player progression calibration, or all-strategy AI acceptance. Complete season, browser, historical saves, offline PWA and real Drive are not validated here. Node 22.16.0 instead of recommended 24. No production acceptance. The 15 prior Master tests, 7 new tests, 8 selected RC5/RC7/RC8 tests and 297 static checks passed. See logs. Do not deploy before full acceptance. Export a save before testing Master. Rollback by retaining the original game and pre-change save; do not assume backward compatibility of altered saves.
