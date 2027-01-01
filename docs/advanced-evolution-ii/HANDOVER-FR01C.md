# FR01C — Current-career localization and content deduplication (first pass)
Base 9e05f7d9427993435e4203587a8d780132c4c6f9. Branch Test only. FR01A full workflow 49124070344 completed success; FR01B workflow 49124395813 was in progress at inspection.
Release 3.1-seven-worlds-rc8-master-integration-r11-3-r25.10.36-cx5-hotfix6-fa2-aeii1-dialogfix1-scoutfix1-aeii2a-aeii2b-rule3a-rule3b-rule3c-rule3d-risk1-landscape1-u20scroll1-cc1-cc2-cc3-cc4-cx1-cx2-cx3-cx4-cx5-brand1-campus1-campus2-focus1-map1-ax01-ax02-ax03-ax04-ax05-ax06-ax07-ax08-ax09-ax10-ax11-ax12-ax13-ax14-ax15-ax16-fr01a-fr01b-fr01c; PWA signature dd3d864542f9a157d982be1937ad41ba6ac1d5429ad94049f73a825d78672b76.

## Changes
- Share one bilingual individual-duty presentation mapping between match controls and event feed; unknown duties have a localized fallback, not raw technical keys. No change to duty IDs, orders, events or engine.
- U20 standings points header Pct/Pts; remove repeated player name and wage from expanded youth attribute line. The junior profile retains the real promotion wage and eligibility, and the row summary retains the name. No changes to U20 records, selection, progression or promotion.
- Focused Node localization regression and actual landscape academy assertions in both languages; increment PWA cache release and regenerate changed asset hashes from verified previous inventory.
- JS/worker parse, isolated bilingual mapping and previous inventory hash consistency checked through connector-side JavaScript; both focused test bodies executed with assertions. Full npm test, browser and official PWA regeneration not executed locally (Git checkout network unavailable); rely on CI, inspect actual outcomes. This is a targeted pass, not complete route-by-route localization certification. Archived recovery remains separate. Production HOLD.

## Next
Reconcile FR01B/FR01C full regression, perform remaining RO/EN dynamic content and duplicate UI audit before FR02 (current-career Google Drive and portable import limits); FR03 native Android/PWA and final UX certification.
