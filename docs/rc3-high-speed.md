# MF 3.1 Seven Worlds RC3 - High-Speed Simulation

Base: supplied MF-3.1-Seven-Worlds-RC2.zip; SHA-256 `972f7b18198435cacf737e47ec45e123b82f0eca2b41dc3b051fb9bc612a1d30`. No Git history or production deployment.

## Implementation

- Cache only the immutable catalog league counts used by the schedule factor. Invalidate when switching legacy/expanded world modes. The custom career schedule rule is still evaluated each call; no change in dynamic finance or schedule formulas.
- Hoist deterministic injury and discipline event salts per team/match and parse the player ID once per participating player. Identical hash arithmetic and event probabilities. Use the existing REZ attribute directly for stamina instead of a generic single-element average.
- An alternative starting-XI loop was slower in the isolated benchmark and was reverted. Keep the original lineup algorithm, all competitions, player-level simulation, staff decisions, save data, editor, entitlements and UI modules. No skipped matches, altered RNG or new save keys.
- New release ID in both active entries and manifest; regenerated offline inventory.

## Evidence

Node 22.16.0. `npm run check:static`: 282/282. Final targeted regression run: 53/53 tests, including 3 new formula-equivalence tests, RC2 UI and coefficient tests, lineup, command centre, staff/economy, local activation, themes, office, match centre, legacy, living club and 4 mocked offline tests. Initial offline tests failed because the inventory had not yet been regenerated after the last engine edit; after regeneration all passed, and the complete 53-test selection was rerun successfully.

The native Node benchmark executes the actual serialized PRO worker body with a synchronous mock postMessage, not a physical browser worker. Same synthetic starting career Canada, seed 2917, Balanced policy and all staff modes automatic. One complete season, 15 steps, target reached in both builds. Baseline 9171.03 ms; candidate 7228.48 ms, 21.18% less wall time, a 1.269x speedup in this single paired run. Final serialized career SHA-256 identical in both builds: `79469f022e31448fefee00d6ae47ee9ada2b7df5615360daf34d860abb0c566f`. Includes result validation, excludes real browser messaging, UI and persistence. Timing can vary. Separate one-step VM run had identical state hash. Isolated schedule factor workload median 2967.77 ms vs 32.90 ms; this is a narrow microbenchmark, not a full simulation acceleration factor. The lineup microbenchmark was unchanged in the retained build. JSON logs are in `docs/rc3-benchmarks/`.

Reproduce from repository root with baseline engine extracted from RC2:

```
node scripts/benchmark-rc3.mjs /path/to/rc2/engine.js
node scripts/benchmark-rc3-step.mjs /path/to/rc2/engine.js
node scripts/benchmark-rc3-worker.mjs /path/to/rc2/engine.js 1
```

## Manual retest

Export your career first. Use the same starting save and device with all staff automatic, the same economy, and no outstanding manual decisions. Compare RC2 and RC3 for 1, 5 and 10 seasons, ideally three repetitions per build. Wait for save confirmation at the end. Record completed seasons, elapsed seconds, any interruptions, active economy and reserve, and final cash, trophies and squad. Compare identical starting conditions; do not compare different seasons or devices. Test one mixed and one manual decision and resume the original target. Confirm all seven themes, local activations, offline mode and old save loading still work.

Not validated here: real browser or phone performance, 5/10-season benchmark, 100/500-season stability, full suite, actual PWA upgrade, Google Drive, economic sustainability or international competitiveness across long careers. No claim of achieving the 30-second/10-season goal. Commercial licences and full RO/EN remain open.
