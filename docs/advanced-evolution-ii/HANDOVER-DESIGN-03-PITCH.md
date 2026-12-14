# DESIGN-03 — Pitch and player visual refinement
Date: 2026-12-14. Test only; base de5d82c49cae6784489d3e76fa8164c897a7e0c3. Production unchanged.

## Match preparation
Refined the existing 4-column landscape pitch with calmer turf, rounded edge and compact two-line player markers. A small shirt glyph reflects position colors next to existing OVR; no additional rows, names remain above it. Position colors, low-energy indicator, unavailable marker, selected-player gold outline and keyboard focus are retained. No change to 70/30 workspace geometry, roster, native XI controls or swap behavior. The compact marker keeps name and OVR and the existing full accessible title.

## Live 2D
Matching turf, subtler stripes, penalty arcs and corner marks, softer shadows, shirt silhouette with seams/collar, legible slot numbers and a clear active-player ring and ball. The player's club kit and pattern, opponent and goalkeeper colors, actual frame positions, ball interpolation, scoring, progress, controls and DPR cap remain intact. No external assets, no added render loop, no engine/save/account changes. Shirt numbers are existing slot numbers, not new jersey IDs.

## Verification
Original five affected asset digests and full old release signature verified; new digests, 79-asset signature, HTML alias and manifest version generated together. JavaScript parsed. New extracted production-function regression passed for both teams, shirt numbers, interpolated ball, status and empty playback without mutating frames. Browser screenshots, actual installed Android/PWA and full CI not verified at time of commit. Acceptance: compare Match Preparation and 2D in mobile landscape and desktop, including four/five-player columns and home/away kit contrast, selected, unavailable and low-energy markers, and no roster or layout regression. No production deployment.
