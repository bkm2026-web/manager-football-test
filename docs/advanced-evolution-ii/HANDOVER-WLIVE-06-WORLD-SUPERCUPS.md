# WLIVE-06 — world tournaments and national supercups

Date: 2026-12-15. Test branch only. Base: WLIVE-05 (d81c0014).

## User-visible changes
- National Super Cups for all 79 associations, starting with the second season when the previous D1 archive and national cup source exist. The champion meets the cup winner, or the league runner-up when one club wins both. Foreign supercups use deterministic AI replay; the managed association retains its canonical playable/persistent competition.
- Country-specific global chronology contains the selected country's national cup and supercup, never duplicates the manager's domestic competitions. The supercup is on day 1; foreign results are revealed after the sporting date.
- World qualification and brackets use the existing canonical six continental champions (annual Intercontinental) and 32-team, four-edition Club World qualification. The calendar reserves windows before the qualifiers are known; confirmed teams/draws are shown when qualification is visible. AI world results and group tables are progressively disclosed by sporting dates while managed actions remain.
- Romanian/English source labels and qualification explanations identify league champion, cup winner and challenger. No new UI menu, save schema, match engine, qualification quota or payment logic.

## Validation performed
- WLIVE-05 full GitHub CI and Pages publication passed.
- Executed the actual new JS career engine with AND seed 42, across S1-S4: all 78 foreign supercup pairs verified against previous league/cup results; six double-winner cases; no S1 invented supercup; deterministic replay; read-only views. The local association uses its existing canonical competition.
- Intercontinental: S3 opening and post-national-cup qualification remained hidden; archived six continental winners, five matches and S4 pack/unpack round trip verified.
- JS syntax checks passed for engine and UI; PWA hashes rebuilt from verified prior asset bytes.
- Added regression coverage for all above plus existing Club World saved fixtures (32 clubs, eight groups, no non-edition).
- Full WLIVE-06 CI and visual Android/Desktop UAT not yet confirmed.

## Known boundaries / next
- Foreign supercups use the established lightweight background scoring helper, not separately persisted records. Historical results replay deterministically and cannot change the user save.
- No new global tournament in S1/S2: inaugural S1 continental projections are not yet unified with the managed legacy competition, and the canonical annual Intercontinental begins S3 for newly created careers. The first 32-team Club World remains S5 (four canonical continental editions S2-S5), then every four editions.
- AI settlement still uses the established post-league transaction; remaining completed results are exposed at settlement if no managed action remains. True all-season interleaving is a separate motor milestone.
- Next: unify inaugural S1 continental qualification/results with the playable engine, then assess global season-one activation and performance/legacy-save migration.
