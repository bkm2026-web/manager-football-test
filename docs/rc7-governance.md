# MF 3.1 Seven Worlds RC7 - Intelligent Club Governance

The RC7 package used `MF-3.1-Seven-Worlds-RC6.zip` as its base. The production integration uses RC6 commit `7f87274` and preserves the published ranking search, England D6 save compatibility, bilingual Turbo control and existing entry URLs.

## Integrated components

- General director (`general`), physiotherapist (`fizio`), existing doctor (`medic`). The old hiring pool often selected only the first preferred role per delegated task, omitting the doctor. All new roles use the existing five-level salary and contract rules. The general director is a higher-responsibility salary role (1.12 multiplier before national scaling); physiotherapist uses the normal role multiplier. Existing division limits remain (max 2 in division 3+, 3 in division 2, 5 in division 1).
- For modern financial profiles, missing essential posts (doctor, general director, assistant, sporting director, financial director, physical trainer, contract negotiator) outrank complementary roles and promotions. Injury incidence raises medical priority. If an essential appointment is unaffordable, it remains vacant; financial and mandate checks are not bypassed. The older original profile retains its automatic hiring policy.
- Central review is shared by the browser engine and PRO worker. Automatic proposals are revalidated before execution, and strategic rules prevent optional hires while essential posts are vacant, protect necessary players from outgoing loans, and avoid renewing older low-rated reserves only when multiple stronger contracted replacements already cover their position. Financial/contract/transfer rules remain in force. User approvals remain mandatory; advisory reasons can accompany approval proposals. The internal rule engine provides basic coordination when no general director is hired.
- Director level affects sporting investment priority (0/3/3/6/9/15 points by level 0-5), succession look-ahead (1 season at level 0-1, 2 at 2-3, 3 at 4-5), and planned recruitment priority. High-level directors in ambitious/aggressive careers can consider scouted young prospects up to three rating points below a starter when a succession risk is documented and potential is at least four points higher. This is a bounded heuristic, not a fully solved 5-year optimization problem.
- Medical: existing doctor recovery curve 2/5/9/14/20%, new physiotherapist adds 1/2.5/4.5/7/10 percentage points, shared staff-only extra-recovery chance capped at 30%. The pre-existing medical facility contribution is separate. No deterministic injury prevention guarantee.
- Project governance: essential staff and urgent squad depth before new investments. Sporting facilities receive priority; excessive VIP/shop levels relative to sporting facilities are deferred in balanced/ambitious/aggressive profiles. The stadium can be prioritized if occupancy is high. Modern automatic dynamic mandates with automatic finances and projects can allocate up to 30/45/60/72% of the existing annual common spending cap to core sporting projects, limited to 15% of headroom and the existing shared cap, with existing allowance as the minimum. The expanded per-operation allowance applies only to training, academy, medical and scouting. It must pass reserve, cash, recurrent cost and two-year stress checks. Fixed and user approval mandates are not silently expanded. No money is created.
- Progress monitor in Club > Staff responsibilities and Club > Facilities > strategic plan. It shows essential vacancies, ranked hires/upgrades and affordability, project blockers, succession risks, actual squad/finance data, current annualized wage ratio versus last completed year's actual ratio, and a compact recent decision summary. Annual snapshots are stored in the career, including aggregate automatic decisions when available. Older missing seasons are not fabricated; an imported completed season can be captured as the first baseline. The UI shows the last five records; the data remain in the save.
- Club Progress Index is experimental, not used to influence matches, spending, or entitlement. Equal mean of available scores: sporting score (70% normalized division, 30% current league position), financial score (50% net cash/reserve coverage, 50% wage ratio score), nominal XI strength, mean staff levels scaled to 100, academy level, average medical facility/doctor/physiotherapist/physical trainer levels, mean facility level/max, recorded club reputation. Each score is bounded to 0-100. Missing club reputation is excluded, not replaced with manager reputation. This is a transparent monitoring heuristic, not an objective scientific measure; individual components may decline despite aggregate improvement.

## Tests reported with the package

- 297/297 static project checks, including active release IDs, offline inventory and protected baseline assets.
- 41/41 targeted Node tests: RC2-RC7 changes, economic profile and protected capital, emergency squad depth, global ranking, UI preferences, office, service-worker simulation. Includes 3 RC7 tests covering priority, bounded project envelope, medical/director level effects, automatic veto, explicit approval/manual authority, and save round-trip. No claim that all test suites were run. The previously reported individual product activation regression in RC6 was not targeted by RC7.
- Supplied compressed career imported using its normal codec and migration; validation performed before/after real PRO worker execution with deterministic random seed 2917. No source save modified. The supplied career export is not included in this archive.

## Remaining acceptance checks

Long-run calibration across all five profiles, multiple countries and seeds, and 25/50/100-season runs remains open. Physical phone UX, offline install or upgrade on hardware, and Google Drive authentication require separate validation. The English dictionary covers the new static labels. Some dynamic messages remain Romanian. Existing recovery and financial enforcement continue to operate.

## Five-season acceptance run (actual exported career, seed 2917)

PASS: 5/5 completed seasons, 170 simulation steps, no manual pause or dismissal, validated final save. Runtime 57.705 seconds in Node.js; this is not a phone benchmark. Aggressive profile and full automation retained.

| Metric | Start (S10) | End (S15) |
|---|---:|---:|
| Capital EUR | 4,117,879 | 12,761,454 |
| Active squad value EUR | 22,851,000 | 44,419,000 |
| Nominal XI strength | 65.3 | 70.9 |
| Mean squad rating | 58.19 | 67.28 |
| Experimental progress index | 45.5 | 54.6 |
| Medical staff/facility index | 20 | 40 |
| Doctor level | 0 | 3 |
| General director level | 0 | 3 |
| Physiotherapist level | 0 | 2 |
| Training / scouting / medical facility | 1 / 1 / 1 | 2 / 2 / 2 |
| Stadium / VIP / academy | 1 / 4 / 1 | 3 / 4 / 1 |

S13 finished third in division 2 and promoted; S14 finished 16th in division 1 and relegated; S15 finished eighth in division 2. Academy remained at level 1; progress was not uniform. Staff and medical scores fell after the S14 peak and division change. This single trajectory verifies execution and demonstrates several improvements, not a statistically established advantage over RC6. Earlier experimental trials exposed priority conflicts (investment before essential hiring), which were fixed before this run. Aggregate run report provided separately, not bundled with game assets.
