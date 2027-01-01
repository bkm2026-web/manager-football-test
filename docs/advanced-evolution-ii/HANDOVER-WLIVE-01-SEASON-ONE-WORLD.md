# WLIVE-01 — world national league calendars from S1 day 1
Date: 2026-12-15. Based on Test ff063db347b5b65a7bdca6bd93e781eaf325578c.

## Confirmed original defect
At S1 the manager's league simulated matches but upper domestic divisions and foreign leagues were presented as membership only, until an advanced module activated or the season ended. Global calendar returned an empty list in S1 because it was incorrectly gated on continental tournament activation.

## Implemented
- All current-year national divisions (every catalog association and tier) return real match pairings, scheduled days and a computed live standings table from season 1 day 1. Before kickoff all 0-0 totals, no invented result; only simulated rounds become played as the sporting clock advances. User-controlled matches still come exclusively from their saved results. Projections are read-only and deterministic.
- An inactive home-association D1 and lower tiers use stable seeds that are also used at annual rollover. Foreign matches reuse the exact existing seeded simulator and archivable records. Historical archived standings remain untouched and no missing historic scores are backfilled.
- Uniform rules already in code apply to all associations: promotion/relegation via movementCount (up to 2, scaled by tier sizes); qualificationSlots uses D1 positions, with two slots per competition for >=12 D1 clubs, otherwise one, not country-specific regulations. The career association's European national cup winner occupies a Federations Cup slot without creating a bonus slot; duplicate slots flow down the D1 table. Places are provisional until season close and relevant cup results.
- Competition global timeline now exists for S1, showing sporting events from day 1. Each national division's Match view shows its actual rounds.

## Not included in this patch
S1 continental tournaments **are not newly played**. Canonical full continental governance starts in S2 with qualifiers based on S1 completed leagues/cup; an inaugural S1 continental edition needs a separate initial ranking/S0 seeding and archive migration. World calendar aggregates the managed league plus cup windows, while association and tier fixtures are available in their individual Match views. European and extra-European international tournaments remain knockout rather than group leagues. Avoid claiming all S1 world competitions are active.

## Validation / deployment
Added S1 all-association/tier test, simulation-advancement test and canonical read-only byte preservation. UI tested via Competition Center paths in existing CI. PWA revision and worker hash inventory updated separately. Working branch Test only; preserve backup before promotion. Need remote CI and long-season parity checks before main.
