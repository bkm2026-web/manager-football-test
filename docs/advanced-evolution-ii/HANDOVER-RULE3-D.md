# MFW — Rule of 3 D: global inventory and corrections

Test only. Exact parent 60a546a8290de009cd7359ecf043957f7c0b1577. Production HOLD. No additional sporting mechanics or save edition.

## C gate findings and correction

[Node job](https://github.com/bkm2026-web/manager-football-test/actions/runs/49031228522/job/150815447890): the three commercial tests passed, two historical R24.6 assertions failed. Old hard-coded 1500 reserve omitted payroll, and old market budget 0 treated the reserve as locked cash. Reproduced both on prior B source (AND reserve 1808, available cash/market budget 1500); this is not a sponsorship regression. Update both tests to independently calculate payroll and assert actual cash, advisory reserve, rejected over-budget investment, byte-identical unchanged source. Keep all tests in the workflow.

[Browser job](https://github.com/bkm2026-web/manager-football-test/actions/runs/49031228522/job/150815447703): timeout at sponsor modal launcher because the current Club workspace converts it into an inline page. Add stable sponsor section ID and exercise the real page tab; retain sign/cancel, exact revision, finance, format and slot isolation assertions. No change to rates or contract rules. Do not mark the original run PASS.

## Inventory (source-reviewed, current unified career unless noted)

| Surface | Count | Classification / handling |
|---|---:|---|
| Stadium, academy, training centre, medical | 3 visible tiers | Real new physical targets 1/3/5; historical 2/4 stay Medium with precise prior assets. D displays current contribution separately, and explicit historical note. |
| Coach, physio, scout | 3 purchasable | Vacant is state, not fourth tier. Staff priority 3 alternatives, coach specialist 3 candidates, medical 2 candidates. |
| Stadium services | 2 states | Building is status; no extra level. |
| Weekly programme | 3 | Custom is editable state; three presets use existing sessions. |
| Team/player intensity | 3 | Follow team is inheritance; recovery is safety response. |
| Match assistant | 3 | Auto/semi/manual; all existing modes preserved. |
| Tactical instructions | 3 each | Six controls each with three values. Formations and four positional duties are categories, not progression. |
| Scout information | 3 | Public profile plus two paid reports. Scout staffing has three levels. |
| Sponsors | 3 | One seasonal alternative; no forced upgrade. Actual receipts and separate scenario. |
| Academy XI selection | 2 | Quality/development alternatives. Training focuses are categories. |
| Management delegation | 2 states | Manual/delegated per task, not progression. |
| Contracts | 3 durations | Fee/wage percentages, bids, six-round negotiation protocol are transaction terms/steps, not upgrade tiers. No restriction on valid historic monetary values. |
| Competitions, clubs, countries, attributes, ages, OVR, XP, gains, standings | N/A | Football data, categories or limits, not tiers. |
| Appearance, themes, storage, languages, currencies, three slots | N/A | Preserve existing options, no fake hierarchy. |
| Legacy Living Club recovery illustration | 3 after D | Merge prior large/arena illustrations; exact seats and historic academy/training retained. The recovery shell's old economy and upgrade commands are not converted. |
| Legacy pre-unified/archive | Excluded from current gameplay certification | Source has explicit recovery=1 support entry; older sporting saves can be read/exported or finish a started match, subject to safe adoption. No silent rewrite or forced conversion. |
| Media and supporters | No new progression | Read actual inbox, reputation, supporters and attendance. No extra system. |

This is a scoped global source inventory, not an exhaustive audit of the old engine's every screen or all real devices. Navigation categories may exceed three; no fourth progression is justified by categories. No new menus, no removal of football choices. Current benefits and historical capacities displayed without hidden new upgrades.

## Checks and remaining gates

Isolated JS: parsed changed runtime sources, three recovery illustration bands, historical physical levels mapped consistently, exact historic snapshot and project target unchanged. Added current view checks across catalog associations (all facility/staff tiers, three sponsors, training choices, two paid scouting modes, no writes), preservation of football categories and legacy view tests. Expanded existing Campus RO/EN test to verify current capacity benefit. Exact GitHub Node and browser suites pending. PWA inventory reconstructed using prior validated hashes of 5 changed runtime assets; CI official regeneration and staging allowlist pending. Release 3.1-seven-worlds-rc8-master-integration-r11-3-r25.10.36-cx5-hotfix6-fa2-aeii1-dialogfix1-scoutfix1-aeii2a-aeii2b-rule3a-rule3b-rule3c-rule3d; signature e85f7a049fdadc7f5adef597876fe66e993f07da770eca1b99cc67d282721c40.

NEXT: exact CI/Pages for D, correct concrete failures; then broad compatibility/long-career economic audit (including all historic facility levels and installed device storage), physical Android/HTTPS/A01–A12/full .34 chain, explicit owner GO. No production release or global device certification. Do not clear site data.

## Exact verification — 12.12.2026

Runtime commit 1b07e400b27d4994f282302b2d24daacca5fa88c: [Test CI #49031945818](https://github.com/bkm2026-web/manager-football-test/actions/runs/49031945818) SUCCESS, both jobs. Static 4/4; focused Node 76/76 (including all 79 initial association views), official PWA regeneration matched 78 assets, staging allowlist PASS, practical browser PASS including corrected commercial inline page. [Pages #49031948568](https://github.com/bkm2026-web/manager-football-test/actions/runs/49031948568) SUCCESS. The failed historical C run remains recorded as failed; D fixes validated. No Android/device certification. See HANDOVER-RULE3-VALIDATION.md for next audit.
