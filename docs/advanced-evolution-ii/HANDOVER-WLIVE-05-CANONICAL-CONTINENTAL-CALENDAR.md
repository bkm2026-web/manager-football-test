# WLIVE-05 — canonical continental calendar and live bracket visibility

Date: 2026-12-15. Test branch only. Base: WLIVE-04 (c205cf42).

## User-visible changes
- In governed continental editions (S2+ for a new career), all eight tournaments across six regions display confirmed entrants, exact initial pairings, byes, stage dates and qualification sources from the opening day.
- Reconstruct both legacy and seeded draw orders using the same seeds and sequence as the canonical engine. No second match engine or independently generated results.
- The global calendar uses the same cup read model: first-round match counts are confirmed, later slots are reserved. Selecting a foreign country no longer duplicates the managed association's national cup.
- Canonical AI continental records reveal rounds progressively while a managed sporting journey is active. The Super Cup does not reveal the parent winners before they are visible. If there are no remaining managed actions, the existing settlement transaction has completed and the complete canonical results are available before rollover.
- Romanian/English source labels distinguish a confirmed opening draw, staged results and completed records.
- Narrow ROUTECX-01 CSS assertion recognizes only the explicitly scoped chronology filter selectors in addition to the existing route marker. No visual CSS changes.

## Compatibility
No saved state fields, match simulation, qualification rules or historical archive format changed. Existing competitionCups APIs remain canonical; the user-facing competitionWorldCups read model and current continental timeline share the display policy.

## Validation performed
Executed the actual JavaScript career engine, catalog and dependencies in an isolated JS environment with AND seed 42, strong managed club:
- WLIVE-04 verification: 79 associations, 321 continental berths, 26 cup qualifiers without D1 rank.
- Eight opening draws, 321 distinct entrants by allocated slots, no premature scores, first-round calendar counts, no read mutation.
- Seven AI continental records: exact draw parity, zero premature rounds after domestic cup closure.
- Managed Federation draw matched actual engine participants; advanced into S3, validated all eight S2 archived draws and exact pack/unpack round trip.
- Syntax checked both changed JS files; scoped CSS assertion checked. New tests committed for CI.
- PWA inventory rebuilt from verified prior hashes and changed UTF-8 bytes.
- Full GitHub CI and Android/Desktop visual UAT not yet confirmed.

## Remaining dependencies
The current engine still settles AI-only cups after the domestic cup and exposes remaining completed results at settlement if there is no playable action to advance the clock. This is not a new fully interleaved sporting engine. S1 inaugural continental projections and legacy managed S1 participation are not yet unified. Annual intercontinental and periodic world-club competition start/qualification governance and foreign national Super Cups need separate milestones.
