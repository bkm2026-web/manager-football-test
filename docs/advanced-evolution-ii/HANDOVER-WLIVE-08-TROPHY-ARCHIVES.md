# WLIVE-08 — club trophy record and compact foreign domestic archives

Date: 2026-12-15. Test branch only. Base: WLIVE-07 (a19b43f0).

## Delivered
- Each senior club profile in the Competition Center has a three-level trophy record: total in the collapsed summary, grouped competition totals, and expandable season results with final score/penalties or league points. Historical profiles use the selected season as the cutoff. The existing My Club legacy panel remains unchanged.
- Domestic league titles come only from completed tables; cup titles come only from winners in the existing world read model. Source labels distinguish saved archives and deterministic replay. No pre-career history or unplayed winners.
- For inaugural-world careers, the seasonal transaction persists the foreign domestic cup draw and compact score tuples for all 78 non-managed associations. National supercup records begin S2 when prior league/cup sources exist. Stored results are used by the cup views and future qualification lookups. The managed domestic competitions keep their existing canonical records.
- Older saves are readable without migration or fabricated records. Existing inaugural careers adopt the archive at their next rollover; earlier editions remain replayable. Legacy non-inaugural careers retain their original format/replay.

## Verification
- Actual JS engine: two completed seasons, all foreign national cups and supercups, 1,092 national cup matches and 78 supercup matches; 241 trophy checks (156 national cup, 78 supercup, 6 continental, 1 Intercontinental). Verified archive round-trip, read-only views, cutoff, malformed truncated archive rejection and pre-archive load. JS syntax and PWA inventory verified.
- CI regression tests added; full WLIVE-08 CI and Android/Desktop visual UAT not yet confirmed.

## Boundaries
- This persists established deterministic domestic AI results, not a new foreign match simulator. Archive validation checks known club identities, bracket shape, score/penalty constraints, supercup sources and contiguous seasons; it does not cryptographically attest sporting results.
- Foreign AI settlement remains post-league; full interleaved calendar and long-career storage/performance benchmark are next. No extra primary navigation or changes to the existing match engine.
