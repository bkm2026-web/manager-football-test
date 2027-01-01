# FR02A — Google account connection gate (current career)
Base 3214cdc1fe339cb9954983efbe1860622aa9932e. Branch Test only. FR01D workflow 49125399415 completed success.
Release 3.1-seven-worlds-rc8-master-integration-r11-3-r25.10.36-cx5-hotfix6-fa2-aeii1-dialogfix1-scoutfix1-aeii2a-aeii2b-rule3a-rule3b-rule3c-rule3d-risk1-landscape1-u20scroll1-cc1-cc2-cc3-cc4-cx1-cx2-cx3-cx4-cx5-brand1-campus1-campus2-focus1-map1-ax01-ax02-ax03-ax04-ax05-ax06-ax07-ax08-ax09-ax10-ax11-ax12-ax13-ax14-ax15-ax16-fr01a-fr01b-fr01c-fr01d-fr02a-google1; PWA signature 99790f832f72c3a57c86d08b939e1999408656eeab609a390474cac82185941a.

## Scope
Owner requested real Google account connectivity as the first gate, before cloud transfer. Optional Google connection in Start / Saves & help, Manage / Storage / Transfer and empty-slot Restore. No additional primary pages, no change to legacy recovery or any save, no upload/download/synchronization yet.

- Use configured Google Identity Services OAuth client, request only drive.appdata, explicit account chooser from user gesture. Lazy SDK loading; local play does not require Google. Token remains in memory and expires; disconnect clears it from the game, does not revoke Google grant.
- Confirm identity with Drive about and verify appDataFolder permission with a bounded read-only files list. Both requests must succeed before displaying connected. No file names, content, mutations or token logging. Errors and controls RO/EN.
- Four focused automated tests executed with injected transport and assertions in connector JavaScript; current UI and worker syntax and PWA inventory validated. Added localhost browser test using mocked SDK/API, two UI profiles, checks no saved token or changes to local slot markers. CI browser/npm run must be checked. No real OAuth consent/Google account used in this environment.

## Manual live Google acceptance (mandatory)
1. Publish Test build on its intended HTTPS test origin. In Google Cloud, confirm Drive API is enabled, OAuth client type Web application, authorized JavaScript origin is exactly scheme + hostname + optional port (no path), consent screen permits the test user. Do not copy tokens or passwords into chat.
2. Open MFW Start > Saves & help > Google connection. Before click local careers remain available. Connect Google, choose a real account and grant appData scope. Expected: account email or name and "Account connected. Google Drive access confirmed." Press Verify access; expected same status. Disconnect; email disappears. Repeat in desktop browser and Android installed PWA. If denied/origin mismatch/popup blocked, record only error name and origin, no credentials.
3. This is Drive OAuth authorization, not a game login requirement. Do not mark live Google PASS until the real account and intended origin have been exercised. No new branches, no production deployment.

## Next
FR02B explicit confirmed snapshot upload/download into free slot, digest/size validation and real transfer tests; FR02C synchronization and conflict policy if approved. Production HOLD.
