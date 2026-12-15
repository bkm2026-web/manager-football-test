# WLIVE-09B — long-career storage and archive lookup

Base: WLIVE-09A (60e609ef). Test branch only.

- Current production formats .41/.42/.43 now use the existing bounded lossless DEFLATE codec rather than legacy LZ. Their portable and compact decoded byte budget is 32 MiB; legacy formats keep the 16 MiB compact budget. No sporting history is removed, no save envelope or competition rules change.
- Compact file import respects the larger encoded bound without raising the standard JSON limit. The current Google Drive path uses the appropriate decoded limit and can recompress older modern LZ snapshots; the 4 MiB cloud wire limit remains unchanged.
- Scoped record indexes replace repeated linear archive scans in validation and trophy/calendar reads. Reuse foreign catalog lookup within one validation pass; use direct season lookup for contiguous standings archives. No unchecked cross-revision cache.
- New regression tests cover codec boundaries, exact round-trip, corruption, file and cloud representations. The padded large-file cases are storage stress tests, not actual simulated 10/25/50/100-season careers.
- Added a resumable cumulative benchmark script with real checkpoints 1/5/10/25/50/100, save size, compression, exact round-trip, national archives and cloud eligibility.
- Full long-career runtime benchmark, Android/Desktop memory/latency and CI remain to be confirmed. Existing older builds cannot decode modern compact payloads above 16 MiB; export standard JSON or update the target build before transfer.

## Candidate verification before publication

WLIVE-09A full CI and Pages deployment passed. Tested the candidate's actual career, Pako and save/slot/Google modules in an isolated JS runtime using UTF-8 and plain-file host adapters (not actual browser or Google network calls).

- Modern .42 founding save with Romanian characters: portable 257,778 bytes, old compact 63,298 bytes, new DEFLATE 34,979 bytes (44.7% smaller). Old LZ restores identically, legacy encoder output unchanged; old modern LZ cloud snapshot recompresses losslessly.
- Synthetic padded valid save: 16,778,240 decoded bytes, 133,913 compact bytes; slot restore, exact portable bytes and local cloud snapshot generation verified. Corrupt checksum and oversized declared length rejected without altering confirmed slot.
- Exact 33,554,432 decoded bytes accepted (231,505 compact bytes in this deliberately compressible fixture). One extra byte rejected; compact plain-file import, oversized standard-file rejection, legacy-envelope limit and cloud payload validation verified.
- Real cumulative production-profile career AND seed 42 completed S1 and rolled into S2 in 34,875 ms in this runtime. Portable 462,054 bytes, old LZ 163,454 bytes, new DEFLATE 96,299 bytes (41.1% smaller). Exact pack/unpack, old-format restore, 78 foreign national cup archives, trophy/qualification/calendar parity with WLIVE-09A all passed.
- These measurements do not certify 10/25/50/100-season careers, browser device memory or actual Drive upload. Long-career cumulative checkpoint script remains the gate for those targets; full Node CI and Pages deployment must be checked for WLIVE-09B.
