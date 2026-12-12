# TEST — Hotfix scouting rows | 12.12.2026

**Direct Test. Production HOLD.** Parent c32b1fd3276a2fdb5edbad196de6d25c32693789. New release 3.1-seven-worlds-rc8-master-integration-r11-3-r25.10.36-cx5-hotfix6-fa2-aeii1-dialogfix1-scoutfix1; signature 1ac9d6cebf0814488814d92b5abeed372c2658cdb83c95d6bf5518d7741fc308. 78 assets; four asset hashes changed: CSS, index, start, manifest; generated sw.js updated. No gameplay, sporting, market command, storage or finance change.

## Defect and root cause
Owner's Android screenshot Market → Scouting: text and actions overlap heavily. The native list is a flex column, but discovery articles use flex-shrink 1 and a compact override min-height 0. With 18 entries in a small viewport, each row shrinks to 5px, while text and buttons remain much taller. This is not a data/transfer bug. Preserve rows at their content height, min-block-size 44px, and set flex 0 0 auto. Existing list handles scrolling; remove the previous 28px compact action override and restore 44px on the existing actions. Wrap labels and actions naturally. Scope is discovery articles only, not a global redesign.

## Local reproduction and actual input
Isolated Chromium injected FA1 staged runtime with identical discovery markup and underlying shrinking rules; not exact final Test checkout or Android. EN compact 732x292, 18 actual ROU candidates from a real new career. Collapsed menus before 5px/18 content overflows; after 49px all rows, zero content overflows, 44px buttons. Expanded menus before 5px/18 content overflows; after 49–96px depending on wrapping, zero content overflows. Actual add to watchlist, view corresponding offer, remove, scroll to last row PASS; balance and other slots identical. Checked all nine Market views in a new career; separate real fixture with eight open proposals, negotiation articles retain natural heights without overlap. Empty loans/watch/reports are not proof for all populated historical cases. No global repair claimed.
New targeted CI probe uses two representative landscape profiles, expanded EN and collapsed RO, real proposals, row and child rectangles, no overlap, 44px controls, scroll, real watch/offer/remove actions, preservation of finance/other slots. It runs on exact pushed Test SHA. CI/Pages for this hotfix pending until confirmed.

## Previous stage 1 and dialog fix confirmed
Exact c32b1fd3276a2fdb5edbad196de6d25c32693789: [49023160730](https://github.com/bkm2026-web/manager-football-test/actions/runs/49023160730) both jobs SUCCESS. Static 4/4, focused Node 9/9, official generator/diff and staging PASS (artifact 16637592984); 12/12 short-dialog actual actions and 6/6 growth UI checks RO/EN PASS (artifact 16636888698). [Pages 49023159592](https://github.com/bkm2026-web/manager-football-test/actions/runs/49023159592) SUCCESS. P1 implementation validated in that bounded scope; physical Android remains owner check.

## NEXT
Inspect new targeted results and Pages. If a failure, distinguish actual defect from test locator or viewport assumption, fix only relevant issue in Test. Verify on physical Android without clearing site data; export three slots if needed. Then continue Staff → Campus/stadium → supporters/commercial. Keep game simple, actions meaningful, no administrative mandatory tasks, no extra branches. Handover after each stage. Do not merge experimental Advanced branch or repeat full acceptance matrices for a CSS correction.

## Confirmat
CI 49024224417 SUCCESS (static, Node 9/9, generator/staging, dialoguri 12/12, growth 6/6, Market/scouting RO/EN patru grupe practice). Pages 49024223137 SUCCESS. Physical Android OPEN. P1 închis în scopul probelor punctuale. Continuare [P2A](HANDOVER-P2A.md).
