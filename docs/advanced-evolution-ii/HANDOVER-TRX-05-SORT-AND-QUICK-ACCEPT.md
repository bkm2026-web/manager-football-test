# TRX-05 — Interactive transfer columns and standard offer
Date: 2026-12-15. Test only. Base eced03788c75297a4bd47169b31683c32511f923. CI #136 and #137: both jobs green.
## Owner requirements
Actual clickable column headings, ascending/descending with visible indicator, Age always alongside OVR and gain, separate fee and club columns, applied across transfer dashboards. Preserve Buy/Sell/Activity and list area.
## Implementation
- Raw numeric/locale-aware text sort, null last both directions, stable ties, no save mutation; state scoped to current slot/route/list, survives rerender in the open career. Existing sort presets/filters still work. Offer, own sale, outgoing loan, dated reports, watchlist available offers and scouting discovery support headers. Negotiation, scouting assignments and history/AI exchange records have meaningful sort headings with actual read-model/snapshot values; unknown values are never fabricated, pending scouting ability remains hidden. Card-style records retain their original action and detail layout.
- Current offers show Player / Pos / Age / OVR / delta OVR / Fee / Club, even when using another preset. Separate column tracks and tap affordances; narrow screens scroll only the list. Basic direct buy/sign or sell with no forced replacement at the stated terms (two seasons, 100% quote). Existing contract/negotiation controls remain the medium/advanced route. No bypass of the existing engine: transient agreed one-round negotiation, one actual revision and confirmation, exact finance/roster gates, no persistent draft slot; old save format unchanged.
## Verification
- Three focused isolated JS tests pass: raw sort, equivalence to one-round standard negotiation, invalid terms/roster rejection and free signing. Syntax of changed modules checked. PWA old digests verified and regenerated (signature 9c005fee559160c2fa820242077906c01a7b53430ca5aa3bbdfe1d51d42fb197).
- Added actual touch and desktop journeys to Market browser CI: sort all seven offer columns, sale/discovery/history, confirm/dismiss direct buy/sell, no writes while sorting. CI and physical device evidence pending; no deployment. Existing regression suite remains.
## Next
Review exact CI, verify narrow-screen column alignment and additional dashboard sort routes. Then close remaining CX/UAT gates; no production promotion without approval.
