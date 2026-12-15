# WLIVE-02 — Safe World Calendar in all countries / all divisions
Date: 2026-12-15. Built upon c4e2814aaf84825cf5a095b661de3bc820054a49.

## Regression discovered in WLIVE-01
The legacy leagueView API changed from the established opt-in 'membership' semantics and broke historic world migration and league test cases (5 failed tests in CI). Inactive home-division RNG was also unintentionally changed at season rollover. Repair: recover the exact pre-WLIVE legacy leagueView implementation, preserve legacy competitionLeague(s,...), restore the original season-end RNG. Introduce a dedicated **read-only** competitionWorldLeague(s, code, year, tier, youth) read model used by the real UI for World > National. Nothing in commands, finance, archive validations, or save schema changes.

## Season-one global calendar
The calendar can select country and division (native compact selectors) in both desktop and Android landscape. Events refer to actual round fixtures from competitionWorldLeague; click a round and the Country/Tier carried into the standings and matches route. For past seasons, historic matches are only visible when a saved/replayed match source is available; domestic historical standings remain non-scored. Concurrent cup windows continue to be shown only as reserved when no confirmed draw. No 174-table render on a single page; one selected division at a time; the existing competition list and buttons retain 70/30 space discipline. Exact calendar fixtures are shown starting S1 D1; results appear only when the sporting clock advances.

## Uniform positions
Shared catalog-agnostic 3/1/0 ranking, stable tiebreakers, max 2 promotion/relegation based on tier size, D1 qualificationSlots 2 berths when >=12 clubs else 1. European domestic cup winner entitlement continues to follow existing governed career rules; **foreign national cups and initial S1 continental brackets are not yet authoritative**. Do not promise country-specific real-world allocation; this is one fictional universal MFW rule.

## QA
Node source and runtime tests added, PWA revision and cache hashes regenerated. The result requires CI, testing Android/desktop visually, and S1→S2 archived parity before production. Work remains Test-only.
