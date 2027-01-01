# UAT12 — Financial Experience + UAT11 regression correction

Base d415faadecc98af421de7b3fb8270280265ff5e1; Test only, production HOLD.

- Cash, estimated season-end cash, arrears, next due date, income, obligations, post-due cash and actual shortfall prioritized. Remaining receipts/costs and peak projected deficit displayed directly, full canonical forecast expandable. Recurring breakdown expandable, original full financial detail and ledger retained. No new economic formulas, save fields, currency logic or match engine. Forecast conditional on signed sponsor and existing contracts; no forecast invented for legacy career. RO/EN.
- UAT11 CI run 71 completed: browser job success; core 364 pass, 2 fail: historical global cup exact replay and deliberately unsigned late-signing commercial test. Corrected policy to automatic Basic on league start/bye or opening national Super Cup only; post-league historical cup replay remains unchanged. Late-signing regression now constructs a historically unsigned state using historical command before testing the same commercial assertions. Added rollover renewal test. These fixes require CI confirmation, not claimed PASS. UAT09/10 CI success.
- Extracted real UI renderer passed ten numeric metrics in RO/EN including negative closing, peak deficit, zero post-due cash, missing forecast and single forecast instance; JS syntax parsed. Browser regression compares ten values against actual saved state and verifies no mutations. Physical devices and full CI pending. PWA inventory 79 resources, signature f01d0f5338713e02648f3b474fdec2841e18884b9da8d24b0cd93d43e52244c5.

Next UAT13 dashboard, UAT14 integrated UAT. Keep one engine, three levels, existing Test branch. Do not deploy production or clear local storage.
