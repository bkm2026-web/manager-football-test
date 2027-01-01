# CPX-06 / STAFF1 — Integrated CX stabilization
Date: 2026-12-14. Test only. Base b5cdddc6712ffeee598501833370408d6719d507. Build suffix cpx06-staff1.

## Owner-reported problems
Staff rows and recruitment buttons overlap on Android landscape and desktop. The owner additionally reports screens outside the visible workspace, controls without visible effects and unexpected Back destinations. Treat these as release blockers until reproduced and verified, not as evidence that every screen is defective.

## Corrections
- Staff: merge each existing role register record with the existing recruitment/upgrade actions and quote. Three canonical rows, no separate duplicate recruitment list; content-sized rows, one vertical scrolling owner, 44px action targets. Current role contribution, recurring cost, specialist contract, blocked reasons and original actions remain intact.
- CPX-01: direct Home campus advice to the actual facility/project instead of the general Campus map. Native dialog hierarchy is preserved.
- CPX-04: same-wage renewal now reports the actual expiration change. Receipt chooses the active detail's own content; no extra debit or change to commands.
- Navigation: bounded presentation-only back stack (24). Capture caller screen, modal, selected subsections, scroll, recruitment expansion, filters/sorts and competition context; restore on career-header Back. Native modal Back still closes the current detail level first. Context focusing scrolls only within the actual workspace/modal, not the document behind it.
- No new navigation menus, new engine, save schema, economy rules or production changes.

## Verified evidence
Previous CPX-05 GitHub Actions run 49296001803: regression 420/420 and legacy 19/19 PASS, Pages deployment success; practical UI FAILED (Rule of 3 sporting management, owner landscape screenshots, CX5). Earlier CPX-02/03 CX5 failed all 16 profiles because the audit tried to click navigation behind an open native Campus modal. Do not waive these failures. New audit explicitly returns using visible Back, checks caller restoration and candidate routes, and measures controls occluded by other elements. Staff test expanded from two to four profiles (732x292, 812x369, 1366x768, 1920x1080), new and progressed careers, geometry/center hit tests, actual recruit cancel and specialist sign/reopen. JS compiled, detached bounded history test passed, real engine same-wage renewal verified previously. New PWA hashes/signature regenerated (79 assets). New automated test code included; new browser/CI/actual Android validation not yet confirmed at commit time. No comprehensive guarantee for all controls.

## Gate before any further feature development
1. Run the existing full regression and practical browser pipeline, review failure logs, preserve 70/30 content-area measurements and the rule of three.
2. Resolve remaining reproduced failures (including sporting and academy landscape); extend actual click/tap path assertions per major screen and every actionable control type. Distinguish legitimately disabled controls, read-only info, navigation and management commands. Confirm cancel is read-only and accepted commands change only the intended state once.
3. Validate source and destination, native Back hierarchy, restored filters/subsection, scroll and no save mutation; test Android installed PWA and desktop manually. No production promotion until those gates are satisfied.
