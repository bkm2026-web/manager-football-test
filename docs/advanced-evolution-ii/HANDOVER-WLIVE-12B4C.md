# WLIVE-12B.4C — chronological Super Cup and global follow-ons

Base 7be5fe55f333fd6efbe9657777350abac042259a. Test only. Explicit founding opt-in: inauguralWorldVersion:1, nationalBlockVersion:5. Versions 1–4 retain their policies, dates, and save envelopes.

## Implementation
- Stop eager settlement of AI European Super Cup, Intercontinental and Club World at the league conclusion in this edition.
- New world-next competition command settles one actual due AI round and advances the authoritative career/finance clock to that day. A qualified manager uses the existing managed-cup commands. The canonical read-only progression(s) decision returns a single action with the next competition and date; a season action is blocked until every required follow-on is complete.
- Real engine, draws and qualifications retained. Annual Super Cup on day 321; annual Intercontinental rounds 325/329/333; 32-club World Cup on days 337–361 every fourth season (three group rounds, four knockout rounds).
- Partial global competitions retain compact counters, RNG, results and local availability; display only played rounds, then move to their canonical archive. Reject inconsistent cursors/round counts and duplicate fixture receipts.
- Historical club season-event validation uses the actual final sporting day, including AI finals, rather than only the last managed fixture. This fixes the detected rollover failure.
- Versioned portable save mf-r25.10.48-followon1; PWA release suffix worldlive12b4c.

## Evidence before publication
Actual candidate modules executed with deterministic QA strength fixtures, not a balance change:
- AND seed 42, seasons 1–4 -> S5: 211 actions, 23 AI follow-on windows, 87 follow-on fixtures and exactly 87 distinct receipts. All 63 World Club matches in S4, 23 round-trip restores. No premature season rollover; calendar and finance remained synchronized.
- CAN seed 42, seasons 1–4 -> S5: 213 actions, 13 AI windows, 19 AI follow-on receipts, three managed Intercontinental matches (S2) and three managed Club World group matches (S4), six managed report restores; both completed archives preserved through rollover.
- Combined 424 actions, 36 AI windows, 106 AI follow-on fixtures, 6 managed follow-on matches. Tests in tests/basic-current-worldlive-12b4c.test.mjs. Exact test-suite CI remains required.

## Limits / next
The candidate still uses late-season primary continental windows; AI projected domestic fatigue remains separate. Managed elimination settles the remaining bracket using the existing skip behavior, moving the clock to the final, rather than adding manual clicks for eliminated clubs. Managed European Super Cup path was not exercised in these two trajectories. The default UI and founding policy are unchanged: progression(s) is ready for the next UX integration, not yet a user-visible Continue button. Next milestone: connect Home/Match to this decision, add three understandable progression choices (play/one round/multiple rounds), then activate on Test with Android/Desktop checks. Production HOLD.
