# FR01D — Current-career language consistency and regression reconciliation
Base fdb9fca48b8dc372cb9be186846f52e118e98dcb. Branch Test only.
Release 3.1-seven-worlds-rc8-master-integration-r11-3-r25.10.36-cx5-hotfix6-fa2-aeii1-dialogfix1-scoutfix1-aeii2a-aeii2b-rule3a-rule3b-rule3c-rule3d-risk1-landscape1-u20scroll1-cc1-cc2-cc3-cc4-cx1-cx2-cx3-cx4-cx5-brand1-campus1-campus2-focus1-map1-ax01-ax02-ax03-ax04-ax05-ax06-ax07-ax08-ax09-ax10-ax11-ax12-ax13-ax14-ax15-ax16-fr01a-fr01b-fr01c-fr01d; PWA signature a1f5cc8e31cf98cc2d900c00eb4a44278b9fe0231e257331bd4d7045143d76bd.

## Evidence at start
- FR01A workflow 49124070344 passed.
- FR01B workflow 49124395813: complete current-career regression, legacy club tests, performance, official PWA regeneration and staging all passed. Practical browser landscape failed at line 151: the actual delegation destination was visible, but the next test tapped the inert main menu behind its modal. Other practical checks including all 16 CX5 theme/device cases passed.
- FR01C workflow 49124802788: regression job passed, practical browser still in progress at inspection.

## Changes
- Preserve the intentional modal and make landscape test use its actual Back button(s). Verify localized optional captain explanation, one authoritative selected captain, and exact save equality. No hidden control, forced tap, removal of assertions or state mutation to skip failure.
- Keep error text lazy for all 12 nonempty error assignments, including invalid action, failed load/update and changed storage. Repaint in the selected RO/EN locale instead of retaining strings rendered in the previous language. Existing error mapping, data protection and failure handling retained. Selected player names are not translated.
- Captain selection already displays the name; remove duplicate selected-name paragraph and place the full existing explanatory rule in a compact disclosure. No command, save schema, economy or sporting change.
- Add two regression tests; run their assertions via connector JS, verify UI/worker parse and old asset hashes, regenerate changed PWA hashes. No local browser or official npm run: checkout DNS unavailable. Confirm the full browser chain on GitHub Actions before claiming FR01 completed.

## Next
Reconcile current full CI including FR01B/FR01C/FR01D; resolve any real failures. Current-career localization improved but not exhaustive certification of every dynamic state. Historic recovery remains separate. FR02: real current-career Drive adapter and portable-size asymmetry; FR03 native Android/PWA and final UX certification. Production HOLD.
