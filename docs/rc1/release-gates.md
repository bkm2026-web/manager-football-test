# Global RC 1 — release gates (2026-12-06)

Status: development candidate; production approval withheld.
Base: MF-3.0-Global-Beta5.zip, SHA-256 f404ac996ada02c1a578a75b942a10f6bb8dfbc020a416cdf7621b49b2387606. Git history unavailable. Node 22.16.0 (target Node 24).

| Gate | Result | Evidence / next action |
|---|---|---|
| Static integrity and PWA inventory | PASS | 207/207, static.log |
| Global, engine, lineup, catalog, feedback unit subset | PASS | 67/67, unit.log |
| Heuristic localization audit | PASS (limited) | i18n.json; 628 marked nodes, zero candidates; not full translation |
| Full unit suite and Node 24 | NOT RUN | Run npm test in full checkout |
| Engine seasons | NOT RUN on RC1 | Beta5 reports retained; engine unchanged |
| Historic save migration | BLOCKED | Restore original Git history, run save-compatibility suite |
| Browser and PWA upgrade | NOT RUN | Run browser suite on permitted local server |
| Android installation/offline | NOT RUN | Test physical phone, airplane mode, update and rollback |
| Google OAuth and Drive | NOT RUN | Owner tests with synthetic separate career, no production data |
| English dynamic messages | OPEN | Manual English walkthrough, including negotiations and match events |
| Rural classification / real club name collisions | OPEN | Review catalog provenance and naming before public release |
| Promotion and relegation across successive seasons | OPEN | Exercise actual boundary transitions in expanded pyramid |
| Commercial name and store approval | OPEN | Owner verifies name availability, privacy and store requirements |
| Deployment and tag | NOT RUN | Owner approval required; no upload or merge performed |

## Manual acceptance

Export backups before updating. In a separate test profile, create English and Romanian careers, including England D6 and Romania D4. Verify language and currency changes, local save/reopen, offline relaunch, profile export, season rollover, promotion/relegation and update from the previous production version. Verify old careers remain intact. Test Drive on two owner-controlled devices using synthetic saves, including divergent copies. Record exact build and device/browser details. Do not clear existing user storage to force an update. Use the rollback process in ../development.md if any gate fails.

## Suggested store copy (draft, not submitted)

**MF – Football World** — Start small. Dream big. Conquer the world.

Build your own fictional football club, manage your squad and finances, and rise through the leagues. Explore 79 playable associations and an expanded catalog of 174 leagues. Play solo, develop your academy and track your career milestones. Offline play after initial setup. English and Romanian interface options; English localization is still being completed in this candidate.
