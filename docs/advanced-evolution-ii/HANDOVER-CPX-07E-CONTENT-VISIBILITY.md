# CPX-07E — Content visibility and scroll
Date: 2026-12-14. Test only. Base 20592dcb7345a8cf76d4142a967223c54015b4af. Build suffix cpx07e.

## Evidence
CPX-07B integrated PASS (430/430 current, 19/19 legacy, 16/16 theme/device profiles). Responsive audit reported candidate clipping for View market in opponent analysis and final training day/readiness links. CPX-07C regression job SUCCESS; its practical job and CPX-07D complete result not available at inspection. Candidate clipping is not proof every control was inaccessible.

## Change
Keep the existing page-body scroll owner for Plan, Opponent and Training. Their selected pages and relevant content may grow naturally, instead of inheriting fixed heights or clipping long content. Remove the nested fixed-height readiness roster scroller in the Training page only, so the final player row is reachable in the same page. Team/pitch, Academy, finance and other list layouts are untouched. No new controls or game rules. The desktop secondary journey exercises the optional real Market action when present; mobile sports journey now opens the final readiness player instead of the first. Existing raw career checks retained.

## Local validation
Reduced Chromium fixture using representative markup, exact new CSS selectors and simulated legacy height/overflow constraints: opponent and training at 732x292, 812x369, 1366x768, 1920x1080 (8 cases). Actual Playwright clicks reached final control; no horizontal page-body overflow, no outer dialog scroll, no nested training roster scroll. At 1920x1080 the opponent content already fit, so no scrolling was necessary. These are isolated layout checks, not a full game or physical Android test. Parent hashes/signature verified, synchronized aliases and 79-resource PWA inventory, worker syntax checked. New integration workflow pending.

## Next
Review actual 07C/07D/07E CI; resolve any real failing path before further scope expansion. Confirm physical Android/PWA and desktop UAT. Production unchanged.
