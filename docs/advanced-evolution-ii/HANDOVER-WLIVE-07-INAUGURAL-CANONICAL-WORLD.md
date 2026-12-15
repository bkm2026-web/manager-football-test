# WLIVE-07 — canonical football world from the first season

Date: 2026-12-15. Test branch only. Base: WLIVE-06 (c4e32731).

## Delivered
- Production founding flow opts into a versioned inaugural world profile automatically, without a new user setting.
- S1: 79 national associations and all eight canonical continental tournaments qualify their existing clubs using initial catalog rating. A newly founded manager club earns future places via real league/cup results, not a fictional S0 or free initial invitation. S1 has no national Super Cup because no prior season exists.
- Initial continental draw, calendar, actual canonical match results and persistent archives use one competition engine. No lightweight S1 continental projection for this new profile. European Super Cup and annual six-champion Intercontinental begin in S1. The first 32-team Club World is S4, then every four continental editions.
- From S2, qualification uses prior archived D1 standings and cup results, with the established cup-berth policy. The world calendar retains the canonical continental schedule in S1 and avoids duplicate domestic events. Initial rating is shown instead of a previous-season label; no S0 is invented.
- Older saves and legacy engine construction retain their existing governance boundaries and replay rules. The production-only profile is validated with exact governance markers; no retrospective recalculation.

## Validation
- WLIVE-06 CI and Pages publication confirmed successful.
- Prior session executed the same production engine patch with global economy/capital profile, AND seed 42. S1 opening: 321 distinct continental entrants; all 8 opening draws preserved in canonical results; 9 continental records including European Super Cup; inaugural Intercontinental 6 entrants and 5 matches; S2 sources from S1.
- Actual S1-S4 annual Intercontinental completed. S4 Club World: 32 clubs, eight groups, 63 matches; calendar stays within each 365-day season; successful pack/unpack after every rollover through S5. Existing legacy creation round trip and read-only views verified.
- JS syntax checks passed for engine and UI; four regression tests added; PWA inventory rebuilt against verified original hashes. Full WLIVE-07 GitHub CI and Android/Desktop visual UAT not yet confirmed.

## Boundaries
- Activation applies only to newly founded careers in the current production flow. Existing careers are not re-seeded. A new-profile save needs this build or later.
- Current canonical sporting engine still settles foreign AI events in established post-league batches; presentation reveals scores according to the existing settlement policy. Foreign national cups and supercups remain deterministic replay, not separately persisted archives.
- Next: canonical foreign domestic cup archive / trophy history and season timeline interleaving, with performance regression and mobile/desktop route verification.
