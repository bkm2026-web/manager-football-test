# MFW — Rule of 3 final validation and balance

Test only; exact validated runtime 1b07e400b27d4994f282302b2d24daacca5fa88c. No runtime code, assets, save format, cache signature or economics modified in this commit. Production HOLD. No new gameplay.

## Confirmed D gate

[CI #49031945818](https://github.com/bkm2026-web/manager-football-test/actions/runs/49031945818): SUCCESS, 76/76 targeted Node tests, static 4/4, all 79 initial association views, official 78-asset PWA regeneration and staging allowlist, RO/EN practical browser suite. [Pages #49031948568](https://github.com/bkm2026-web/manager-football-test/actions/runs/49031948568): SUCCESS.

## Balance evidence — exact runtime, isolated V8

79 new-career views, seed 42. Under the existing illustrative scenario (current-demand attendance and half remaining league fixtures won), local highest in 0, attendance in 77, performance in 2; no ties. Home fixtures 8–32, initial attendance 250–400. This is a fixed scenario, not actual probability or a guarantee. Basic fixed floor is still higher; do not conclude Medium dominates all actual trajectories.

Controlled actual full AND season, seed 42, same club, default weekly programme and no investments or transfers. 16 league matches and national cup in each run, 43 commands per plan. Identical sporting state/history, teams, RNG and supporters at next season; rank 6, 388 supporters, zero debt. Actual outcomes:

| Plan | Fixed | Bonus | Closing cash |
|---|---:|---:|---:|
| Basic/local | 3168 | 0 | 49296 |
| Medium/attendance | 2568 | 687 | 49383 |
| Advanced/performance | 1668 | 625 | 48421 |

Actual Medium advantage EUR 87 vs Basic; Advanced underperformance in this seed. All three raw save roundtrips and ledger reconciliations exact. No rate change based on a single season.

Additional actual natural AND medium-policy pilot, seed 42: three completed seasons, 133 commands, 48 league matches, 4 managed cup matches, exact raw restore every season and yearly cash reconciliation. No artificial funds, roster boosts or outcomes. Year 1 cash 38917 (training 3, coach 1), year 2 cash 17288 (training 5), year 3 cash 18590 (medical 3), no observed arrears; lowest settled cash 9767. The prudent policy uses existing conservative outlook and 3-period reserve, not a new game rule. Short pilot only.

## Dedicated validation workflow

[Test - Rule of 3 final validation](../../.github/workflows/rule3-validation.yml) runs three natural current careers: AND/medium 50 seasons (checkpoints 10,25,50); ROU/basic 10; GIB/advanced 25. Same seed 42, different test policies/countries, not a controlled comparison of sponsor tiers. Preserve match commands and actual ledger; record cash, arrears, facility tiers, training load, sponsorship, bytes, timings, checksums; portable and compact checkpoints. No synthetic cash or hidden state edits. Each completed season written to an artifact log; failures retained. Separate historical jobs generate actual pre-A physical levels 1–5 and in-progress projects for each of the four facilities against exact prior commit bf0ec53489058b2b5edcd9d27c0537ab2d74c1d9, check byte-identical old saves, effects, upkeep, direct next tier and old projects. Archived S10/S25/S50 from .33 checked via current codec and three independent memory slots, corrupt/stale writes rejected. Broad npm test and storage model gate run unchanged.

Workflow runs on explicit validation script/workflow changes to Test or manual dispatch; no long audit on every unrelated UI commit. Runtime remains the exact D version. The long jobs and archived checks are scheduled by GitHub at push; no claim that S10/25/50 new careers, all historical levels, or full regression have passed until exact job results. The archived fixtures are older completed careers, not newly generated Rule-of-3 careers.

## Remaining release gate

Review all actual reports, especially debt, Basic viability, relative sponsor advantage and Advanced capex. Rate changes require explicit new policy/version handling to preserve past contract replay; do not rebalance retroactively. Device acceptance remains physical Android, HTTPS/PWA install/reload, A01–A12 and full .33→.34→current native migration chain with independent JSON exports. Synthetic storage is not actual quota or persistence. No clearing site data. Explicit owner GO required before production. NEXT: read exact validation run, fix concrete findings only, then physical acceptance.
