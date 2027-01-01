# MFW CX5 Hotfix 6 - Useful pages and compact information

TEST only. Base: ad747cd88b9091ef89ec5d457a2a4f8a44f81740. Release: 3.1-seven-worlds-rc8-master-integration-r11-3-r25.10.36-cx5-hotfix6.

Evidence: user phone feedback 39143, 39141, 39139, 39136, 39134, 39130 and 39132.

- Finances: transaction description and date on one line when space permits, amount right-aligned, compact season totals, bounded ledger scroll. Keep due date/costs/reserve and all actual amounts.
- Club identity: exclude the native identity detail from automatic semantic page splitting; retain exactly one original crest/kits/name/swatches view and remove duplicate heading and obsolete SVG clone repair. No new edit capability; existing founder editor unchanged.
- Market: move the complete Delta OVR explanatory note into an expandable inline toolbar control; the note no longer consumes a permanent table row. Preserve all comparison data.
- Scouting: compact independent watchlist and offer controls, retain actions and wrapping.
- Expanded section menus: 32px minimum on short landscape, one selected indicator rather than duplicated underlines. Main career navigation unchanged.
- Live Match Centre: reduce control heights in short landscape, short labels with full accessible names, neutral no-pending-decisions status remains available to assistive technology but uses no visible row. Actual draft changes and errors remain visible; sporting commands unchanged.
- Preserve Hotfix 5 list toolbars, player grid, brand and landscape-only operation.

Page-utility guard: automatically split semantic groups only if they contain actual text, data, visual information or a usable control. Merge heading-only/empty groups into neighboring meaningful groups without dropping their nodes. Merge adjacent groups with identical labels. Do not generate a semantic navigation menu for zero or one useful group. Explicit domain-specific workspaces still require manual review; this is not a full-game audit or blanket deletion of empty states.

QA: 48/48 isolated Chromium configurations (6 affected layouts x 4 viewports x RO/EN document languages), plus semantic group test. Representative selected cascade and fixture markup, not actual full-game boot. At 732x292, EN fixture finance row 49 -> 24px, scouting first row 53 -> 27px, section rail 44 -> 32px. Identity one original artwork and visible swatches, complete gain note expandable, fixture scouting buttons respond, one selection indicator, default match analysis entry fits and invalid draft message appears. Match and menu density choices below former 44px standard require physical-device acceptance. CSS and three helper fragment hashes matched tested files; whole-game regression pending. 78 PWA resources retained; seven resource hashes updated. No engine/economy/storage/schema changes. Native PWA, actual RO/EN strings, all eight themes, and Android testing pending. Do not clear site data. Production HOLD. Rollback by reverting the coherent commit.

## Permanent CX acceptance criterion

Each navigable page must have a distinct purpose: useful information, a result/history, an available meaningful action, or legitimate editing/settings. Combine duplicate views; contextual help should normally be inline or expandable. A legitimate empty state (no transactions, no eligible players, no pending messages) is not purposeless: explain why and provide a next action where applicable. Never invent editing controls, hide important warnings, or remove functional content just to make a page denser.

Required real-game review: Home; Match (ready/live/half-time/report/preparation); Squad (all filters, player detail, development, contracts, selection); Market (offers, negotiations, loans, watchlist, discovery, scouting, history); Finances (cash, ledger, due dates, risk and forecasts); Competitions (all levels, tables, fixtures, registration, history); Club (overview, identity, story, Campus, staff, academy, sponsors); inbox, settings and storage. For each page record purpose, route, visible data/actions, populated/empty state, return navigation, phone landscape fit and RO/EN/8-theme verification. Remove or merge only after confirming equivalent information/actions remain available. Full real-game page-by-page acceptance remains OPEN.
