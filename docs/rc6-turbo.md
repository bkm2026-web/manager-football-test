# RC6 - Advanced Performance & Turbo Simulation (experimental)

The RC6 package used `MF-3.1-Seven-Worlds-RC5.zip` as its base. The production integration uses RC5 commit `68326d1` as its base and preserves its search aliases, England D6 save compatibility and accessibility fixes.

- Turbo checkbox (default on) in advanced long simulation. It reduces progress reporting from 250ms to 1000ms intervals, retains the first progress message, mandatory stops, result handling and original target on resume. Standard reporting remains available by unchecking it.
- Cache the base country economics catalog only, invalidated on world mode changes. The base function reads the custom count on each call; the pre-existing outer economics cache is unchanged. No formula, staffing bonus, save key or match rule change.
- Bump release ID and regenerate offline assets. No changes to protected legacy HTML or Drive config.

One paired native Node benchmark using actual serialized worker, synthetic Canada career, Balanced, seed 2917, full auto, 15 steps, 1 complete season: baseline 6261.23ms and candidate 5963.69ms (4.75% less elapsed time), identical result SHA256, 14 vs 5 progress messages. No actual browser message delivery, UI painting or final save latency included. Initial spread-based candidate was slower (6327.83 vs 5979.95ms); changed to explicit fields. Single runs are noisy; no established speed gain on phone or ten seasons. Both variants use same baseline career and the harness controls RNG. Mock worker test completes 10 seasons and stops on a manual decision, not a real 10-season benchmark.

The package passed 297 static checks and 22 of 23 targeted Node tests. Its MON-02 assertion expected demo-tier changes to remove individual unlocks. Production RC5 already tests that those unlocks persist, and that test passes after integration. The production candidate passed both RC6 unit tests and the mobile-sized Chromium simulation test, including the manual stop and resume. A paired benchmark against production RC5 returned the same final state and 14 vs 7 progress messages. Phone timing and real Drive are outside those checks.

Reproduce: `node scripts/benchmark-rc6-worker.mjs /path/to/rc5/js/engine.js 1 /path/to/rc5/js/mf-store.js`. For manual comparison export a save, restore the same starting state before each run, use same staff/profile and device, time 1/5/10 seasons including final save confirmation, compare standard vs turbo. Record interruptions, memory/heat where observable and repeat three times. Goal of 30 seconds for ten seasons not demonstrated.
