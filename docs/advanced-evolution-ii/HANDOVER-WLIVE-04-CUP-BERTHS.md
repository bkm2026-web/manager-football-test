# WLIVE-04 — versioned national cup entitlement

Date: 2026-12-15. Test branch only. Base: WLIVE-03 (4c1e30d).

## User-visible changes
- A completed national cup edition can qualify its actual winner into the following continental edition. All 79 associations share the same allocation policy for equivalent competition structures.
- Europe: Elite league positions first, one Federation place for the cup winner if not already in Elite, then remaining Federation and Horizon places roll down through D1.
- Other regions: preserve the league champion's place; reserve the second regional place for the cup winner when the country's existing quota has two places. One-place associations retain league-champion priority.
- Lower-tier winners can be selected; their missing D1 rank is not invented. Confirmed berths and entrant qualification labels use the same allocator. No duplicate places or extra quota.
- Foreign national cups replay the identical seed, draw and score function already displayed by WLIVE-03. No results are disclosed for an unfinished source cup in the current season.

## Save safety
- Optional `worldCupBerthsFromSeason` is set atomically at the first qualifying season rollover; historical editions keep their original league-only foreign eligibility. Existing saves without the field still validate under the old policy.
- Both managed and AI-only continental archive validation check the correct edition and exact berth source; lower-tier foreign entrants are checked against the catalog and allocated berth.
- No changes to match simulation, user fixtures, promotions, finances or existing archives. Old app builds should be updated before importing a save containing newly governed competition records.

## Validation
- New regression suite: all countries, quotas, no duplicates, lower-tier winner, confirmed standings, old save validation, new archive round-trip, historical edition stability.
- Existing regression and PWA inventory checks run in GitHub Actions. Local full runtime and Android/desktop browser UAT not performed from this environment; await CI before promotion.

## Next
- Make S2+ canonical continental draws visible from the first day, with staged real results and consistent calendars.
- S1 world competitions and durable global national cup archives remain separate dependencies. The manager's own domestic cups retain existing playable scheduling.
