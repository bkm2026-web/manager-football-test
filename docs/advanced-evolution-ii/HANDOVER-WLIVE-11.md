# WLIVE-11 — Competition Center CX

Base: WLIVE-10 c619af24212c3f019bffda13f9549637fd4b2646. Test only. No game engine, save schema, qualification slots or Match layout changes.

## Delivered
- Fixed U20 Qualification: pass the actual career instead of null into competitionRules. U20 selection stays scoped to the managed association, because the engine does not store foreign youth competitions. The country picker is omitted for U20.
- Modern global editions list only Intercontinental and Club World Championship; legacy World remains accessible for historical seasons before global activation. National Super Cup S1, non-edition Club World years and pending continental qualification show meaningful bilingual status rather than a generic empty page. Rules are collapsed in unavailable cup views.
- Senior club profiles are now reachable from knockout bracket team names, champions, first-round byes and Overview participant lists. Existing profile back/focus and trophy disclosure are reused. Bracket CSS keeps names on one line without increasing card height. S1 country qualification no longer labels other associations' clubs as the selected country, scheduled foreign national entrants are recognized, and league history uses the world archive read path.
- My season correctly identifies initial-rating qualification sources. No fabricated results.

## Verification
Candidate JavaScript parsed successfully. Executed six extracted actual UI branches with minimal host adapters: U20 qualification without null crash; legacy/modern world chooser; S1 national supercup, non-edition Club World and pending Intercontinental messages. Old PWA asset hashes and signature checked; new release signature rebuilt exactly by the retained inventory algorithm. This is not a full browser run.

Extended existing two-profile Home route audit with actual chooser click/tap, U20 qualification, national cup bracket club link, trophy disclosure, back/focus restoration and identical career bytes. Android 812x369 RO emulation and Desktop 1366x768 EN remain pending CI; no physical-device claim. WLIVE-10 five-season Actions run reported success; no 10/25/50/100-season certification. No new test workflow or branch.

## Next
Check CI/Pages and the focused visual evidence. Continue with only concrete user-facing issues in competition navigation; retain compact landscape, Match reference and rule of three.
