# RC7 production validation

Decision: NO-GO. Base: supplied RC6 ZIP, without Git history. Node 22.16.0 (target 24).

- Static integrity: 207/207 PASS; selected unit tests: 74/74 PASS (unit.tap).
- Original supplied 2.9.5 archive migration: two synthetic careers, Romania and England, seed 2917, accessible difficulty, after one step; parse, validate, migrate, pack and parse again; selected fingerprints identical (migration.log). This does not cover all historical versions or actual browser persistence.
- Static localization heuristic: 628 marked nodes, zero candidates; dynamic coverage remains open.
- Browser suite attempted: blocked by missing playwright-core; no browser test executed successfully.
- Geographic gates remain FAIL: 228 reused locality entries and 152 uncertain rural classifications. No new geographic data supplied.
- Full historical Git migration, full unit suite, Node 24, phone PWA, actual Drive, commercial clearance, dynamic English and end-to-end promotion remain open. No new full-season simulation in RC7; engine unchanged from RC6.
- No deployment. Owner approval required. Preserve browser storage and export backups before manual testing. See ../rc4/release-gates.md and ../development.md.

Reproduce original migration: extract js/engine.js from the original supplied ZIP to a separate file and run `node scripts/check-original-migration.mjs /path/to/original/engine.js`.
