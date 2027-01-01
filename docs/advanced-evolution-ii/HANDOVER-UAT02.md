# UAT02 — Campus Experience: one native control per register

Base 11839807e5f1c2a255042da1d229e3fee5cfb78b; branch Test only. UAT01 workflow 49140062069 concluded success. Production HOLD.

## User experience
- Campus illustration is allocated the full available height; the two register actions are no longer below it.
- A single native Projects and Staff launcher each, side by side at the top of the side panel. No duplicate launcher or extra Facilities/Projects & staff section rail. The existing four facility list buttons remain available as an alternative to the map, including when the image is unavailable.
- The four map markers, schematic levels (Basic / Medium / Advanced), physical contribution, project status, exact stadium capacity, benefits, staffing and investment dialogs are retained. The staff/project detail crosslinks still use the same native dialogs and focus-origin logic. Side scroll remains available; no information or command removed.
- Responsive grid narrows the side panel on short landscape while retaining at least 44px register buttons. No promise of measured image-size improvement until browser/phone review.

## Scope and QA
Only UI, CSS, existing browser regression, release aliases/manifest/worker and handover changed. No engine, save schema, economic rules or cloud logic changed. Base SHA-256 for five edited precache assets and base signature verified, new hashes and signature a722cecb9023dda30d628503ae03afc7eca58213a016608b0e786b14c843fd82 regenerated using the official format (79 entries). JavaScript parse: PASS. HTML aliases identical. Existing Campus2 geometry/navigation checks extended to require exactly one native launcher per register, no section rail, and fallback-list native navigation/focus. Browser execution, physical Android geometry, real Google Drive and R22 transition acceptance remain pending. No new test suite, no separate branch.

## Resume
Read exact Test HEAD, inspect UAT02 workflow and its Campus2 artifacts, address any failures before further polish. Then run real Google Drive backup/restore and R22 compatibility on an authorized device. Never publish to production without explicit owner approval; keep backup exports. Rollback coherent UAT02 commit with regenerated release; do not clear site data.
