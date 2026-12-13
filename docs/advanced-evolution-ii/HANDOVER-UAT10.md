# UAT10 — Player Comparison

Base cc8daf7bb9f50ac75fac9ded53ecba3813a467e9. Test only; production HOLD.

- Squad selector uses denser 32px minimum rows on mobile (36px desktop), responsive columns where space permits, full names/positions/OVR and its own scroll. Market watch comparison is unchanged.
- Empty state explains the next action. One selection shows actual player metrics, two/three use the same comparative table. Existing maximum of three, removal, disabled state, real statistics, and read-only behaviour preserved.
- RO/EN, existing details for league/contract/attributes, and unavailable values retained. No engine, save schema, authentication or production changes.
- Verified exact base asset hashes and signature, JS syntax, synthetic renderer for 0/1/2/3 records in both languages including zero, missing and escaped values. Existing browser regression now checks empty state, one-player OVR against save, max three, removal to zero, and byte-identical save. Browser execution and physical mobile/desktop acceptance pending CI. PWA inventory 79 assets; signature f3cf048517ba617be15f11ef592e85819c3ed63a974bd2b991b2744ebbaaf925.
- UAT09 CI run 69 was in progress at preparation.

Next: UAT11 sponsors, UAT12 finance, UAT13 dashboard, UAT14 integrated UAT. Keep one engine, three levels and existing Test branch. Do not deploy production or clear local storage.
