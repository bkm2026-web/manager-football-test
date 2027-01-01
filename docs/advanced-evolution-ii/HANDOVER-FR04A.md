# FR04A — Functional audit, pass 1 (2026-12-13)

Repository bkm2026-web/manager-football-test. Branch Test only. Base ae8ac16bffb8822c7ecb3eb6fa1a91368641652e; runtime remains FR03C.1. No new game mechanics, release identifier, PWA inventory, save format, engine, OAuth, deployment configuration or branch changes.

## Verified evidence
- Base tree returned 5,302 entries, not truncated. Active package uses current static checks and basic-current tests; 63 basic-current test files were present (plus selected retained tests).
- CI for 4b8483b: [49133395589](https://github.com/bkm2026-web/manager-football-test/actions/runs/49133395589), both jobs completed successfully. Full regression, retained club tests, AX15 read-only performance, FR02 portable audit, staging inventory, mock Google connection and transfer, storage/install, real service worker offline/update, performance, Campus2, dialogues, growth, scouting, medical, stadium, three sporting/commercial/campus tiers, landscape and bounded CX matrix all passed. This is predecessor evidence, not proof for later commits.
- FR03C.1 Pages deployment [49133944126](https://github.com/bkm2026-web/manager-football-test/actions/runs/49133944126) succeeded; its advanced CI [49133945967](https://github.com/bkm2026-web/manager-football-test/actions/runs/49133945967) was still in progress at review.
- Source scan on exact base: 68 literal career actions expanded to 77 unique commands across seven dynamic expressions; 17 Competition Center actions. All have a matching explicit dispatcher case. The old FR01B test ignored non-literal button arguments and accepted arbitrary string mentions as evidence. That was a coverage flaw, not a proven broken gameplay button.

## Change
Strengthen existing tests/basic-current-fr01-actions.test.mjs: verify literal and dynamic action families, entry routes, exact dispatch branches and Competition Center actions; require classification of unfamiliar dynamic expressions. Preserve existing context/focus tests. No broad new test suite. Expected current counts: 77 and 17. Source inventory evaluated against base using connector scripting; actual Node execution and consolidated CI on this commit are pending. Run locally with node --test tests/basic-current-fr01-actions.test.mjs or use the existing Test workflow.

## Acceptance / continuation
- FR04A pass 1: static action inventory complete; functional certification OPEN until runtime evidence is green on this commit. No gameplay defect demonstrated by this inventory; no claim that every control works or every screen is covered.
- Direct checkout was unavailable (container DNS could not resolve github.com); source and CI were inspected through the GitHub connector instead. No local browser execution, real OAuth or physical Android validation.
- Check newest Test CI first; if failures occur, inspect actual logs and repair only demonstrated defects. Then FR04B mobile/desktop UX using the existing evidence and reported device screenshots, not new redundant suites. Continue FR04C–G as needed, and retain production HOLD until owner approval.
