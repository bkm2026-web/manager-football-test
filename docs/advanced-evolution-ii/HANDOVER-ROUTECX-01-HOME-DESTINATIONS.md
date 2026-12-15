# ROUTECX-01 — Home destinations and nested management design
Date: 2026-12-15. Test only. Base eabe8ab40389b255494a64f6f0626614ec091943.

## Source route inventory (9 Home cards)
| Home card | Native destination | Descendant route families |
|---|---|---|
| Next Match | Match | Preparation, tactics, opponent, live/report; approved Match design intentionally untouched |
| Standings | Current domestic league standings | My season, competitions (domestic/continental/world), calendar, competition chooser, fixtures, qualification, more (overview/stats/history/rules) |
| Squad & fitness | Squad, current diagnostic role | Players, contracts, selection, analysis, team tools, training and player profile |
| Finance | Cash overview | Transactions, Details: due date, recurring income/costs, reserve |
| Transfers & scouting | Market | All/club/free, negotiation, sell, loans, history, scouting, watch, reports, player/offer profile |
| Manager inbox | Messages | All/unread/read, info, news, native message context |
| Campus & stadium | Campus or exact recommendation | Stadium, academy, training, medical, services, projects, staff |
| Academy | Club academy | Roster, league, history, player development |
| Staff | Squad manager tools | Delegation/captain; actual recruitment/roles register remains under Campus > Staff (existing route contract retained) |

Source diagnosis: desktop DSK-01 intentionally excluded native dialog descendants. Some UDS selectors relied on key prefixes and missed competition:choose. Finance Details generated long headings as labels. Standings used legacy toolbar and narrow table column sizing. Introduced a separate last-loaded CSS contract and marked actual management screens and dialogs by their rendered owner, not inferred names. Shared theme tokens, header/Back, nested rails, selected states, compact mobile and desktop detail surfaces; Standings toolbar/table and competition subviews, explicit Finance detail tabs and amount rows, Squad analysis/delegation. No changes to Match, Home artwork, business logic, native commands or saved data. Specialized Campus imagery and player profile layout remain native; no arbitrary new pages.

## Validation
Previous CI on HOVERFIX failed: UCX-06 source scope assertion accidentally included newer entry artwork CSS; the injected browser inlines asset URLs, so the image-name assertion was invalid and the Match title test expected a direct text node before venue markup. Corrected test scope and actual asset SHA-256 comparison, decoded the actual computed background, and checked the competition title node. Added independent Home route journeys for touch 812x369 and desktop 1366x768 in the existing browser matrix; traverses all nine cards and named descendants without save writes. New source regression and full PWA inventory regenerated. Source syntax, hashes and flat CSS checked before commit; remote CI and actual screenshots pending. This is a source audit and first cross-route implementation, not a claim that every optional state or physical Android/browser combination is visually certified. No production promotion.
