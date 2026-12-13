# FR03A — PWA installation and storage protection
Base 4952de18a71f7d7d6687faae479d8f58332fb1e5. Branch Test only. FR02D run 49131533057 fully passed, 354 current tests plus 19 legacy regressions. Independent browser transfer passed. Actual multipart sizes for 10/25/50-season fixtures: 534596 / 1267321 / 2481445 bytes respectively, exact round-trip. Real Google account and physical Android remain unverified.

## Changes
- One collapsed App and storage subsection in the existing Saves & help dialog. No new primary navigation or homepage cards. RO/EN.
- Browser-managed beforeinstallprompt captured; explicit click only; one-use prompt, dismissal distinguished from appinstalled event, installed/standalone state. Browser-menu fallback if prompt unavailable.
- Optional StorageManager.persist() only on user request. Read-only inspection upon expanding section; granted, denied, unavailable and best-effort states. External backup still recommended. No save writes or change to game engine.
- Explicit manifest id './' matches preexisting implicit identity from start_url './'; landscape, standalone and scope retained.
- Staged device state checks executed in connector: opt-in persistence, denied/granted, prompt dismissal, one-use prompt, installed/standalone detection. JS syntax and PWA digest inventory verified. Added native Node tests and practical browser gate with simulated permission/install responses and real IndexedDB. Full CI pending.
- No native Android/Play Store package is present in this repository. No actual browser permission grant or OS installation is claimed. Physical Android installed PWA and real Google OAuth require manual validation on intended HTTPS origin.

## Next
FR03B: actual service worker offline restart and coherent release update under native Chromium/IndexedDB, compare confirmed bytes before/after, reject incomplete downloads. FR03C: bounded mobile/desktop performance and final readiness. Production HOLD.
