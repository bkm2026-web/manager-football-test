# FR03C — Runtime UI work reduction and long-career performance gate
Base 2388798d2783b882abb6019c27251f04ee9a8106. Branch Test only. FR03B actual service worker offline/update gate and FR03A practical device gate passed (run 49133036748); full regression still running at inspection.
## Changes
- Start workspace coalesces viewport and ResizeObserver measurements per animation frame; an explicit refresh cancels a pending measurement. Unchanged release, device and settings controls no longer rewrite text/ARIA/disabled/hidden state.
- Adaptive workspace writes layout/split dataset attributes only when values change. Main/section rail sync computes collapse/drawer policy once per sync, with idempotent attribute, class and text changes. Synchronous explicit enhancement remains intact.
- Branding observes only affected inserted subtrees/marks; no full-panel rescan on unrelated child mutations. New and changed marks still receive full MFW branding. Pending set cleared on each animation frame.
- No engine, save schema, or content/visual design change. No persistent cache of career projections or new mechanisms.
## Evidence
- Executed deterministic actual-code test: 80 resize events -> one scheduled measurement, immediate refresh cancels pending frame, unchanged style not written. JS parsed, existing/new PWA digest inventory checked.
- Added real localhost Chromium/IndexedDB benchmark using existing 25-season fixture prepared to current rules; mobile landscape and desktop, 4x CDP CPU throttle, 2 sessions and 5 screens each. Reports startup/open/navigation time, DOM nodes, heap after close, unchanged confirmed bytes. Checks bounded measurements, no redundant rail/layout mutations, no full brand scans, new brand updates. Native CI execution pending. No claim of measured speedup, physical-device performance, FPS, or battery.
## Next
Review FR03C measurements and full CI. Resolve real failures, then consolidated production-readiness handover and live HTTPS Android/desktop/Google OAuth acceptance. No native APK present, no production deployment. Production HOLD.
