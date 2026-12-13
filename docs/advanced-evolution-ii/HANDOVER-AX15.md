# AX15 — Global Experience & Performance Polish (Test candidate)
Base: c2c17889563b534ee46dc397e76f0e6006c0c8e5. AX13 workflow 49121442816 succeeded; AX14 workflow 49122060639 was running at inspection.
Release: 3.1-seven-worlds-rc8-master-integration-r11-3-r25.10.36-cx5-hotfix6-fa2-aeii1-dialogfix1-scoutfix1-aeii2a-aeii2b-rule3a-rule3b-rule3c-rule3d-risk1-landscape1-u20scroll1-cc1-cc2-cc3-cc4-cx1-cx2-cx3-cx4-cx5-brand1-campus1-campus2-focus1-map1-ax01-ax02-ax03-ax04-ax05-ax06-ax07-ax08-ax09-ax10-ax11-ax12-ax13-ax14-ax15. PWA signature: ca27fae3c2903ef332ddd75cd7e2c8fd99a42875db7e617602e63913ce7174fd.

## Implemented
- Preserve actual visible squad, market (per view), inbox (per filter) and legacy list scroll during navigation/redraw; no hidden-list selection. Workspace pages retain scroll by section with a bounded 64-entry transient cache, cleared on career changes. Existing controls and three-level navigation remain authoritative.
- Coalesce resize handling with requestAnimationFrame; update navigation SVG only when its glyph changes. Reuse AX13 legacy projection only within the owned render scope; no cache survives a command/paint. Do not modify the match/economic engines, save schema or gameplay.
- Visible keyboard focus, reduced-motion handling for navigation controls, independent scroll regions. Preserve compact rows rather than enlarge cards.
- Extend existing 16-profile RO/EN theme/mobile/desktop smoke matrix with measured navigation latency, list area relative to 70% target (observational, not universal hard gate), and squad list return-position assertion. Add Node performance evidence from existing 10/25/50-season fixtures, with exact career-byte equality and measured projection/decode time. No claimed time improvement before measurements run.

## QA and limitations
JS/service worker syntax passed, extracted actual bounded-scroll and per-paint cache behavior checked, parent PWA hashes validated and regenerated. Full CI, screenshot inspection, long-career measurements, full localization/accessibility audit and physical Android/installed PWA remain pending. No claim that all routes, labels or device UX are certified. AX14 cloud synchronization is still unavailable for current careers; do not activate the legacy adapter. Production HOLD. No new branch.
AX16 is separate and requires explicit owner approval for scope: Store, editor and multiplayer are not certified or activated. Recommend first close AX14/AX15 evidence and cloud decision; keep all real payments disabled.
