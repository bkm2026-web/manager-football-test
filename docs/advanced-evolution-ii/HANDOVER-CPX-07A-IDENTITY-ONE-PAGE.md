# CPX-07A — Club Identity on one landscape page
Date: 2026-12-14. Test only. Base a3a45f124c14dd7a6df1ab739b10f9b5a9eed104. Build suffix cpx07a.

## Owner request and design
Owner supplied Android landscape screenshot: tall central badge/kit preview and stacked labels make the real appearance form extend past the viewport. All badge, colours, both kits and save/cancel must fit on one page. No feature or control removed. Same existing editor and existing Edit button; when editing, put the live crest and two kit SVGs in a narrow left column and three compact groups to the right. Inline badge/colour labels, two-by-two Home/Away kit controls, action band at bottom with short cosmetic-only note. Hide only duplicate colour swatches in edit mode; read-only preview and founder unchanged. Retain 44px touch targets and vertical scrolling fallback on smaller viewports or when the virtual keyboard reduces height. Scope to landscape >=650 CSS px; no global style changes. Preserve original field names, picker and save/cancel/preview handling. No career/finance/engine changes.

## Checks
Executed actual extracted editor/form regression (ten unique original fields, three groups, two actions, exact round-trip values, empty identity behavior) PASS. Manager UI and service worker JS syntax PASS. Parent changed asset hashes and signature verified; regenerated inventory for 79 assets, entry alias and manifest release synchronized. Added real RO/EN browser geometry checks at 732x292, 800x360, 812x310, 1366x768: all 12 actual controls and three SVG previews inside the content viewport; center hit and >=44px controls; no content/form overflow; career unchanged; screenshot evidence; original cancel/live preview and cosmetic save test preserved. Integrated CI and physical Android visual acceptance pending. CPX-06E workflow was in progress at inspection; do not claim its final result.

## Next
Review exact SHA integrated CI, in particular the new compact editor screenshots/geometry and CPX-06E Campus route. If geometry fails, adjust the scoped layout without hiding controls or forcing clicks. Test branch only; production HOLD.
