# WLIVE-10 — cumulative career validation

Base: WLIVE-09B, bc27016921b2b302c67b37129ebab4e726a76dd4. Test branch only.

## Scope
One dedicated, on-demand GitHub Actions job, not a new game mode or a new branch. A push changing the workflow or benchmark runs five cumulative seasons; ordinary game pushes do not trigger this extra job. Manual runs choose 5, 10, 25, 50 or 100 seasons on Test. The workflow retains synthetic QA checkpoints and per-checkpoint JSON measurements for seven days, including partial evidence if the run fails. Runner memory is not mobile device memory.

At real checkpoints, the script verifies completed tables for all catalog divisions, national cups for every country, foreign domestic supercups from season 2, the nine continental competitions, annual Intercontinental and Club World Cup editions, and a sampled club trophy from the actual archive. It retains existing exact portable/compact round-trip and cloud-size eligibility checks. No sporting rule, save schema, UI, release cache or live Drive account is modified. No result is claimed until the job completes.

## Execution
GitHub Actions > WLIVE long career > Run workflow > Test. Local equivalent:
`node scripts/check-worldlive-long-career.mjs AND 42 10 /tmp/mfw-worldlive`

To continue a saved synthetic run locally:
`node scripts/check-worldlive-long-career.mjs AND 42 25 /tmp/mfw-worldlive /tmp/mfw-worldlive/season-10.json`

The initial five-season run provides S1/S5 checkpoints; run 10, then 25/50/100 only if earlier evidence is acceptable. A GitHub-hosted job is bounded to six hours. A timeout is not a pass. Actual Google upload and Android/Desktop device validation remain separate. The 4 MiB cloud wire limit remains unchanged; a cloud-size failure is reported as ineligible, not data loss.

## Next
Review actual archive results, timing growth, packed/compact size and runner memory at S1/S5. Fix any concrete failure before extending the target. Then perform focused Android/Desktop competition navigation and profile trophy CX validation. Avoid unnecessary tests and preserve the existing landscape design, single match engine and rule of three.
