# MFW FA1 — physical acceptance sheet (owner / QA)
Candidate SHA: `c22e0d93cb6df6c762ab8002096311b057814d18` — `3.1-seven-worlds-rc8-master-integration-r11-3-r25.10.36-cx5-hotfix6-fa1`.
Test/HF6 remains `3786990485dad095a5a1e379dee6ce1657613abf`. No publication or production access authorized.
Source: docs/r25-10-35-release-gate.md, final acceptance handover and the FA1/G07 CI logs. This is an execution worksheet, not a report of completed tests.

## Preconditions
Use owner-approved separate HTTPS staging origin and dedicated Android test profile/device. Do not use production careers; do not clear site data. Verify complete allowlisted candidate and SHA-256 against actual served bytes. Confirm .33 and exact .34 historical packages, .35 and HF6, plus standalone portable JSON backups. Missing .34 keeps A02 BLOCKED; direct migrations do not replace it.
Record: test date/time, tester, device/model, Android version, browser/version, installed PWA mode, exact origin, candidate SHA/release, network, free space/estimated quota, viewport, language, theme, text scale, before/after export hashes, screenshots/logs and duration.

| ID | Procedure | Required evidence | Status |
|---|---|---|---|
| A01 | Export independently each .33 slot; import into separate profile | Three valid portable JSON imports, original unchanged | NOT RUN |
| A02 | Upgrade .33→.34→.35→HF6→FA1, explicit update | Club, season, revision, trophies, export, marker and pointers preserved | BLOCKED: exact .34 missing |
| A03 | Interrupt migration in test profile, resume/retry | No overwrite, confirmed bytes or explicit blocked recovery | NOT RUN |
| A04 | Open S10/S25/S50 independently | Valid exports, timings, quota estimate | NOT RUN |
| A05 | Live match and rapid simulation; reload/export | Confirmed result and unchanged other slots | NOT RUN |
| A06 | Two tabs, suspend/resume | One writer, confirmed progress preserved | NOT RUN |
| A07 | Controlled storage failure/invalid import on QA copies | Prior confirmed copy intact, no fictitious progress | NOT RUN |
| A08 | Export and restore previous copy after explicit confirmation | Prior bytes, other two slots unchanged | NOT RUN |
| A09 | Install PWA; offline restart and confirmed command | Actual offline reopen and progress after process restart | NOT RUN |
| A10 | HF6→FA1 and fresh-release rollback on staging | Coherent cache, exact exports before/after, no clearing site data | NOT RUN |
| A11 | Landscape; portrait gate, focus return, enlarged text, RO/EN and eight themes | Retry/export, Match Center, Competition Center; no hidden actions; actual touch acceptance | NOT RUN |
| A12 | S50 load, validation, history and UI responsiveness | Measured time/memory/fluidity and owner's recorded decision | NOT RUN |

## CX evidence
Cover all six landscape viewport classes, portrait 360x800 and 390x844 only gate, both languages, eight themes, collapsed/expanded rails, populated/empty states, keyboard and touch. Measure actual compact control targets and spacing; record every failure and owner acceptance rather than waiving 44px globally. Exercise all routes and subroutes incl. Start/Manage/recovery, Home/Inbox, Match ready/live/HT/final + invalid/valid tactics draft, Squad/profile/training, Market, reconciled Finances, Competitions, Club/Campus/staff/U20/sponsors, Settings. Record purpose, action, result, empty state, return, clipping/scroll and proof.

## Decision
PASS only with actual evidence; FAIL/BLOCKED/NOT RUN for critical gate implies HOLD. Do not fill the phone to force a quota error. Do not restore .33 on an existing native origin; use separate profile/origin and portable imports. Owner must explicitly approve any staging publication, Test promotion or production release. Known focus fix is pending complete FA1 results at sheet creation. Physical A01–A12 are NOT RUN, no owner approval recorded.
