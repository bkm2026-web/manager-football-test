# CPX-06B — Hit targets and truthful CX gates
Date: 2026-12-14. Test only. Base 4f485a3c883400d73697ae138983632236498665. Build suffix cpx06b.

## Observed evidence
Run 49301879935: full current tests 423/424; retained legacy 19/19. Individual medical specialist, new/progressed career, scouting, Campus2, installation, offline/update, mock Google and transfer, performance checks passed. Short dialogs, sporting, landscape and cross-theme checks failed. The exact failures were: old FR01 focus test still expects forbidden document scroll; Campus parent Back intercepted by nested detail; AX04 readiness header intercepted player tap; Academy History intercepted by layout/header; cross-theme 2/16 failed at recruitment visibility, 14/16 at modal close selector (re-evaluated to parent). 70/30 not measured in that run. No physical device or live Google verification.

## Candidate corrections
- Use an ordinary AX04 header in its existing scrolling list instead of the sticky overlay. No new scroll owner or new action.
- Academy: explicitly scope header and tab row placement, sizing and hit targets; retain three tabs and 44px minimum without adding a row. Check 70/30 and real touch geometry in existing landscape pipeline.
- Browser tests close the actual leaf modal with its real Back button and pin the closed key instead of waiting for a dynamic leaf locator to disappear. Short-dialog test handles direct recommended facility routes; no forced click, skip, or hidden action.
- Recruitment check explicitly asserts existing overview modal before checking panel visibility. Recruitment failure is still open; do not treat diagnostic as a product fix.
- FR01 focus assertion updated to prohibit document scroll; additional executable test checks scoped owner scrolling (66px) and unchanged boundary. No game engine, financial, save, Google, or production changes.
- Verified previous changed asset hashes and signature, entry alias equality, regenerated 79-entry worker signature with new build version. CI and physical device validation pending; this patch is a candidate, not confirmed browser success.

## Next
Check exact SHA CI logs. Fix remaining actual recruitment/Back and geometry failures without waiving checks. Only resume feature work after full CX acceptance.
