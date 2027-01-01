# Final Build — public beta acceptance

The supplied archive consolidated RC8 and the final corrections. The owner approved deploying MF 3.0 Global Final Build to GitHub Pages as a beta. The checks below track acceptance for a stable release. Geography: distinct localities and rural classification refinement are deferred to MF 3.1; no fabricated source data. Existing club identities remain unchanged. The English interface is not certified complete.

## Automated evidence from the supplied archive

Node 22.16.0; seed 2917; accessible difficulty for full-season audits. See the attached logs and JSON reports. Financial D6 audit: one completed season, opening balance EUR 349000, closing EUR 432820, zero overdraft and debt. League audit: 23 managed matches, rollover to season 2, unchanged club membership and league sizes, calendars verified. Separate AI settlement stress check: 69 sampled clubs from nine associations, two synthetic annual cycles (not full seasons). Default 500-cycle stress attempt timed out. Static 207/207; selected unit tests 24/24. The archive did not include a deployment or a rerun of historical migration tests. For the production import and its separate checks, see the [changelog](../../CHANGELOG.md).

## Required real-device checks before stable release

Use a separate test origin or browser profile, never overwrite production or clear its storage. Export a backup of each important career first. Use a copy of a real historical save and a free test slot. Record device, OS, browser, release, actual result and evidence.

1. Install on Android and iOS; open from the home screen and verify the layout.
2. Start a new English D6 career and a Romanian D4 career; play three matches each. Check the English interface including live match, transfers, finance and press.
3. Switch RO/EN and currency; save, close and reopen. Check roster, budget and next fixture.
4. After initial online resource preparation, enable airplane mode; reopen, play and save. Reconnect and verify persistence.
5. Import a real historical backup into a free test slot; compare club, roster, balance and next fixture to the source. Never replace the original.
6. On the same test origin, serve the previous build, save and export a test career; update to this build, verify the release and unchanged career. Interrupt a separate update and check the previous version remains playable.
7. On two owner-controlled test devices, verify Google Drive synchronization and preservation of divergent copies. Do not test with the only copy of a real career.
8. Record untranslated messages, errors and screenshots; redact private information. Run full CI on Node 24 with Git history and browser dependencies before stable approval. Verify actual promotion/relegation and commercial name clearance.

Only mark checks passed after observing results. The owner approves publication.
