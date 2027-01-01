# R24.11.1 - Landscape First & Auto-Size

Base: R24.11, SHA-256 `3bf7bd4fb00419eb947da3734f70f8d8a13a0ccab213a8f29ca08c50e99411ab`.

- Manifest requests landscape for installed PWA. Mobile standalone attempts orientation lock at launch. Browser portrait offers an explicit landscape/fullscreen control; when unsupported, manual rotation and the functional portrait layout remain available. No reload or forced overlay.
- Landscape viewport from 650 px wide with height up to 650 px: sticky scrollable sidebar, two-column dashboard and founder editor, compact menu and safe-area-aware spacing. Narrower viewports retain the responsive fallback. Desktop from 900 px uses available width for career, founder and main menu. Vertical scrolling remains available.
- Language, six currencies, eight themes and all founder customization retained. No engine, save schema, economy or competition changes.
- Static essentials 4/4. Isolated Chromium: 7/7 checks, including 40 founder theme/viewport combinations (390x844, 844x390, 740x360, 1366x768, 1920x1080), compact founder fit at 1280x720 and 1366x768, all eight career sections at 844x390, resize during active match with unchanged save until next command, preferences and separate restore. Zero page errors. Browser tests use injected assets and synthetic storage, not real HTTP/PWA registration or physical rotation. Orientation lock is not verified on hardware. No historical or engine suites rerun for presentation-only change.
- No publication or new approval conditions. Advanced remains on hold.
