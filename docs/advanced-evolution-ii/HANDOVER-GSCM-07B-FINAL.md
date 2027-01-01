# GSCM-07B — Integrated economic and CX acceptance in Test
Date: 2026-12-14. Validated game commit 309d0340783ae5fbab9c7dc8bf5683dffa435c77, build gscm7a. This handover and evidence do not modify game runtime, save formats, PWA release or production.

## Acceptance evidence
- [Functional and browser CI](https://github.com/bkm2026-web/manager-football-test/actions/runs/49287309097): both jobs passed; 406 current-career + 19 retained legacy tests, zero failures, 79 cached asset digests. All practical browser steps passed, including new founding, R22 transition/recovery, actual service worker offline and update gate, Market actions, short dialogs, Campus, sponsor management, cross-profile transfer and mocked Google OAuth/Drive.
- [Long-run calibration](https://github.com/bkm2026-web/manager-football-test/actions/runs/49287309128): six completed 10-season paired cohorts (120 career-seasons).
- [Holdout calibration](https://github.com/bkm2026-web/manager-football-test/actions/runs/49287309118): five additional paired first seasons with seed 73 (10 career-seasons).
- [Machine-readable season-by-season evidence](gscm-07b-season-audit.json): all 65 paired rows extracted from the corresponding CI job logs, 130 career-seasons across both arms, no reported peak user/AI arrears, negative cash or zero user cash steps in either arm. No claim beyond these cohorts.
- Previous GSCM-07A transaction audit remains valid: [34 scenarios, 211 accepted commands](gscm-07a-transactions.json).

## Rule 70/30 — measured, not assumed
All 16 cross-theme browser profiles passed (eight themes, mobile and desktop, both languages). Mobile list/workspace area: 24/24 at least 70%, minimum 76%. Desktop visible player list + player detail pane union/workspace: 16/16 at least 70%, range 88.2–91.8%. Desktop list alone ranges 68–70%; 12/16 list-only observations below 70%. Combined useful area is the agreed measurement used by CX5, not a claim that every standalone list or every page occupies 70%. This is browser emulation rather than physical Android verification.

## Ten-season economy and sport
Opening-only baseline versus versioned recurring economy; same seed 42, corresponding scripted strategies, not necessarily identical realized decisions.

| Market / strategy | Closing cash EUR baseline → recurring | Purchases | Projects | Points per league match | Promotions / relegations |
|---|---:|---:|---:|---:|---:|
| AND steady | 91316 → 49541 | 0 → 0 | 0 → 0 | 0.944 → 0.844 | 0/0 → 0/0 |
| AND prudent | 24018 → 14317 | 3 → 1 | 6 → 5 | 1.098 → 1.119 | 1/1 → 0/0 |
| ROU steady | 120309 → 99381 | 0 → 0 | 0 → 0 | 1.275 → 1.179 | 1/0 → 0/0 |
| ROU prudent | 17661 → 35277 | 3 → 3 | 7 → 8 | 1.203 → 1.248 | 2/2 → 3/3 |
| CAN steady | 44006 → 61757 | 0 → 0 | 0 → 0 | 0.550 → 0.731 | 0/0 → 0/0 |
| CAN prudent | 2232 → 10439 | 1 → 1 | 4 → 5 | 0.644 → 0.650 | 0/0 → 0/0 |

ROU prudent won tier 4 in seasons 1, 3 and 7, but returned to tier 4 following season 10; CAN prudent finished ninth of nine and AND prudent sixth of nine, without promotion in the recurring arm. AND prudent first paid purchase only in season 5. CAN prudent minimum observed cash improved from EUR 2232 to 9074. ROU prudent spent EUR 121748 instead of 91835, while AND prudent spent EUR 31889 instead of 65025. These are playability signals, not proof of optimal economics. Seed 73 first-season holdout: NGA recurring finished nineteenth instead of sixth, despite one paid purchase; ROU won tier 4 without a purchase; ENG declined one purchase under the scripted reserve. Sporting results vary.

## Decision
Close GSCM technical acceptance on Test. Do not adjust frozen economy coefficients or add another sporting engine from a limited set of scripted careers. Do not manufacture a guaranteed promotion, forced user reserve or automatic cash injection. The prudent simulation attempts only paid expansion towards 21 players and infrastructure; it does not actively use free agents, academy promotion, contract optimization, roster replacements or tactical adaptation. The steady arm does not actively build the club. Both are legitimate reproducible economic probes, not a full model of a human manager's satisfaction.

## Next milestone: player-facing club progression
Use the existing manager dashboard/advisory, club and squad data to surface one relevant affordable growth action at a time (e.g. weak position + free agent or academy candidate; useful facility upgrade; recurring cost impact). Show projected sporting benefit as an estimate rather than guarantee, actual cash and contract terms from existing engine; no new parallel budgets, new navigation or mandatory reserve. Basic = recommended action; Medium = compare real alternatives; Advanced = optional context/projection. Keep 70/30 and single sporting engine, RO/EN, existing transaction validations. Evaluate actual improvement via appropriate UAT, not additional redundant calibration cycles.

## Remaining production gate
Ready for owner UAT on Test; not production-certified. Verify installed physical Android and desktop, real Google account/Drive synchronization and persistence, update from owner’s existing career (retain export backup), actual published test hosting and human playability. No production branch promotion or live financial terms changes in this audit.
