# FLOW-02C — regression repair

- Branch: Test only. Base FLOW-02B e929eb03e4a6bd79d087ea9b69ebbf520f3bb545.
- FLOW-02B push CI 49601280444: browser job 152744981508 succeeded; full regression job 152744982189 failed in two WLIVE-09A tests with `sportingDate is not defined`.
- Root cause: isolated test harness extracted career progression functions but omitted the actual UI date formatter introduced as a dependency in FLOW-02B. No demonstrated runtime defect.
- Repair commit c1d2c374dba50b9c067d8391ef6e656e6f6854ff loads the real formatter in that harness, retains existing assertions, and adds next-event date and season day-one assertions.
- All three WLIVE-09A tests passed against actual repository modules in an isolated JS harness before push (not the full Node/CI suite). No game assets, save schema, engine, PWA inventory or calendar policy changed.
- Next: verify full push CI on the latest Test head. Only after a green regression gate, evaluate enabling nationalBlockVersion:5 for newly created Test careers; keep existing saves unchanged until a safe season-boundary migration is designed and tested. Known late continental windows and AI fatigue isolation limitations remain. Physical Android/desktop PWA acceptance remains unverified. No production deployment.
