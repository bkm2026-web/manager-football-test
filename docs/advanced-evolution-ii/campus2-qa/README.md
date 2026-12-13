# Campus2 browser evidence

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

Use the exact commit's GitHub Actions report and screenshots as the browser result when available. Do not substitute the local preparation results for those assertions.
