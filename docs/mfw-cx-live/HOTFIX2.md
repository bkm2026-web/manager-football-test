# MFW CX5 Hotfix 2 - Player information density

TEST only. Base: b24d14110b6921c0b27c6e165aaf93d0c67f2bdf.

Shared CSS rules target native player cards, rows, OVR, profile identity and facts, readiness, training, dynamics, offers, contract renewals, scouting, negotiation desk, U20, registration, match contributions, lineups and substitutes. Passive padding reduced; tested separate actions retain 44px height. Pitch tokens retain native spatial sizing. No font reduction, no gameplay or save changes. Landscape-only and Hotfix 1 retained.

QA: 8/8 isolated Chromium viewport/language fixtures (4 dimensions, RO/EN document language), click/select/checkbox checks, four changed asset hashes, inventory signature and worker syntax. These are representative DOM fixtures, not a full-game regression or translation check. 78 PWA resources, 74 unchanged inventory hashes. Real device, eight themes and native PWA acceptance pending. No production changes. Export JSON before acceptance; do not clear site data. Rollback by reverting the coherent commit.
