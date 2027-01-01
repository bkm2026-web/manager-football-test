# TRX-01 — Buy, Sell, Activity
Date: 2026-12-14. Test only. Base 3e9cdab019153356c175ad13147b7daf714eb747. Build suffix trx01.

## Owner request
Simplify the transfer experience to three primary buttons, with selling starting from the manager's own squad. Interpret the three destinations as Buy, Sell, Activity (the agreed Market/My Players/Activity concept). Current careers only; historical career rendering retains existing navigation.

## Implemented
- Three permanent destinations use existing market-view action and actual internal routes. Buy defaults to all current club and free-agent offers; club/free/watch/scouting remain contextual filters. Sell defaults to the full own squad; outgoing loans remain available from the eligible player or contextual filter. Activity opens existing negotiation desk or history, with reports and history as contextual views. The contextual picker reuses original real controls, restricted to the active destination plus relevant existing tools. No new persisted navigation state, extra engine or synthetic transaction.
- Sale rows are joined to actual AI bids and outgoing loan offers by player ID. Every current own player is listed, including blocked/no-bid players; exact reasons are limited to what read model supports. Independent sale is prominent if canReduce, optional replacement remains available, and player-specific loan action uses existing loan command and quote. If squad minima prevent reduction, the existing replacement path remains necessary. No fake buyer or ability to force AI purchase. No new persistent transfer-list command yet.
- Advanced fee and salary selectors remain in optional details with their original default terms and handlers; existing contract, offer validation, proposal/counter/confirmation, budget and eligibility rules remain unchanged. Buy list still only covers the current engine's published offers, not global scouting or arbitrary players. This is the first implementation, not a fully validated redesign.
- Scoped compact rail and content grid, three visible primary controls, context filter separate from navigation. Existing 70/30 acceptance gates retained; full game layout must be measured, including short Android and desktop. Existing historical CSS/engine retained.

## Verification
Two extracted production helper tests executed (own roster joins, unavailable states, read-only, route grouping) PASS; new node tests included. Changed UI/workspace and worker JS syntax PASS. Existing responsive navigation helper now uses actual primary destination before contextual filter. Existing cross-theme checks verify three visible primary buttons and the complete roster IDs, retain old list area assertions. All changed parent asset hashes/signature verified; synchronized PWA inventory, manifest and entry alias. Full browser CI and actual Android UAT pending. No new simulation or career write logic. Production HOLD.

## Next
Review exact SHA CI, especially short landscape geometry, sale/loan/offer actual write journeys and tests that expected the former nine visible choices. Then simplify purchase/negotiation confirmation and assess whether persistent transfer listing is desirable, without weakening financial/roster constraints.
