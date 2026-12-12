# MFW — HANDOVER CURENT / FA2 | 2026-12-12

**TEST DEPLOYED · Advanced OPEN · Production HOLD.**
Repository: https://github.com/bkm2026-web/manager-football-test. This is the single current QA handover. Historical HANDOVER.md is unchanged and remains the source of acceptance history and criteria. No deployment, no Test merge, no force push, no site-data clearing, no gameplay expansion. Owner explicitly approved QA branch consolidation only.

## Branch policy
- Test (capital T): 3786990485dad095a5a1e379dee6ce1657613abf, stable published HOTFIX6.
- qa-final-acceptance-fa2: sole active QA/development/documentation branch. Exact validated-in-progress runtime reference 81d3c0998ac584c2d4d175cb130c16f535bb49d1.
- advanced-evolution-ii: e139315ebd61dbf8ce5006f213219f6b82f970d7, separate project with [open PR #1](https://github.com/bkm2026-web/manager-football-test/pull/1). Do not merge/delete it.
- Retired QA refs (remove only after confirming all heads are ancestors of consolidated branch):
  - qa-final-acceptance-pass1: c22e0d93cb6df6c762ab8002096311b057814d18
  - qa-final-staging-fa1: 59c38ab44b2d8a7f70b8a4984e1405fc158b0d9d
  - qa-fa1-independent-import: 0c3984790201075ea1769469ccd1735eb9b85b3d
  - qa-fa1-blocker-diagnostics: c99920955a9e9bd5e20344b6470d895902c2d944
  - qa-fa1-acceptance-register: c99920955a9e9bd5e20344b6470d895902c2d944
Consolidation uses real two-parent merge (FA2 and independent-import), preserving all original commits, plus five exact unique file blobs and this handover. No runtime changes. Historical workflows remain available for manual dispatch and old evidence; their old branch push filters become inactive after cleanup. Do not create another branch for every QA issue.

## Exact runtime identity
FA1 c22e0d93cb6df6c762ab8002096311b057814d18: release 3.1-seven-worlds-rc8-master-integration-r11-3-r25.10.36-cx5-hotfix6-fa1; signature ab8cc3d8f11dfe9c0fd81bf2593ea15ad9b52b2200a3eeaae728bd9c54cc29f7. Landscape focus restoration.
FA2 81d3c0998ac584c2d4d175cb130c16f535bb49d1: release 3.1-seven-worlds-rc8-master-integration-r11-3-r25.10.36-cx5-hotfix6-fa2; signature 33670062eca396a4e02f1977d644fe6f0a845347cbea4ccdb106636f49afe929. Section minimum 44px, scroll padding, existing Campus action included in shortcut, Market QA selector corrected. 78 assets, 73 inherited from FA1; six runtime files changed. No engine .25, sport career .33, economy, DEFLATE codec, IndexedDB .34 schema or gameplay changes. Three slots, one prior each, offline-first solo, RO/EN, eight themes, landscape-only.

## FA2 — latest verified CI snapshot
[Core/UI run 49017722943](https://github.com/bkm2026-web/manager-football-test/actions/runs/49017722943): all five jobs SUCCESS.
- [Core 150771703512](https://github.com/bkm2026-web/manager-football-test/actions/runs/49017722943/job/150771703512), artifact 16635516765: npm test, storage release gate, mature storage, worker VM twice (22 checks), generator/diff SUCCESS.
- [Browser model 150771703414](https://github.com/bkm2026-web/manager-football-test/actions/runs/49017722943/job/150771703414): 18/18 recovery, eight themes and mature calendar nav; model only.
- [Native .35→FA2 150771703402](https://github.com/bkm2026-web/manager-football-test/actions/runs/49017722943/job/150771703402): 10/10, exact current/prior records, three mature careers, single writer, offline command/restart/export/recovery.
- [Structural census 150771703249](https://github.com/bkm2026-web/manager-football-test/actions/runs/49017722943/job/150771703249): 52 page targets, 118 dialogs, 240 profile tabs, 16 samples, zero errors; manual semantic gate OPEN.
- [UI 150771703518](https://github.com/bkm2026-web/manager-football-test/actions/runs/49017722943/job/150771703518): SUCCESS status; inspect detailed counts before closing individual UI criteria.
[G03/G07 run 49017723066](https://github.com/bkm2026-web/manager-football-test/actions/runs/49017723066):
- [Staging 150771703541](https://github.com/bkm2026-web/manager-football-test/actions/runs/49017723066/job/150771703541): PASS 82 files, 78 assets, 63 links, 483/483 HTTP hashes, 24/24 exclusions; FA2 5200491 bytes (+338 vs FA1), exact six-file runtime delta; artifact 16635446103.
- [Rollback 150771703513](https://github.com/bkm2026-web/manager-football-test/actions/runs/49017723066/job/150771703513): PASS 17/17 native local; FA1→FA2→fresh coherent FA1 rollback, in-place reconnect PASS, restart fallback NOT_RUN, post-activation PASS, all confirmed current/prior records, exact exports, offline reload and process restart, recovery; artifact 16635880197.
- [Full touch 150771703379](https://github.com/bkm2026-web/manager-football-test/actions/runs/49017723066/job/150771703379): IN_PROGRESS at checkpoint, 192 cases expected.
- [Shortcuts/Campus 150771703594](https://github.com/bkm2026-web/manager-football-test/actions/runs/49017723066/job/150771703594): IN_PROGRESS, 96 cases expected.
These results refer to exact 81d3c0998ac584c2d4d175cb130c16f535bb49d1. The consolidation merge is QA/docs only; no automatic transfer of a PASS to modified runtime. Skip duplicate CI on this consolidation commit because all published runtime blobs remain identical; future runtime edits trigger active FA2 workflows.

## FA1 evidence archive
- [Core](https://github.com/bkm2026-web/manager-football-test/actions/runs/49010743672/job/150750300576): 297/297 Node, static 4/4, storage 3/3, 22 worker checks. [UI/G09](https://github.com/bkm2026-web/manager-football-test/actions/runs/49010743672/job/150750300848): strict 64/64 rotations and focus, 768 geometry, G09 4x17 PASS. FA1 G03 FAIL: [192 cases](https://github.com/bkm2026-web/manager-football-test/actions/runs/49016361986/job/150767333319) 1024/1024 taps, 1024 under44, 16 Market initial overlaps recovered by swipe; [shortcut](https://github.com/bkm2026-web/manager-football-test/actions/runs/49016361986/job/150767333507) 896/896 Club/Finance choices, 64 Campus tabs, 32 Market test selector failures, 32 missing Campus shortcut observations. FA2 designed to address these.
- [Native direct .33→FA1](https://github.com/bkm2026-web/manager-football-test/actions/runs/49015838304/job/150765620076) 10/10, all three directly migrated, no supplemental import, exact bytes and pointers; artifact 16633738879. [.35→FA1](https://github.com/bkm2026-web/manager-football-test/actions/runs/49010743672/job/150750300877) 10/10 and [HF6→FA1](https://github.com/bkm2026-web/manager-football-test/actions/runs/49011164816/job/150750541026) 10/10.
- [Independent UI import](https://github.com/bkm2026-web/manager-football-test/actions/runs/49015838304/job/150765620418) 6/6 in standard/compact and 6/6 identical reexports, offline restart, third successful run; artifact 16634462096.
- [FA1 rollback](https://github.com/bkm2026-web/manager-football-test/actions/runs/49015701879/job/150765174885) 17/17 PASS. Prior failure from QA server preconnection capturing stale stage; corrected selection per HTTP request. Artifact 16634093983.
- G05/G06: structural census 52/118/240, semantic review 410 observations. Local FA1 read-model tests: finance 3926 entries/4 careers, match 6/6 plus 11 invalid commands preserve bytes, competition 4/4 careers, 79 associations/174 divisions/2275 sampled league views/33724 rows/354894 played and 155018 unplayed observations/85 cup records/2259 cup fixtures/775 timeline rows. 18 archived views without invented scores. No save mutation. Not full UI acceptance. Scripts and reports also in previously delivered local handover bundle.
- Historical documents in docs/mfw-cx-live: FINAL-ACCEPTANCE-FA2.md; FINAL-ACCEPTANCE-BLOCKERS-FA1.md; FINAL-ACCEPTANCE-INDEPENDENT-IMPORT.md; FINAL-ACCEPTANCE-SEMANTIC-FA1.md; FINAL-ACCEPTANCE-G07-FA1.md; FINAL-ACCEPTANCE-ANDROID-FA1.md. All consolidated here; historical exact-SHA references remain valid after branch deletion.

## NEXT
1. Inspect detailed FA2 UI log and the two unfinished G03 jobs. Keep 44px rule and initial obstruction measurements; no physical exception. Diagnose actual runtime defects vs QA errors. If correction needed, continue on this same QA branch, new versioned release ID (FA3 etc.), regenerate official PWA inventory, verify exact SHA and affected CI; preserve previous commit links. No new QA branches.
2. Finish semantic UI acceptance across actual populated/empty states, all specified landscape sizes, RO/EN/eight themes, touch/keyboard, menu expanded/collapsed. Start/Manage/Storage; Home/Inbox; Match Centre ready/live/HT/final manual/semi/auto; Squad/profile/contracts/training; Market all subviews; Finance ledger; Competitions all levels/history; Club/Campus/identity/staff/U20/sponsors; Settings. No artificial new gameplay. hasPageContent false positive not confirmed.
3. On stable candidate rerun direct .33 and independent native import using exact candidate SHA/release. Historical .33 d7037f5e22c31369a65a25dced1a98c3ec490d5f and .35 f24f93ccbbdbcfde71e82afca5c65f0d9c70c778. Full A02 chain BLOCKED: exact .34 ZIP missing, required SHA256 3b28239772c177f24b85b4d6b5fe81872186d7cab7a444c902403c9ec51d7663. No substitute or fake chain.
4. Actual approved HTTPS staging/production origins, installed physical Android A01–A12, S50 device performance, enlarged text, touch and contrast, owner GO still mandatory. See FINAL-ACCEPTANCE-ANDROID-FA1.md. No clear site data. Export all three slots before/after, independent import, coherent fresh-release rollback; .33 rollback via portable import on separate profile/origin. Production HOLD.
5. Update this single handover on the same QA branch, retaining exact links and test limits. If no branch deletion capability, owner can delete only the five verified merged QA refs via GitHub branches page. Do not delete Test, the active QA branch or Advanced. Preserve CI artifacts (14-day retention) separately.

Resume instruction: "Preia MFW din HANDOVER-CURRENT.md. Verifică HEAD și CI, continuă de la NEXT în aceeași ramură QA. Nu modifica/publica Test sau Advanced fără aprobare explicită."
