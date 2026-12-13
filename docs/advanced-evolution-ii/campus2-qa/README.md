# Campus2 browser evidence

## Final result

**PASS — 8/8 profiles, zero page errors**, Chromium 160.0.8195.19.

- Runtime commit: [`39aaed26fd570c70dc89652056d90966b6b596ac`](https://github.com/bkm2026-web/manager-football-test/commit/39aaed26fd570c70dc89652056d90966b6b596ac).
- GitHub Actions run: [49112924327](https://github.com/bkm2026-web/manager-football-test/actions/runs/49112924327).
- Dedicated artifact: `campus2-49112924327`, ID `16675168337`, 7,029,093 bytes; downloaded archive SHA-256 verified against GitHub: `76a365bcdaec5760f24d04bb51cf8b6f8e0e1df7b98b36d8b39ce48b586c0a39`.
- [Raw final report](ci-39aaed2.json), copied unchanged; SHA-256 `7aa28485b9be37b884e9147baca3849739c3747d79356fbe880d2528630ea622`.
- [Romanian landscape](campus-landscape-ro.png), [Romanian ready project](campus-project-ready-ro.png), [English desktop after completion](campus-desktop-en.png), copied unchanged from the same artifact and visually inspected. All screenshots use synthetic careers.

| Theme | Language | Viewport | Input | Result |
| --- | --- | --- | --- | --- |
| classic | RO | 732×292 | touch | PASS |
| modern | EN | 1366×768 | click and keyboard | PASS |
| mobile | RO | 812×369 | touch | PASS |
| elite | EN | 732×292 | touch | PASS |
| minimal | RO | 1366×768 | click and keyboard | PASS |
| retro | EN | 812×369 | touch | PASS |
| stadium | RO | 732×292 | touch | PASS |
| compact | EN | 1366×768 | click and keyboard | PASS |

All eight profiles exercise decoded artwork, geometry after the native density scan, four non-overlapping touch controls, facility and map-action dialogs, focus restoration, and unchanged navigation saves. The first two also exercise facility-to-staff/project return routes, failed image loading, native pending/ready fixtures, actual stadium and coach completion, rebuilt UI state, and no repeated debit. This is a bounded sample, not the full theme × language × viewport product.

The selected Node regression passed 83/83; static essentials passed 4/4; official PWA regeneration and the 78-resource staging allowlist passed on the same runtime commit. The full workflow completed successfully: both jobs and all 16 common CX5 profiles passed, together with the existing short-dialog, new/progressed-career, scouting, medical, stadium services, Rule of 3 and landscape checks. [CI run provenance](ci-run-49112924327.json) records the returned GitHub job/step statuses and artifact hashes; see also [the handover](../HANDOVER-CAMPUS2.md).

## Earlier results retained

- [ci-d277303.json](ci-d277303.json): initial 6/8 PASS; the two extended profiles exposed native dialog focus returning to the header. Fixed in `b741246`.
- [ci-b741246.json](ci-b741246.json): 7/8 PASS; the extended desktop profile exposed outer navigation density styles reaching map controls. Fixed using the existing density opt-out in `39aaed2`.
- Neither earlier failed run is relabelled as successful. The final report is from the exact corrected runtime.

## Local preparation

- `python -m py_compile scripts/check-campus2-browser.py scripts/check-mfw-rule-of-3.py`: PASS.
- The native fixture sequence was executed with Node against the current career API: a fresh AND career, one stadium project and one coach project, nine normal league rounds to sporting day 64. Both projects became ready without editing the clock or inventing history.
- `python scripts/check-campus2-browser.py . docs/advanced-evolution-ii/campus2-qa/local-browser.json --smoke`: **BLOCKED before any browser assertion**. This environment has Playwright but no Chromium executable. The ordinary `python -m playwright install chromium` dependency download returned HTTP 403, `Site Unavailable`; retries were stopped.
- `local-browser.json` records that launch failure. It is not a failed campus test and it is not evidence that the visual checks passed.

## Executable coverage

The focused test covers eight themes, RO/EN, three viewport sizes (732×292, 812×369, 1366×768), touch and keyboard, actual facility/project/staff navigation, return focus, label overlap and touch size, the decoded local artwork, no navigation writes, and native project completions refreshing the map and staff information without a second debit.

The test uses the existing injected Chromium harness with synthetic localStorage. The campus image is fulfilled explicitly from the checkout; other network traffic is blocked. It does not certify physical Android, an installed PWA, actual IndexedDB upgrades, cloud sync, or full accessibility conformance.

Run the full check in an environment with Chromium:

```bash
python scripts/check-campus2-browser.py . /tmp/mfw-campus2/report.json
```

The exact commit's GitHub Actions report and screenshots above are the browser result. The blocked local launch remains a record of environment limitations and is not substituted for browser assertions.
