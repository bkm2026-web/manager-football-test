# GSCM-06B — Versioned opening capital activation

Date 2026-12-14. Test only. Base 9bc7b471ca3aafb54d459bdd5d9f305c3d7dfb98.

## Change
The founding form now creates a current career with `globalCapitalVersion:1`. Founder cash and all domestic AI opening accounts use an immutable 79-association / 174-division / 2590-club snapshot derived from GSCM-01's existing formula and catalog. EUR amounts, no new configuration, no spending lock, no new sporting engine. Recurring cash flows, wages, grants, transfer prices and facilities retain their current rules. The headless createCurrent API defaults to legacy for fixtures and accepts the explicit version; the actual founder UI always supplies it. Explicit restart preserves the previous slot's policy; opening/importing/upgrading an existing unmarked career never adds the marker.

New envelope `mf-r25.10.41-gscm-capital1` has priority over earlier formats, validation requires a supported marker, Basic career and both founding day-1 accounts; founder balance origin is verified against the snapshot and AI account replay validates initial funds and transactions. Previous releases reject the new envelope. Export backups and keep updated clients; never overwrite a new career with an older client. Existing formats and save keys unchanged. IndexedDB and Google integration code unchanged. No production publication.

## Evidence
Five old/new runtime pairs AND/ROU/CAN/NGA/ENG, seed 42, exact unmarked old parent vs new at founding and first command; exact marked runtime normalized by removing only marker vs isolated GSCM-01 candidate; same-version pack/unpack at founding and after command, unknown marker and altered opening rejected, previous reader rejects new format. Results: [gscm-06b-capital-evidence.json](gscm-06b-capital-evidence.json). Seven changed cached assets verified against previous hashes and regenerated within 79-resource inventory; syntax checks passed. Added full table, runtime, old-byte-hash, slot restore/restart/compact and UI activation regression tests for CI. Full suite and native acceptance pending.

## Next
Review CI, especially GSCM-06A match modal/campus and 70/30. Test actual new career in browser and on installed device. Recurring GSCM-03 remains test-only; next introduce separate versioned recurring policy on new careers after reconciling opening payroll/operations with coefficients, verifying every transaction path (including loan, renewal, sponsor, academy, services, staff, project replay and foreign projection), and confirming all historic saves continue with original rules. Keep unmarked and capital-only careers unchanged. No mandatory reserve, no user selector. Production HOLD.
