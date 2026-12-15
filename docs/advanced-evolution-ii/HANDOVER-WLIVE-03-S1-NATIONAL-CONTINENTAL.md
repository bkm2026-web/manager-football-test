# WLIVE-03 — inaugural S1 national and continental cups

Date: 2026-12-15. Built upon 0a80a881f8c7c68d89a15239694df6dde2c524d4. Scope: Test only.

## S1 initial fixtures
- All 79 associations have a national cup knockout draw of 8 clubs across their domestic tiers, visible from Season 1 Day 1 and in subsequent seasons. In foreign countries the draw is reproducible per year and is read-only. The existing managed national cup stays authoritative: it retains its canonical seeded draw and is played interactively by the user after the league. The user's club is not simulated in an AI-only cup.
- Six confederation regions have inaugural competitions: Europe (Elite/Federation/Horizon), SA/NA/AF/AS/OC (regional). Initial places come from D1 catalog rating at game creation, with a universal one/two-slot policy based on D1 size. No nonexistent S0 standings.
- Initial full brackets, byes, participant lists and dates appear on day 1. As sporting time progresses, deterministically simulated AI matches are revealed round by round; future scores remain hidden. Europe Super Cup is drawn once its parent winners are known. Cup navigation includes Country selection and Global Calendar links. Simulated scores reuse the established light AI scoring helpers and knockout functions, not a separate user match engine.
- From S2 the prior canonical promotion/relegation and continental system retains the previous-season real standings and historical archive policy. No changes to club saves, match commands, finances or persisted ledgers. Displayed S1 AI projections are replayable by seed and differentiated from persistent native cup histories.

## Explicit limitations / next dependency
- Foreign domestic Cup winners are not yet integrated into the canonical S2 continental berth allocator (which currently relies on D1 places). That needs a separate versioned motor validation step including lower-league Cup winners and proper replacement/roll-down rules.
- S1 world competitions (Intercontinental and Club World) and globally persistent national cup archives are not in this patch.
- The manager's own National Cup continues after the regular season under its existing career rules. This change adds its schedule/draw visibility, not interleaved playable matches.
- This is a fixed, fictional but uniform global MFW qualification model, not actual UEFA/FIFA country-specific quota law.

## Validation
New regressions target all 79 national cups, 6 regions, unique participants, scoring dates, immutability and old API compatibility. Branch Test. PWA hashes to be regenerated. Await CI and device browser verification.
