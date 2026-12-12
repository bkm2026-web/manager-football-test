# FA1 independent portable import evidence
2026-12-12. Candidate unchanged: c22e0d93cb6df6c762ab8002096311b057814d18. Test unchanged: 3786990485dad095a5a1e379dee6ce1657613abf.
 
Actual synthetic UI exports taken before failed rollback: run [49012238463](https://github.com/bkm2026-web/manager-football-test/actions/runs/49012238463), job 150754034697, artifact 16633630552. Staging artifact 16632740344. Both downloaded locally; all 164 staged file hashes and all three export hashes verified against CI reports.
 
Node v22.16.0 local actual FA1 C/S/L APIs with separate in-memory adapters: 6/6 restores, standard and compact; prepareCurrent idempotent, portable bytes/hash exact, other slots unchanged, malformed import rejected and overwrite rejected. Data:
| Slot | Season | Revision | Standard bytes | Compact bytes | SHA-256 |
|---|---:|---:|---:|---:|---|
| 1 S10 | 11 | 416 | 2040305 | 535532 | 84a46135969f76a3f70e0790ba7dfdfd458f8abcc146b4fc99774070c8352495 |
| 2 S25 | 26 | 1021 | 4758869 | 1266856 | 0574752d65302d15021b7e2f89200b3607d40fc15e3e9550213b37b546523819 |
| 3 S50 | 51 | 2025 | 9281699 | 2480980 | ec2c60392b66c9bd3b58daf1dd4d2bdce23e84dc5a447c5815c85245e0d2606e |
 
Native local attempt BLOCKED by Chromium ERR_BLOCKED_BY_ADMINISTRATOR on loopback; no bypass. New separate branch job uses actual prior artifact with read-only Actions permission; checks exact hashes and candidate, builds approved local allowlist, imports via UI into two disposable native profiles (standard/compact), checks other records and portable re-exports, offline reload and process restart. Not yet executed. Does not close physical A01, .33/.34 migration chain or rollback. The diagnostic run 49012419153 remains independent; avoid replacing pending run via same concurrency group. Production HOLD. No runtime changes or deployment.

## Independent native run 49012813854
- [Job 150755901431](https://github.com/bkm2026-web/manager-football-test/actions/runs/49012813854/job/150755901431): original source artifact download, all three hash checks, exact FA1 SHA and fresh native empty standard profile PASS. Then test timed out before first import: `Locator.select_option` on native `select.r251031-native-select[aria-hidden=true]` deliberately hidden by compactSelectors() in js/r23-manager-ui.js. No application import failure or data corruption demonstrated. Artifact 16633337021.
- New harness reads translated option text from the underlying select, clicks the adjacent visible picker trigger, selects the exact button inside the open picker dialog, verifies dialog closed and requested native value, then retains all original native import/byte/re-export/offline/restart assertions. No forced action or runtime modification. Retest required.

## Independent native run 49013221292
- [Job 150757226033](https://github.com/bkm2026-web/manager-football-test/actions/runs/49013221292/job/150757226033): exact export hashes and fresh empty native profile PASS again; picker opened, but exact accessible-name lookup for Standard timed out before import. Artifact 16632718923. The active option has CSS `.r251031-option[aria-pressed=true]::before{content:'✓ '}` (css/r23-manager.css line 1584), a plausible cause of the mismatch. New locator scopes to actual picker grid buttons and exact DOM label text, with real visible/enabled click and exact underlying select value. Captures option text, pressed state, pseudo-content and ARIA snapshot before selection. No forced action and no waived data assertions.

## Syntax regression in run 49013834565
[Job 150759169335](https://github.com/bkm2026-web/manager-football-test/actions/runs/49013834565/job/150759169335) stopped before any browser execution: unterminated Python string at line 92. A QA-side source transformation introduced duplicate trailing code due to replacement-string interpretation. This is our test authoring error, not a runtime/import failure. The corrected file is derived from the earlier syntax-valid 9cd2c43 revision, using a literal replacement callback and exact DOM text comparison by index (no regex). Normal visible click, picker closure and exact value and storage assertions retained. CI now runs py_compile before browser install and preserves preflight output. Retest required.
