# RC5 geographic completion preparation (NO-GO)
Base: supplied RC4 archive; runtime release stays RC4. No catalog, save or engine changes.
The read-only planner inventories 228 shared locality entries and 152 rural-status pending rows. It can propose distinct GeoNames IDs and names within each association using locally supplied extracts; population 1–5000 and PPL are a screening heuristic, not official rural status. Every proposal needs manual review and integration before release. Network access to the GeoNames extract was unavailable, so zero actual replacements were proposed.

Usage from project root:

    python3 scripts/plan-geographic-completion.py --extract /path/cities500.zip --date YYYY-MM-DD --output docs/rc5/proposals.json

Repeat --extract for individual country archives (especially DZ, EG, FJ, KR, SA, NG, SB). Source archive digests and row provenance appear in the report. Source: https://download.geonames.org/export/dump/ (CC BY 4.0). Review country/region, administrative classification, labels, collisions and saved-career impact before applying. Do not clear the existing release gates.

Tests: synthetic candidate selection (duplicate IDs/names, wrong British region, population, missing inputs) passed; two existing catalog tests passed. No browser, device, migration or live Drive testing performed.
