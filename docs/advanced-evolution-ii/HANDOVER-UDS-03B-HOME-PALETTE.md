# UDS-03B — Home palette parity
Date: 2026-12-15. Test only. Base 69340527b7e6e539e50c28335411fe76289871c7.

## User correction
The first Home destination (next/current/last match) now uses the identical neutral surface, border and corner radius as the other Home cards. Removed the special accent-tinted hero background and legacy field decoration, not the fixture information or the native click route. Both the action label inside the card and the header Continue use the selected theme's accent/on-accent pair. Home header navigation, balance/inbox controls, desktop active navigation and focus/hover states share UDS colors and shape. No geometry changes, no engine/save/Google changes, no modification to Match Preparation or Match 2D. If the owner intended the entry screen instead of the first Home card, that is a separate scope.

## Evidence and gate
Checked parent hashes/signature, new CSS flat-rule structure (151 rules), scoped selectors and new PWA inventory. Added actual computed style assertions for all nine card surfaces, primary action and header color/radius to the existing eight-theme/device matrix. UDS-03A practical and regression jobs were still running at the last check before publication. No claim of passing all themes or device screenshots until CI evidence exists. No production promotion. Continue UDS-03 on the first actual remaining browser failures; keep the already-approved match views unchanged.
