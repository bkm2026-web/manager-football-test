# UCX-03 — Inbox Center CX
Date: 2026-12-15. Test only. Base 7f5060be45dfb9b08cf2265bc13430084943bd96.

- Current-career Inbox moves original All / Unread / Read filters, Info, Manager Briefing and Football News launchers (when available) into a bounded compact left navigation list. Live counts use actual persisted read flags. Keep original message, briefing, news and info dialogs/actions. No duplicate command band. Legacy layout unchanged.
- The message list uses Date / Message / Status columns, aligned, sticky clickable headers for ascending/descending order. Recorded absolute sporting days, localized previews and read flags are authoritative; unknown dates display a dash. Default newest first, stable original order for ties. Sort state stays in session per slot; original explicit Mark read / Mark unread actions unchanged. Viewing, filtering and sorting do not mark messages read or advance time.
- Three focused source-extracted tests executed in isolated JS harness before commit; expanded actual landscape and cross-theme geometry/filter/sort/date/no-write tests. Exact integrated browser/CI and physical-device verification pending; PWA hashes regenerated.
- SQX-01 integrated GitHub Actions run 49480011316 succeeded. UCX-01 and UCX-02 exact browser validation still pending at inspection.
- Match Preparation and Match Center 2D remain explicitly excluded from redesign. No engine/schema changes. Next Campus, Staff & Academy; then Home, Settings & Career Management and final device QA. No production promotion.
