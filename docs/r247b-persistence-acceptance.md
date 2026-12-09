# R24.7B - persistence acceptance addendum

Scope: optional local storage representation and compatibility. This addendum supplements, does not replace, `docs/r247-acceptance.md` and the Basic 1.2 contract. No criteria are promoted to full acceptance on these tests alone.

| Criterion | Status retained | New evidence and remaining limits |
|---|---|---|
| B17 | P | Explicit compression/reversion; standard export exactly compatible with R24.7A engine; compact resume at minute 15 in isolated browser. Real PWA update mid-match and full historical migration suite still pending. |
| B18 | P | Existing three keys, exact-byte comparison and readback; conversion/restore/commit quota errors and retry; modeled 5 MiB quota. No serializable multi-tab transaction across browser processes. |
| B20 | N | Synthetic storage and real codec/DOM in injected Chromium; file navigation blocked, real origin quota/PWA/physical devices/CI not demonstrated. |
| B21 | P | Reused natural 25-season R24.7A checkpoint; lossless reduction 49.71% UTF-8 bytes; three copies fit modeled 5 MiB UTF-16 budget. Compression adds latency, still bounded by real browser quota and decoded-size limit; longer careers and IndexedDB evaluation remain. |
| B38 | P | Damaged compact envelope retained; invalid lengths/checksums/backreferences rejected; exact export for rollback; failed rollback due quota preserves confirmed compact bytes. Real concurrent tabs and old-code downgrade after opt-in not automatic. |
| B43 | D (targeted scope) | Compact commands retain parity, immediate receipt replay and retry after failed write. No persistent online deduplication. |
| B46 | P | No account/server, no new key, normal founding remains standard, existing saves read without migration; optional restore direct to compact, standard export. Update VM only; real PWA pending. |

Totals remain 15 D, 29 P, 2 N. O01-O12 online remain unvalidated. No change to sporting or economic rules. R24.7C next: calibrate sports and finances; R24.7D remaining Basic gaps; R24.8 acceptance after gates. If measured mobile storage or latency fails, prioritise a transactional IndexedDB adapter with an explicit copy-verify-switch migration before increasing history or global simulation.
