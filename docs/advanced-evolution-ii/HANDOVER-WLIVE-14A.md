# Product Readiness 01 / WLIVE-14A — safe season-boundary calendar adoption

Base eb004b73ac1dc15658032798f7004dec9b15a57f. Test only.

## Implementation
- Eligible inaugural current careers without any synchronized calendar markers can adopt policy 5 only at a legally completed season boundary, with explicit confirmation through the existing Start season button. Cancellation leaves the slot unchanged; the player may export a backup before trying again. No new menu or engine.
- Archive the previous season under its original calendar before applying all five markers to the new season. Historical dates and results retain their original interpretation. Calendar, AI follow-on settlement, club historical validation and core fixture receipts use season-aware activation.
- Existing followon1 save envelope reused; older game versions cannot validate a migrated save with markers later than season 1. No migration of pre-inaugural or partially activated experimental saves. Native policy-5 careers remain unchanged. Plain domain season commands retain historical replay semantics.
- PWA suffix worldlive14a, 85 assets retained; previous inventory signature and changed asset hashes verified, new hashes generated, changed JS parsed, identical entry pages and valid manifest.

## Evidence
- Two focused tests against exact candidate modules passed in isolated JS: S1->S2 migration, S2->S3 full chronological season (43 commands, four AI follow-on rounds, six fixture receipts), separate S2->S3 adoption, exact historical archives and calendar views, save round-trips, single revision, quota failure and untouched neighboring slot, invalid activation rejection.
- WLIVE-13B CI run 49613439083: practical browser job passed, including actual founding; full regression failed on two obsolete contiguous-source assertions (GSCM-06B/C). Both now inspect the actual founder call and independently require the five expected policy options, including the calendar. Focused new assertions passed against the candidate UI; no economic-policy assertions removed.
- Browser regression added for migration cancellation and confirmation at 800x360 and 1366x768; not executed here. Full CI on this commit, installed-device behavior and deployment pending.

## Limits / next
Review latest CI before further release. Pre-inaugural and partial experimental saves deliberately excluded. Primary continental windows still occur late; projected AI domestic fatigue remains separate. These are retained limitations, not new features. No production modification. Next prioritize actual player experience and release readiness rather than additional subsystems.
