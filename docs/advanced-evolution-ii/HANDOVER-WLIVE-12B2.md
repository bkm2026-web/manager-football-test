# WLIVE-12B.2 — executable national cup block (explicit test opt-in)

Base: ad8f8d7b2296fda081e0a041128116d7df2501e3. Test branch only.

## Delivered
- First executable intermediate scheduling policy, explicitly enabled by createCurrent({..., inauguralWorldVersion:1, nationalBlockVersion:1}). Existing careers and normal new-career UI retain the legacy policy. No automatic migration or production activation.
- Managed league plays to day 205, pauses for national cup windows on days 209/213/217, then resumes from the same league round on day 221. League ends day 289; continental and global competitions remain after the league. This is a contiguous cup block, not yet individually interleaved cup rounds from the 12B.1 target planner.
- Canonical leagueDate and cupDate helpers are used for historical finance/club events, transfers, academy and competition views. New format mf-r25.10.44-nationalblock1 is accepted by the portable parser and local compression codec. Old formats and dates are retained.
- Existing next action opens the cup automatically when due and returns to the league when complete. Cup archive and fixture receipts preserve all seven national cup fixtures. The existing match engine, local session transaction, finance, eligibility and training modules remain authoritative.
- FLOW-01 CI found one failed dispatch inventory assertion (unclassified p.type; 516 other tests passed). The dynamic primary button is replaced by explicit cup-open/season branches. The actual targeted inventory test passed in the isolated runtime.

## Evidence
The two actual new regression test bodies ran with repository modules: shared calendar across 174 divisions, original and +1 membership variants, seasons 1/2/4 (1,044 scenarios); real AND seed 42 production-profile career using local session commits and a reopened slot, national cup entry/return, monotonic dates, finance watermark, archived rounds, unique fixture facts and S1-to-S2 rollover. Portable pack/unpack exact equality checked. PWA inventory regenerated and syntax checked. Full Node CI, physical Android/Desktop and actual Drive transfer of the opt-in format are not certified.

## Remaining
Complete a winning and losing cup path in additional countries; cover early cup exit, roster/energy/training continuity and cup-ready/live UI in browser. Then integrate individually interleaved rounds with persisted suspended cup state and no duplicate player snapshots; only activate after end-to-end migration and save checks. Existing 12B.1 shared window planner is still a separate pure contract. No claim of full-world interleaved play.
