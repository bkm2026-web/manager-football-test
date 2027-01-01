# DSK-01 — Desktop visual parity
Date: 2026-12-15. Test only. Base 0549c1fcd8c124785c118369f88f19f767018f5b.

## Owner feedback
Desktop was functionally responsive but not visually aligned. The older tall-desktop and adaptive stylesheet layers retain differing header corners (8px / 6px), side rail styles, dense command widths and detail panel treatment. UDS-03A passed bounded geometry; it did not prove consistent desktop appearance.

## Implementation
A final desktop-only stylesheet gated by the real desktop/desktop-wide device policy and landscape >=1024x600. Shared UDS surface, 14px panel and 11px control shapes for desktop header, main navigation, management rails and docked player context. Same accent/on-accent pair for active controls. No fixed colors. Secondary rails use a bounded shared 112–144px column, not multiple mobile-derived widths; list and context proportions and native page routes remain. Common typography and table heading/row treatments. Existing alert/filtered/subroute semantics preserved. No new panels. Desktop Home header follows shared shell; all nine Home card styles, first-card owner hotfix and geometry remain exactly untouched. Actual Match workspace, preparation, 2D and mobile/tablet layouts untouched. No engine, JS, storage or OAuth changes.

## Evidence and gate
Previous UDS-03A desktop list-only area was 74–81%, with list+profile 87.8–92.5%; its regression/PWA passed. New sizing is intentionally bounded to protect 70/30; latest browser checks must confirm. Parent PWA inventory verified, 34 flat CSS rules checked, desktop-only selectors and match/Home card exclusions checked; new asset inventory generated. Added real desktop computed-style comparisons for shell, active/primary actions, secondary width/fit and docked context; keep previous navigation, 70/30 and hit-test checks. Capture all seven non-match desktop main sections for all eight themes (1366x768 and 1920x1080 across the matrix). Browser and visual screenshot inspection pending, no claim of device approval. Latest UDS-03C run was in progress at start. No production promotion. Continue desktop design QA based on actual screenshots and CI results before general CX-FINAL.
