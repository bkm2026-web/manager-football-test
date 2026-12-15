# WLIVE-12B.3 — three separated national cup rounds (test opt-in)

Base: 0679b79f115067345926f349df41e9e0eaf4273e. The base WLIVE-12B.2 completed full GitHub CI successfully. Test branch only.

## Implementation
- Explicit new-career policy nationalBlockVersion:2 (with inauguralWorldVersion:1); no default activation or migration. Version 1 and older careers retain their original dates.
- National Cup quarter-final day 209, semi-final day 237, final day 265; league rounds in between, league closes day 289. Continental/global events remain after the league. At least three days between reserved sporting dates.
- Suspend the cup after each round, keeping deterministic draw/RNG and cup-only player counters. Reconstruct the active cup roster from senior players on reentry, with no second persistent senior roster. Copy energy at transitions; existing registration windows close before cup windows.
- Next action returns to league after each played cup round and opens the next cup automatically at its due round. Eliminated clubs do not play fictitious user fixtures: later AI cup rounds settle only at their scheduled windows.
- Calendar/competition views retain completed cup rounds while league is active; receipt generation deduplicates results across suspended, resumed and archived states. Versioned format mf-r25.10.45-nationalinterleave2 supported by career parser and local codec.
- Fixed final report cursor at round==schedule length, keeping the date of the last real league fixture.

## Verified
Actual repository candidate modules in isolated JS runtime: 1,044 calendar cases (174 divisions, original and +1 membership, three seasons); full AND seed 42 career with three managed cup matches, 72 league fixtures and seven unique cup fixture receipts; full AND seed 43 career with quarter-final elimination, seven cup fixtures and later AI rounds; reopened saved slot at two suspended checkpoints in both careers, monotonic dates, finance watermark, S1 to S2. Portable round trip checked; source syntax and PWA asset inventory updated. Regression tests retained in tests/basic-current-worldlive-12b3.test.mjs. Full CI for this release, actual compressed/cloud roundtrip and Android/Desktop UAT remain unverified at publication.

## Boundaries and next
Keep the policy opt-in until integration is stable. No second match engine, new visible complexity tiers or changes to ordinary careers. Continental and global scheduling is not interleaved by this policy. Next WLIVE-12B.4: continental scheduler integration with qualification determined before first fixture, shared persistent state and chronological AI settlement; verify multi-competition conflicts, existing saves, real user progression, and rollover. Production HOLD.
