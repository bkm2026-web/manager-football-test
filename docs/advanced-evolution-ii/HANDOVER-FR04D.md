# FR04D — Sporting and Economic Engine Audit
Date 2026-12-13. Audited runtime c98cc4021da550bcfedd51bffd60ae8ceaf3a2c1. Test only. Documentation-only; production HOLD. This document records the previously executed FR04D audit; no repeated simulation.

## Prior evidence verified during FR04D
[Rule of 3 validation #49035858534](https://github.com/bkm2026-web/manager-football-test/actions/runs/49035858534) ran 85 natural seasons, 1,540 league and 105 managed cup matches, 3,925 commands; yearly portable and selected compact roundtrips, actual ledger/receipts and unique IDs passed. Retrieved the individual job logs and parsed every season JSON row.
Compared Git trees and cumulative diff 0d8e9b84c794a887551bfe02fafc02c50e8d6d2a...c98cc4021da550bcfedd51bffd60ae8ceaf3a2c1: match kernel, catalog, calendar, market, squad, competition, core and codec blobs identical. Career export gained optional pending-cost outlook; finance/club changed read-only advisory forecasts and supporter/receipt observations. No economic rate, historical settlement or match command change in that diff.

| Prior policy/country (seed 42) | Seasons | Division throughout | Best rank | Final rank | Final cash EUR | Peak arrears EUR | Final fans |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [Basic / ROU](https://github.com/bkm2026-web/manager-football-test/actions/runs/49035858534/job/150830419523) | 10 | 4 | 5 | 12 | 116517 | 0 | 358 |
| [Medium prudent / AND](https://github.com/bkm2026-web/manager-football-test/actions/runs/49035858534/job/150830419589) | 50 | 2 | 3 | 8 | 58029 | 0 | 52 |
| [Advanced aggressive / GIB](https://github.com/bkm2026-web/manager-football-test/actions/runs/49035858534/job/150830419529) | 25 | 1 | 6 | 11 | 0 | 83430 | 50 |

GIB debt began season 7, final levels stadium/academy/training/medical 3, coach 3, physio 2, scout/services 1. No titles; all retained original division; GIB already in top division. Previous long runner did not actively recruit or promote user juniors. Different countries/policies cannot establish impossibility of promotion or comparative optimality. Deteriorating supporters and static divisional progress are calibration signals, not demonstrated engine defects.

## Paired audit executed during FR04D on exact source
Nine fixed-commit JS modules loaded via isolated V8 CommonJS loader. Same packed starting state: AND, seed 42, QA / FR04D Control, color #15803d, tier 2, nine clubs, EUR 42000, ability 35. No synthetic cash, attributes, results or extra wins. Both signed local sponsor, enabled lineup delegation and played all league/cup fixtures with current full-match mode, then rolled over to S2.

Active policy: promote highest current OVR eligible junior (r23:club:a11, OVR 37). Pick domestic club purchase canBuy, listed cost <=10000, positive OVR improvement against lowest starting player in role; sort improvement descending, cost ascending. Negotiated actual purchase AND:2:1:p14 (OVR 48, +16 OVR vs reference), expand, 3-year term, quoted fee floor and 100% initial wage offer; follow existing counter rounds to agreement. Purchase fee EUR 4590, recurring wage EUR 25. Confirm only if projected lowest cash >=2x recommended reserve via financeOutlook(candidate,true). Same voluntary guard for junior promotion, training order EUR 7500 and coach order EUR 2000, completed on days 64 and 15. Check buyer cash, seller AI cash and contract wage before continuing.

Both follow ready -> kickoff full or bye -> next; open eligible cup when league complete; ready/live/report use cup-kickoff/cup-advance/cup-next, then season rollover. Observe finance on each settled loop, assert nonnegative cash and arrears, ledger opening+entries equals closing, unique ledger IDs, nonnegative AI funds, exact pack/unpack/pack. All managed matches observed spatialVersion 1. All assertions passed.

| Newly executed result (one season each) | No recruitment | Active prudent |
| --- | ---: | ---: |
| Starting ability | 35 | 35 |
| Ability after opening decisions | 35 | 37 |
| Final league rank / 9 | 8 | 5 |
| Points | 11 | 20 |
| Goals for / against | 17 / 26 | 18 / 23 |
| Closing ability after rollover | 38 | 40 |
| Closing cash EUR | 48716 | 34298 |
| Minimum observed cash EUR | 42000 | 27910 |
| Peak arrears EUR | 0 | 0 |
| Closing supporters | 306 | 388 |
| League / managed cup matches | 16 / 2 | 16 / 2 |
| Commands | 44 | 51 |
| AI deals / user deals | 2 / 0 | 2 / 1 |
| AI graduates observed | 0 | 0 |

2 seasons, 36 matches, 95 commands, PASS. Source-only V8 elapsed ~14.3s each (not a device performance benchmark). No new divisional promotions or AI graduates in this one-year scenario. Earlier dedicated regressions cover graduates. Active performance improved by 9 points/3 places, but closing cash was EUR 14418 lower. This is a policy bundle, not causal contribution of each individual action; closing cash is not profit or a guaranteed outcome.

## Decision
No demonstrated rule/settlement bug requiring a runtime patch. Retain the single engine and maximum three complexity levels. Do not force promotions, add subsidies/cash caps or change rates retroactively. Financial risk warnings account for pending upkeep; the user may deliberately spend full cash. Further calibration, if justified, requires multiple seeds with active recruitment/development and recovery policies, explicit promotion frequency, AI liquidity, supporter decline and player quality measures. No new broad suite, gameplay, save schema, rates or PWA asset change. Historical long trajectories are prior-version evidence; new paired run is not proof of long-term balance across all associations or eventual promotion. Physical device acceptance open.
