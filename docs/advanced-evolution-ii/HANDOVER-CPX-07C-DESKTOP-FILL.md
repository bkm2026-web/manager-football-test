# CPX-07C — Desktop workspace fill and aligned detail widths
Date: 2026-12-14. Test only. Base 114f3bbdb4e6a7cfaf07f7f70e7de4bd28481024. Build suffix cpx07c.

## Evidence and scope
CPX-07A exact run 49357885956 completed: 430/430 current and 19/19 legacy, owner landscape including Identity geometry PASS; cross-theme 15/16, remaining short-landscape sticky-row hit test. CPX-07B run 49369403163 was still in progress (logs not downloadable at inspection). No new integrated audit result claimed. Direct inspection of the production desktop media rules (>=1000px width and >=540px height) found an obsolete 1580px shell cap, 1480px detail header cap, 1280px player profile/tactics caps and 1580px Campus cap. At Full HD these can produce inconsistent widths and unused working area. The existing relative grid and bounded player identity column are retained.

## Product correction
Modify the original desktop CSS declarations instead of layering new overrides: allow the career shell, full-window detail header, full player profile, tactics layout and Campus layout to use their existing available width. Keep desktop padding, section navigation, identity-column bounds, pitch/image sizing, mobile layout, and intrinsic compact dialogs. No engine, save, finance, controls or features modified. Fix the desktop sweep's actual Campus locator: the former .mfw-cx3-campus class does not exist on the real parent; target its existing direct .r24120-campus-layout instead. Existing screen matrix now records/asserts shell versus panel content width and profile width fit.

## Local isolated browser verification
Chromium with a reduced fixture using the extracted desktop CSS declarations and synthetic panel padding (32px on each side), before/after comparison:
- 732x292 and 812x369: unchanged by desktop rules.
- 1366x768: shell 1302 -> 1302, profile 1280 -> 1342.
- 1920x1080: shell 1580 -> 1856, profile 1280 -> 1896.
- 2560x1440: shell 1580 -> 2496, profile 1280 -> 2536.
All five isolated CSS cases PASS. These are fixture measurements, NOT full game or actual Android measurements.
Verified parent asset hashes and signature, synchronized 79-entry worker inventory, manifest and entry alias, worker JS parse PASS. Full app CI on CPX-07C pending; no claim complete responsive acceptance. Local clone unavailable due DNS/network restriction. Production HOLD.

## Next
Review exact CPX-07B and CPX-07C responsive observations and practical UI failures when available. Resolve actual content clipping per page, retaining one-scroll-owner layouts, Rule of 3 and 70/30. No redundant test-only milestones.
