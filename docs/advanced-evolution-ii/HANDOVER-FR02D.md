# FR02D — End-to-end cloud transfer and portable career limits
Base bc22e5d91f06f0d778904dde38b26641535b1c46. Branch Test only. FR02C regression job 151133006280 passed, including actual-code reconciliation tests and official PWA regeneration. Practical job was still in progress at inspection.

## Changes
- Standard JSON import now has a 32 MiB bounded UTF-8 limit, independent of the 16 MiB decoded compact codec limit. Explicit compact imports still fail safely above the codec bound. When an already compact career grows beyond its compression limit, commit uses standard instead of blocking progression; normal transaction/quota rules still apply. Export above the portable import bound warns before continuing; it is not claimed to be restorable in this build. No save format or engine change.
- New FR02D browser gate: separate desktop and mobile landscape Chromium profiles, distinct real IndexedDB vaults initialized from isolated fixtures, a shared mock Google SDK/Drive, real visible actions, exact portable SHA-256 comparison, corrupted download, empty-slot restore, identical comparison, failed outgoing backup, successful reconciliation, previous-copy preservation, unrelated slot preservation, and reload. No real account, actual Google server or physical device.
- New 10/25/50-season fixture audit with real codec and mock multipart upload, exact byte round-trip. Existing historical measurements (not new FR02D results): standard 2,039,344 / 4,758,869 / 9,281,699 bytes; deflate 534,132 / 1,266,856 / 2,480,980 bytes. FR02D must remeasure actual wire size in CI.
- Connector execution verified injected boundary behavior, compact fallback, JS parsing and PWA digest inventory. New actual-size Node and browser gates added; their execution is pending GitHub Actions. No live OAuth confirmation.
- Decision: retain 4 MiB multipart / 16 MiB decoded cloud limit, 32 MiB local standard import. No automatic synchronization or Google overwrite. Above limits local gameplay and export remain possible subject to browser storage quota; larger cloud transfers require a future bounded resumable-upload design.

## Next
Check FR02D full CI and address failures. Mandatory real Google account on intended HTTPS origin and cross-device transfer. FR03 installed PWA / Android shell and desktop certification. Production HOLD.
