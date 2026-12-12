# FA1 — G05/G06 desk review and read-only finance reconciliation
Date 2026-12-12. Candidate exact c22e0d93cb6df6c762ab8002096311b057814d18. Test/HF6 remains 3786990485dad095a5a1e379dee6ce1657613abf.
 
## Evidence and scope
Downloaded actual FA1 census artifact 16632203379 from [job 150750300997](https://github.com/bkm2026-web/manager-football-test/actions/runs/49010743672/job/150750300997). 16 samples: 8 routes x RO/EN, Compact theme, 844x390, current-career seed 42, season 1. This is a desk review of DOM descriptions, not fresh visual/browser execution. Descriptions truncate displayed information to 450 characters and actions to 30 unique labels. No claim of full semantic acceptance, all other views or actual physical-device input.
 
| Route | Page targets | Dialogs opened | Profile tabs | Sample content/use and unresolved coverage |
|---|---:|---:|---:|---|
| Home | 6 | 6 | 0 | Standings, objective, recent results, finances, squad; legitimate no match played. Need populated results and link destinations. |
| Match | 10 | 10 | 0 | Opponent, briefing, journey, tactics, preparation, simulation, XI, assistant, help. Simulation dialog is action-only, valid. Ready fixture only; live/half/full, drafts, simulation outcomes and lineup validation still open. |
| Squad | 8 | 40 | 144 | Team training, manager tools, overview/development; four player profile tabs: overview, attributes, development, contract; actual selected/revealed checks. Contract/captain/training transaction outcomes and other filters open. |
| Market | 6 | 38 | 96 | Budget/rules, analysis, profile overview, attributes, offers; fees and wages, optional reserve, disabled replacement actions. 9 menu labels observed, not all nine views exercised. Status-only active negotiation dialog warrants review (see below). |
| Finance | 12 | 2 | 0 | Cash, due, transactions, breakdown, optional reserve, scenario. Legitimate initial empty ledger. Read-only reconciliation below; populated ledger rendering/scroll still open. |
| Competitions | 0 | 2 | 0 | Actual chooser opened; 5 level and 4 view menu labels recorded. All levels, combinations, historical states still require full exercise. |
| Club | 10 | 14 | 0 | Facilities, projects/staff, U20 squad, league/history; no active projects and no historic season are meaningful empty states; action-only project/staff group valid. Identity, sponsors and other states not certified by census. |
| Inbox | 0 | 6 | 0 | Message info, transfer-window message, manager briefing; reading vs unresolved matter distinguished. Populated history and actual actions remain open. |
| Total | 52 | 118 | 240 | 410 overlapping observations, not 410 unique destinations. |
 
All route counts match across RO/EN. Every dialog opened and fit the sampled viewport; all 240 profile entries selected and revealed. Counts by content: page targets 18 text+action/32 text-only/2 action-only, dialogs 64/52/2, profile tabs 120/120/0. Total 202 text+action, 204 text-only, 4 action-only; no observation lacks text and enabled actions. No broken/review flags from structural harness. This does not establish that every destination is necessary.
 
### G06 review item, not confirmed defect
Both languages show Market dialog key `market:section:0` with only the sentence that advanced negotiations are active (75/76 characters), no actions/rows/visuals. Source js/r23-manager-ui.js market header creates an active status card, while inactive/available branch contains a real enable action. Consider a concise inline status for the active branch after visual and inactive-state review; preserve enable action and information. Do not remove or alter this runtime in this checkpoint. The generic `hasPageContent` admits SVG or disabled control elements; no false-positive empty destination reproduced in this sampled evidence. No change until reproduction.
 
## Finance verification, actual exports
Local Node 22.16.0 loaded exact staged FA1 engine/finance/calendar from artifact 16632740344. Actual synthetic pre-rollback exports artifact 16633630552 were hash verified before loading. For all three exports, independently summed every ledger entry from opening cash; tested unique IDs, ordered sporting day, integer amounts, nonnegative running cash, balance/available, current season income/expense, due date, wages, period net, reserve with arrears, recent entries, forecast closure and shortfall. Also ran actual finance validator and repacked to original exact bytes after all queries. Initial fixture created using exact census parameters and reconciled with displayed numbers. Results:
| Career | Current season | Revision | Entries | Opening EUR | Total income EUR | Total expense EUR | Balance EUR | Forecast closing EUR |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| S10 | 11 | 416 | 463 | 42000 | 309112 | 242632 | 108480 | 112916 |
| S25 | 26 | 1021 | 1157 | 42000 | 763716 | 608694 | 197022 | 200254 |
| S50 | 51 | 2025 | 2306 | 42000 | 1397784 | 1212179 | 227605 | 226413 |
| Initial | 1 | 0 | 0 | 26000 | 0 | 0 | 26000 | 27116 |
 
4/4 PASS, 3926 historical ledger entries reconciled, no save mutation. Initial displayed period income 1450, costs 1857 (=1500+357), net -407, forecast 26000+23400-22284=27116 match both languages. These are synthetic career values, not real financial data. Local browser loopback remains BLOCKED; this is engine read-only evidence, not proof of actual populated ledger rendering. G05/G06 semantic full and physical gates OPEN.
 
## CI state at checkpoint
49012238463 rollback FAIL at 90s before apply, touch job in progress; 49012419153 diagnostic pending; 49012813854 import failed on hidden native picker before first import, test correction integrated separately. Do not mark rollback, G03, native independent import or Android PASS until evidence. Keep FA1 immutable and Test unchanged. Production HOLD.

## Additional engine/session acceptance (local Node)
The exact FA1 stage was rehashed against CI artifact 16632740344 (82/82). Two deterministic synthetic ROU careers (seeds 42/73), three assistant modes (manual/semi/auto); standard representation for seed 42, compact for seed 73. Six scenarios PASS. Actual MFR23Career, MFR23Match, MFR23Slots and MFWLocalSession APIs with isolated in-memory adapters. Each successful command increments revision, repacks and reopens exact confirmed bytes; other two slots untouched. Ready→live (5 min)→45 half→90 report→next. Rapid full and stepped final journals and result rounds deep-equal without interventions. Valid manual halftime tactic and eligible substitution order persisted to final. Eleven rejected commands preserve all slot bytes: six attempted second kickoffs, duplicate XI, invalid prematch plan, assistant mode, live plan, and used player substitution. Engine/journal validation and result/score correspondence PASS. No physical UI, real IndexedDB or assistant-advice acceptance claim. Local reproducible script and JSON report delivered separately; do not mark complete Match Centre UI or A05 PASS.
 
## G03 touch stress evidence
[Job 150754034732](https://github.com/bkm2026-web/manager-football-test/actions/runs/49012238463/job/150754034732), artifact 16633597454. Actual JSON: 192 scenarios, 112 PASS_INPUT, 80 FAIL. 896 measured targets, 880 successful taps, all 896 below historical 44px rule, no measured text clip or document overflow signals, no pageErrors. 64 Club scenarios stopped after five successful rail tab taps at a not-visible target (its ID was not recorded before locator timeout; investigate rail actions, nested selectors, and visibility, not confirmed runtime defect). 16 Market scenarios at 800x360, 150% QA-only text scale, failed center hit for first Clubs tab; all languages/themes. This is a reproduced obstruction signal but cause not yet diagnosed; no physical exception. Do not ignore hidden controls or waive size checks.
