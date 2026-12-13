# UAT13 — Dashboard Experience

Base 6326d508cc7404a72202f50f295512abd0da58a4; Test only, production HOLD.

- Three existing areas retained: next match or current match/result, actionable priorities, club status. Desktop wide layout three columns; landscape mobile keeps two-column arrangement. Existing links and navigation retained; no additional cards.
- Prioritize finance, availability and contracts (contracts before availability at completed season), manual training, optional sponsor. At most three actions. Routine transfer-window and cup-result topics remain in briefing, delegated training remains visible via briefing/delegation. Count reflects actionable topics; other topic count on all-updates link. No message read mutations, automatic actions or new persistence.
- Finance summary shows estimated cash after next due, due date, obligations and deficit; current cash remains in header. All values from existing read models. Three status rows: rank/points, available squad, after-due cash. RO/EN.
- Extracted helpers verified priority grouping/order, exclusion of routine and delegated topics, no mutation, covered/exact/deficit/null cash and JS syntax. Added actual-browser comparisons against six saved-state values and existing navigation/geometry checks, plus node regression. CI and physical device checks pending. UAT12 run 72 was still running when inspected. PWA inventory 79 resources; signature 57a6aa514b9ea0272ee6e58d72683b6bad843dccb43be4d075d6034c31f7054c.

Next UAT14 integrated UAT: verify CI, fix failures before production consideration, test rollover, sponsor renewal, real device landscape and user workflows; do not merge or deploy production without explicit decision. Keep one engine, three levels, existing Test branch. Do not clear local storage.
