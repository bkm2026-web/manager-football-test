# WLIVE-12B.4A — qualification admission and chronological round scheduler

Base: eb8d15d4936a94d244debf33f9e6aec9820924a1. WLIVE-12B.3 integrated GitHub workflow 49579453125 succeeded. Test only.

## Implementation
- New staged pure scheduler `js/r24-interleaved-admission.js` reuses the actual career qualification and the existing WLIVE-12B.1 shared calendar. It does not activate a save policy or introduce a match engine.
- Requires complete, unique qualification from all 79 associations before admission; season one uses inaugural ratings, subsequent editions use the previous archived league/cup qualification. A managed club can be admitted to only one primary continental competition. Missing or invalid entries fail closed.
- Builds a chronological league/national/qualified continental round sequence with 3-day minimum separation, and rejects cursor jumps over unresolved earlier rounds. Rounds may be byes; it does not invent a fixture.
- Enumerates due AI-only continental rounds through an explicit settled day, in order, and excludes the managed bracket from the background path, avoiding duplicate ownership. Global and European super cup windows remain reserved until qualified.
- Existing runtime, UI, PWA inventory, save formats and career calendars unchanged. This module is deliberately not loaded by the current app until managed suspension, roster transfers, finance, and AI result persistence are integrated together.

## Verified
Three executable checks using the exact base repository JavaScript modules: inaugural admission across all associations and eight continental tournaments; actual AND seed 42 career advanced from season 1 to season 2, archived qualifications available before the first league fixture; 1,044 division/year/membership date cases. Scheduler verified against canonical pools, no mutation of the packed state, no skipped managed rounds, no future AI work or duplicate round dispatch, missing qualification rejection. Full CI for this commit pending.

## Next
WLIVE-12B.4B: attach the scheduler to a new opt-in calendar policy; add persistent continental bracket suspension and per-round AI settlement, preserve roster transfers and match/finance clock, validate saved round trips and season rollover. Only then change Next Match and activate the interleaved dates for new careers. Existing WLIVE-12B.3 and older saves unchanged. Production HOLD.
