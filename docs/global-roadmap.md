# MF 3.0 — Global Edition

Base: `01affac186121a0795b3e7996ac035e4cb8b9e4e`. Candidate: `3.0-global-alpha1` (local, not deployed). Commercial name is provisional pending trademark checks.

## Global-01 — Alpha 1 (implemented)
- Rebrand the active entry pages, PWA manifest and home hero, retaining the MF icon and permanent paths.
- Require an explicit nation in new ordinary careers. Group all 79 existing associations by the game's six regions, with random nation selection. Keep the existing Romania-only Zero challenge unchanged for now.
- Preserve engine country names, club IDs, legacy keys, save schema, cloud configuration, catalogue and competition mechanics. No new backend, external services or monetization changes.

## Next milestones (proposed, not implemented)
1. Global-02: explicit translation keys and Romanian/English dictionaries; locale-independent IDs; language preference independent of saves. Translate the wizard, then core UI, messages and manual. Test both locales and offline. Preserve Romanian fallback.
2. Global-03: extract country configuration and legacy Romania adapters; remove new-career dependence on Romania without altering legacy save semantics. Test deterministic simulations across all playable associations before expanding.
3. Global-04: country-specific club display names using the licensed locality catalogue, preserving engine names and IDs. Check duplicates and regional authenticity. Expand selected pyramids only after calendar, promotion and economy tests.
4. Global-05: expand local economies and currencies (display-only conversion, explicit rates and rounding, unchanged canonical accounting). Validate wage, transfer and club finances over multiple seasons.
5. Global-06: From Village to World Champion, global founding challenge in each eligible bottom division; international challenges, world prestige and trophy history. Keep free sporting mechanics and avoid changing old achievement meaning.
6. Global-07: optional shareable records and worlds; portable imports with validation, no compulsory online account. Store listing, English marketing, localization of Spanish and Brazilian Portuguese next, beta feedback and staged release.

## Acceptance gates
- Static, unit, engine and browser/PWA checks from `docs/development.md` on a full Git checkout with prior versions available.
- New career wizard: no default country, all 79 options, six groups, random option, country changed after editing, legacy Romania Zero, back/cancel, normal and found careers.
- Save/export/import, existing slot IDs, offline upgrade, all entitlements and real Drive checks. No production merge/deployment without owner approval.
- Validate actual app installation on mobile and test with international players before release.

## Alpha 1 validation
Static: 183/183 PASS. Targeted Node tests: 3/3 PASS (catalog and two onboarding tests). Engine: Romania 1/1 seasons, 53 matches, seed 2917, no errors/warnings; remaining country runs interrupted. Full suite, browser and mobile tests not completed. Source archive does not include Git history; historical save checks require the original checkout. No deployment performed.
