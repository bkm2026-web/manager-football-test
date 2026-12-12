# MFW CX5 Hotfix 1

TEST only. Base: 258693dc0d4a0361eaa5432e4846b654cc1abb85.

Runtime activation in both entry pages; compact menus, toolbars, calendar and match controls; expanded product branding; club identity artwork and Campus layout; landscape-only manifest and rotation gate on all portrait widths. PWA inventory: 76 -> 78 assets; original worker logic unchanged. No engine, economy, codec or career-storage changes.

QA from delivered patch: 6/6 isolated Chromium configurations, 4 syntax checks, 6 changed asset hashes. Full game regression, all eight themes, native PWA and physical device acceptance remain pending. Do not clear site data. Export career JSON before testing. Rollback by reverting the coherent commit. Production remains HOLD.
