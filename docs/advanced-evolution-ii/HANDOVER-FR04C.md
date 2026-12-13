# FR04C — Career continuity and Google acceptance, pass 1
Date 2026-12-13; base 23a6b939034c9898e4bead1aee8e0c977ef1eb64; Test only; production HOLD.

## Verified baseline
- FR03C.1 workflow [49133945967](https://github.com/bkm2026-web/manager-football-test/actions/runs/49133945967) and FR04A [49134393282](https://github.com/bkm2026-web/manager-football-test/actions/runs/49134393282) completed successfully, including actual entry UI/mock OAuth and independent native IndexedDB profiles with mock Drive; FR02D long-career portable audit and full regression also passed. FR04B Pages deployment succeeded; its advanced workflow [49135235180](https://github.com/bkm2026-web/manager-football-test/actions/runs/49135235180) was in progress at review.
- A syntactically configured OAuth Web client ID exists in repository; actual authorized origins, consent access, Drive API configuration and real account session cannot be inferred. No credential collection. No real OAuth session was performed.

## Concrete fix
One malformed individual snapshot metadata row previously rejected the entire Drive list. Isolate rows rejected by the existing metadata validator, retain valid rows across pages, report omitted count RO/EN without deleting anything. Duplicate IDs, incomplete search, invalid page tokens, repeating pages and bounded ten-page limit still fail closed. No payload integrity check weakened; corrupt media remains blocked; skipped rows cannot be selected or downloaded through the verified list. For clarity distinguish backups by originating slot and exact UTC creation time. No automatic upload, merge, overwrite or deletion; existing manual confirmation, outgoing read-back backup and transactional CAS retained. The bounded list of up to ten API pages and 4 MiB multipart/16 MiB decoded cloud limits are unchanged; larger files use local JSON export. Do not claim unlimited cloud retention/listing.

## Validation
Exact new mock transport test executed with source module, mock response/URLSearchParams/abort: valid two-page listing, invalid metadata isolated, corrupt metadata row not downloadable, valid row downloadable with size/digest checks, incomplete and duplicate listings rejected, invalid-only list and session reset. PASS. Updated existing FR02D Chromium test to inject invalid row, verify warning and unselectability, and verify warning clears on refresh, while retaining byte-equality and reconciliation tests. New actual Chromium/Node CI pending; no new suite. JS parse and existing/changed PWA digests verified, 79 assets, new signature 722eeeeb39c3d5219380371eebd313a61198b9ef56c1f4c7bcc5caa488e72e7f; index/start identical.

## Real acceptance — required before production
Use a disposable career and the actual deployed Test HTTPS origin (not an assumed domain). Check Google Cloud OAuth Web client's exact authorized JavaScript origin, Drive API, and consent screen/test-user permission. User must authorize on device; no passwords, tokens or access to personal account are requested in chat.
1. Desktop: open MFW entry, choose Google, connect, verify access, select occupied disposable slot, back up; expect verified upload. Note club, season, sporting day and revision; retain local export.
2. Android installed PWA: open same origin, authorize same account, list backups, restore into empty slot; verify club/day/revision and progress. Play/advance one decision, upload new verified copy.
3. Desktop: list new copy, compare occupied slot, explicitly use Drive copy; ensure outgoing local backup verified first, previous local copy retained, unrelated slot unchanged. Reload both devices; verify progress and offline local play. Test account switch and denied consent on disposable account; verify local play remains accessible.
4. Record only non-sensitive observations and PASS/FAIL, no credentials. Actual Google OAuth, physical Android and cross-device real transfer remain NOT RUN. Automated tests are not proof of Google consent/origin configuration.

NEXT: inspect FR04B/C CI, remediate observed failures, obtain live acceptance before production; proceed with FR04D sporting/economic audit independently. No production changes.
